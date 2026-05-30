#include <windows.h>
#include <iostream>
#include <string>
#include <vector>
#include <setupapi.h>
#include <initguid.h>
#include <devguid.h>
#include <tchar.h>
#include <conio.h>

#pragma comment(lib, "setupapi.lib")

#ifndef GUID_DEVINTERFACE_COMPORT
DEFINE_GUID(GUID_DEVINTERFACE_COMPORT, 0x86e0d1e0L, 0x8089, 0x11d0, 0x9c, 0xe4, 0x08, 0x00, 0x3e, 0x30, 0x1f, 0x73);
#endif

static void PauseExit(int code)
{
    std::wcout << std::endl;
    std::wcout << L"Press any key to exit..." << std::endl;
    _getch();
    exit(code);
}

static std::vector<std::wstring> EnumeratePorts()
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

int wmain(int argc, wchar_t* argv[])
{
    SetConsoleTitleW(L"SerialEcho - Serial Port Echo Test Tool");

    std::wcout << L"========================================" << std::endl;
    std::wcout << L"  Serial Port Echo Test Tool" << std::endl;
    std::wcout << L"  Usage: SerialEcho.exe [COMx] [baud]" << std::endl;
    std::wcout << L"========================================" << std::endl;
    std::wcout << std::endl;

    std::wstring portName;
    DWORD baudRate = 115200;

    if (argc >= 2) {
        portName = argv[1];
        if (portName.length() >= 3 && portName.substr(0, 3) != L"COM" && portName.substr(0, 3) != L"com") {
            portName = L"COM" + portName;
        }
    }

    if (argc >= 3) {
        baudRate = wcstoul(argv[2], nullptr, 10);
    }

    if (portName.empty()) {
        std::wcout << L"Available serial ports:" << std::endl;
        auto ports = EnumeratePorts();
        if (ports.empty()) {
            std::wcout << L"  No serial ports found!" << std::endl;
            std::wcout << L"  Please install a virtual serial port driver." << std::endl;
            std::wcout << L"  Recommended: com0com (free) or VSPD" << std::endl;
            std::wcout << L"  Download com0com: https://sourceforge.net/projects/com0com/" << std::endl;
            PauseExit(1);
        }

        for (size_t i = 0; i < ports.size(); ++i) {
            std::wcout << L"  [" << i << L"] " << ports[i] << std::endl;
        }

        std::wcout << std::endl;
        std::wcout << L"Select port index (0-" << ports.size() - 1 << L"): ";
        int idx;
        std::wcin >> idx;

        if (idx < 0 || idx >= static_cast<int>(ports.size())) {
            std::wcout << L"Invalid index!" << std::endl;
            PauseExit(1);
        }

        portName = ports[idx];

        std::wcout << L"Baud rate (default 115200): ";
        std::wstring baudStr;
        std::wcin.ignore();
        std::getline(std::wcin, baudStr);
        if (!baudStr.empty()) {
            baudRate = wcstoul(baudStr.c_str(), nullptr, 10);
        }
    }

    std::wstring fullPath = L"\\\\.\\" + portName;

    HANDLE hSerial = CreateFileW(
        fullPath.c_str(),
        GENERIC_READ | GENERIC_WRITE,
        0,
        nullptr,
        OPEN_EXISTING,
        FILE_FLAG_OVERLAPPED,
        nullptr);

    if (hSerial == INVALID_HANDLE_VALUE) {
        std::wcerr << L"Failed to open port " << portName << L"! Error: " << GetLastError() << std::endl;
        PauseExit(1);
    }

    DCB dcb = {};
    dcb.DCBlength = sizeof(DCB);
    if (!GetCommState(hSerial, &dcb)) {
        std::wcerr << L"Failed to get comm state! Error: " << GetLastError() << std::endl;
        CloseHandle(hSerial);
        PauseExit(1);
    }

    dcb.BaudRate = baudRate;
    dcb.ByteSize = 8;
    dcb.StopBits = ONESTOPBIT;
    dcb.Parity = NOPARITY;
    dcb.fBinary = TRUE;
    dcb.fParity = FALSE;
    dcb.fDtrControl = DTR_CONTROL_ENABLE;
    dcb.fRtsControl = RTS_CONTROL_ENABLE;

    if (!SetCommState(hSerial, &dcb)) {
        std::wcerr << L"Failed to set comm state! Error: " << GetLastError() << std::endl;
        CloseHandle(hSerial);
        PauseExit(1);
    }

    COMMTIMEOUTS timeouts = {};
    timeouts.ReadIntervalTimeout = 50;
    timeouts.ReadTotalTimeoutConstant = 50;
    timeouts.ReadTotalTimeoutMultiplier = 10;
    timeouts.WriteTotalTimeoutConstant = 50;
    timeouts.WriteTotalTimeoutMultiplier = 10;
    SetCommTimeouts(hSerial, &timeouts);

    PurgeComm(hSerial, PURGE_RXCLEAR | PURGE_TXCLEAR);

    std::wcout << std::endl;
    std::wcout << L"========================================" << std::endl;
    std::wcout << L"  Echo Mode: ON" << std::endl;
    std::wcout << L"  Port: " << portName << std::endl;
    std::wcout << L"  Baud: " << baudRate << std::endl;
    std::wcout << L"  Data: 8, Stop: 1, Parity: None" << std::endl;
    std::wcout << L"========================================" << std::endl;
    std::wcout << L"  Press 'q' to quit" << std::endl;
    std::wcout << L"  Press 's' for statistics" << std::endl;
    std::wcout << L"========================================" << std::endl;
    std::wcout << std::endl;

    OVERLAPPED ovRead = {};
    OVERLAPPED ovWrite = {};
    ovRead.hEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);
    ovWrite.hEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);

    const DWORD BUFFER_SIZE = 4096;
    std::vector<BYTE> buffer(BUFFER_SIZE);

    bool bRunning = true;
    DWORD totalEchoed = 0;

    while (bRunning) {
        if (_kbhit()) {
            int c = _getch();
            if (c == 'q' || c == 'Q') {
                bRunning = false;
                break;
            } else if (c == 's' || c == 'S') {
                std::wcout << L"  Total echoed: " << totalEchoed << L" bytes" << std::endl;
            }
        }

        DWORD bytesRead = 0;
        ResetEvent(ovRead.hEvent);

        BOOL result = ReadFile(hSerial, buffer.data(), BUFFER_SIZE, &bytesRead, &ovRead);
        if (!result) {
            if (GetLastError() == ERROR_IO_PENDING) {
                DWORD wait = WaitForSingleObject(ovRead.hEvent, 100);
                if (wait == WAIT_OBJECT_0) {
                    if (!GetOverlappedResult(hSerial, &ovRead, &bytesRead, FALSE)) {
                        std::wcerr << L"Read error: " << GetLastError() << std::endl;
                        break;
                    }
                } else {
                    continue;
                }
            } else {
                std::wcerr << L"Read error: " << GetLastError() << std::endl;
                break;
            }
        }

        if (bytesRead > 0) {
            std::wcout << L"[" << bytesRead << L" bytes] -> Echoing... ";

            DWORD bytesWritten = 0;
            ResetEvent(ovWrite.hEvent);

            result = WriteFile(hSerial, buffer.data(), bytesRead, &bytesWritten, &ovWrite);
            if (!result) {
                if (GetLastError() == ERROR_IO_PENDING) {
                    WaitForSingleObject(ovWrite.hEvent, 5000);
                    GetOverlappedResult(hSerial, &ovWrite, &bytesWritten, FALSE);
                }
            }

            totalEchoed += bytesWritten;
            std::wcout << L"OK (" << bytesWritten << L" bytes)" << std::endl;
        }
    }

    std::wcout << std::endl;
    std::wcout << L"========================================" << std::endl;
    std::wcout << L"  Session ended" << std::endl;
    std::wcout << L"  Total echoed: " << totalEchoed << L" bytes" << std::endl;
    std::wcout << L"========================================" << std::endl;

    CloseHandle(ovRead.hEvent);
    CloseHandle(ovWrite.hEvent);
    PurgeComm(hSerial, PURGE_RXCLEAR | PURGE_TXCLEAR);
    CloseHandle(hSerial);

    PauseExit(0);
    return 0;
}
