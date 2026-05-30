#include "SerialPort.h"
#include <windows.h>
#include <setupapi.h>
#include <initguid.h>
#include <devguid.h>
#include <tchar.h>

#pragma comment(lib, "setupapi.lib")

#ifndef GUID_DEVINTERFACE_COMPORT
DEFINE_GUID(GUID_DEVINTERFACE_COMPORT, 0x86e0d1e0L, 0x8089, 0x11d0, 0x9c, 0xe4, 0x08, 0x00, 0x3e, 0x30, 0x1f, 0x73);
#endif

SerialPort::SerialPort()
    : m_hSerial(INVALID_HANDLE_VALUE)
    , m_hThread(nullptr)
    , m_hStopEvent(nullptr)
    , m_bRunning(false)
{
}

SerialPort::~SerialPort()
{
    Close();
}

std::vector<std::wstring> SerialPort::EnumeratePorts()
{
    std::vector<std::wstring> ports;

    HDEVINFO hDevInfo = SetupDiGetClassDevs(
        &GUID_DEVINTERFACE_COMPORT,
        nullptr,
        nullptr,
        DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);

    if (hDevInfo == INVALID_HANDLE_VALUE) {
        return ports;
    }

    SP_DEVINFO_DATA deviceInfoData = {};
    deviceInfoData.cbSize = sizeof(SP_DEVINFO_DATA);

    SP_DEVICE_INTERFACE_DATA deviceInterfaceData = {};
    deviceInterfaceData.cbSize = sizeof(SP_DEVICE_INTERFACE_DATA);

    for (DWORD i = 0; SetupDiEnumDeviceInterfaces(hDevInfo, nullptr, &GUID_DEVINTERFACE_COMPORT, i, &deviceInterfaceData); ++i) {
        DWORD requiredSize = 0;
        SetupDiGetDeviceInterfaceDetail(hDevInfo, &deviceInterfaceData, nullptr, 0, &requiredSize, nullptr);

        if (requiredSize == 0) continue;

        std::vector<BYTE> detailBuffer(requiredSize);
        PSP_DEVICE_INTERFACE_DETAIL_DATA pDetailData = reinterpret_cast<PSP_DEVICE_INTERFACE_DETAIL_DATA>(detailBuffer.data());
        pDetailData->cbSize = sizeof(SP_DEVICE_INTERFACE_DETAIL_DATA);

        if (SetupDiGetDeviceInterfaceDetail(hDevInfo, &deviceInterfaceData, pDetailData, requiredSize, nullptr, &deviceInfoData)) {
            TCHAR portName[256] = {};
            HKEY hKey = SetupDiOpenDevRegKey(hDevInfo, &deviceInfoData, DICS_FLAG_GLOBAL, 0, DIREG_DEV, KEY_READ);
            if (hKey != INVALID_HANDLE_VALUE) {
                DWORD valueSize = sizeof(portName);
                if (RegQueryValueEx(hKey, _T("PortName"), nullptr, nullptr, reinterpret_cast<LPBYTE>(portName), &valueSize) == ERROR_SUCCESS) {
                    ports.push_back(portName);
                }
                RegCloseKey(hKey);
            }
        }
    }

    SetupDiDestroyDeviceInfoList(hDevInfo);
    return ports;
}

bool SerialPort::Open(const SerialConfig& config)
{
    if (IsOpen()) {
        Close();
    }

    std::wstring fullPath = L"\\\\.\\" + config.portName;

    m_hSerial = CreateFile(
        fullPath.c_str(),
        GENERIC_READ | GENERIC_WRITE,
        0,
        nullptr,
        OPEN_EXISTING,
        FILE_FLAG_OVERLAPPED,
        nullptr);

    if (m_hSerial == INVALID_HANDLE_VALUE) {
        return false;
    }

    if (!ConfigureDCB(config)) {
        Close();
        return false;
    }

    if (!ConfigureTimeouts()) {
        Close();
        return false;
    }

    PurgeComm(m_hSerial, PURGE_RXCLEAR | PURGE_TXCLEAR | PURGE_RXABORT | PURGE_TXABORT);

    m_hStopEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);
    if (!m_hStopEvent) {
        Close();
        return false;
    }

    m_bRunning = true;
    m_hThread = CreateThread(nullptr, 0, ReceiveThread, this, 0, nullptr);
    if (!m_hThread) {
        Close();
        return false;
    }

    m_currentConfig = config;
    return true;
}

void SerialPort::Close()
{
    m_bRunning = false;

    if (m_hStopEvent) {
        SetEvent(m_hStopEvent);
    }

    if (m_hThread) {
        WaitForSingleObject(m_hThread, 2000);
        CloseHandle(m_hThread);
        m_hThread = nullptr;
    }

    if (m_hStopEvent) {
        CloseHandle(m_hStopEvent);
        m_hStopEvent = nullptr;
    }

    if (m_hSerial != INVALID_HANDLE_VALUE) {
        PurgeComm(m_hSerial, PURGE_RXCLEAR | PURGE_TXCLEAR | PURGE_RXABORT | PURGE_TXABORT);
        CloseHandle(m_hSerial);
        m_hSerial = INVALID_HANDLE_VALUE;
    }
}

