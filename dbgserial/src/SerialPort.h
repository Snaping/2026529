#pragma once

#include <windows.h>
#include <string>
#include <vector>
#include <functional>

struct SerialConfig {
    std::wstring portName;
    DWORD baudRate;
    BYTE dataBits;
    BYTE stopBits;
    BYTE parity;
    bool fDtrControl;
    bool fRtsControl;
};

class SerialPort {
public:
    SerialPort();
    ~SerialPort();

    bool Open(const SerialConfig& config);
    void Close();
    bool IsOpen() const;

    bool Write(const BYTE* data, DWORD size, DWORD& written);
    bool Write(const std::vector<BYTE>& data, DWORD& written);

    void SetReceiveCallback(std::function<void(const BYTE*, DWORD)> callback);
    void SetErrorCallback(std::function<void(const std::wstring&)> callback);

    static std::vector<std::wstring> EnumeratePorts();

    HANDLE GetHandle() const { return m_hSerial; }

private:
    static DWORD WINAPI ReceiveThread(LPVOID lpParam);
    void RunReceiveLoop();

    bool ConfigureDCB(const SerialConfig& config);
    bool ConfigureTimeouts();

private:
    HANDLE m_hSerial;
    HANDLE m_hThread;
    HANDLE m_hStopEvent;
    bool m_bRunning;

    std::function<void(const BYTE*, DWORD)> m_receiveCallback;
    std::function<void(const std::wstring&)> m_errorCallback;

    SerialConfig m_currentConfig;
};