bool SerialPort::IsOpen() const
{
    return m_hSerial != INVALID_HANDLE_VALUE;
}

bool SerialPort::ConfigureDCB(const SerialConfig& config)
{
    DCB dcb = {};
    dcb.DCBlength = sizeof(DCB);

    if (!GetCommState(m_hSerial, &dcb)) {
        return false;
    }

    dcb.BaudRate = config.baudRate;
    dcb.ByteSize = config.dataBits;
    dcb.StopBits = config.stopBits;
    dcb.Parity = config.parity;

    dcb.fBinary = TRUE;
    dcb.fParity = (config.parity != NOPARITY) ? TRUE : FALSE;
    dcb.fOutxCtsFlow = FALSE;
    dcb.fOutxDsrFlow = FALSE;
    dcb.fDtrControl = config.fDtrControl ? DTR_CONTROL_ENABLE : DTR_CONTROL_DISABLE;
    dcb.fDsrSensitivity = FALSE;
    dcb.fTXContinueOnXoff = TRUE;
    dcb.fOutX = FALSE;
    dcb.fInX = FALSE;
    dcb.fErrorChar = FALSE;
    dcb.fNull = FALSE;
    dcb.fRtsControl = config.fRtsControl ? RTS_CONTROL_ENABLE : RTS_CONTROL_DISABLE;
    dcb.fAbortOnError = FALSE;

    if (!SetCommState(m_hSerial, &dcb)) {
        return false;
    }

    return true;
}

bool SerialPort::ConfigureTimeouts()
{
    COMMTIMEOUTS timeouts = {};
    timeouts.ReadIntervalTimeout = 50;
    timeouts.ReadTotalTimeoutConstant = 50;
    timeouts.ReadTotalTimeoutMultiplier = 10;
    timeouts.WriteTotalTimeoutConstant = 50;
    timeouts.WriteTotalTimeoutMultiplier = 10;

    return SetCommTimeouts(m_hSerial, &timeouts) != FALSE;
}

bool SerialPort::Write(const BYTE* data, DWORD size, DWORD& written)
{
    if (!IsOpen() || !data || size == 0) {
        return false;
    }

    OVERLAPPED ov = {};
    ov.hEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);
    if (!ov.hEvent) {
        return false;
    }

    BOOL result = WriteFile(m_hSerial, data, size, &written, &ov);
    if (!result) {
        if (GetLastError() == ERROR_IO_PENDING) {
            if (WaitForSingleObject(ov.hEvent, 5000) == WAIT_OBJECT_0) {
                result = TRUE;
                GetOverlappedResult(m_hSerial, &ov, &written, FALSE);
            }
        }
    }

    CloseHandle(ov.hEvent);
    return result != FALSE;
}

bool SerialPort::Write(const std::vector<BYTE>& data, DWORD& written)
{
    return Write(data.data(), static_cast<DWORD>(data.size()), written);
}

DWORD WINAPI SerialPort::ReceiveThread(LPVOID lpParam)
{
    SerialPort* pThis = reinterpret_cast<SerialPort*>(lpParam);
    if (pThis) {
        pThis->RunReceiveLoop();
    }
    return 0;
}

void SerialPort::RunReceiveLoop()
{
    const DWORD BUFFER_SIZE = 4096;
    std::vector<BYTE> buffer(BUFFER_SIZE);

    OVERLAPPED ov = {};
    ov.hEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);
    if (!ov.hEvent) {
        if (m_errorCallback) {
            m_errorCallback(L"Failed to create overlapped event");
        }
        return;
    }

    HANDLE waitHandles[2] = { m_hStopEvent, ov.hEvent };

    while (m_bRunning && IsOpen()) {
        DWORD bytesRead = 0;
        BOOL result = ReadFile(m_hSerial, buffer.data(), BUFFER_SIZE, &bytesRead, &ov);

        if (!result) {
            DWORD error = GetLastError();
            if (error == ERROR_IO_PENDING) {
                DWORD waitResult = WaitForMultipleObjects(2, waitHandles, FALSE, INFINITE);
                if (waitResult == WAIT_OBJECT_0) {
                    break;
                }
                if (waitResult == WAIT_OBJECT_0 + 1) {
                    if (!GetOverlappedResult(m_hSerial, &ov, &bytesRead, FALSE)) {
                        if (m_errorCallback) {
                            m_errorCallback(L"Read error");
                        }
                        break;
                    }
                }
            } else {
                if (m_errorCallback) {
                    m_errorCallback(L"Read error: " + std::to_wstring(error));
                }
                break;
            }
        }

        if (bytesRead > 0 && m_receiveCallback) {
            m_receiveCallback(buffer.data(), bytesRead);
        }

        ResetEvent(ov.hEvent);
    }

    CloseHandle(ov.hEvent);
}

void SerialPort::SetReceiveCallback(std::function<void(const BYTE*, DWORD)> callback)
{
    m_receiveCallback = std::move(callback);
}

void SerialPort::SetErrorCallback(std::function<void(const std::wstring&)> callback)
{
    m_errorCallback = std::move(callback);
}
