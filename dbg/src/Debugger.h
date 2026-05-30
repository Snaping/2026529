#pragma once
#include <windows.h>
#include <vector>
#include <map>
#include <string>
#include <mutex>

struct Breakpoint {
    DWORD64 address;
    BYTE originalByte;
    bool enabled;
    std::wstring symbol;
};

enum class DebugState {
    Idle,
    Running,
    Paused,
    SingleStep,
    Terminated
};

class Debugger {
public:
    Debugger();
    ~Debugger();

    bool LaunchProcess(const std::wstring& path);
    bool AttachProcess(DWORD pid);
    bool DetachProcess();
    bool TerminateProcess();

    bool SetBreakpoint(DWORD64 address);
    bool RemoveBreakpoint(DWORD64 address);
    bool ToggleBreakpoint(DWORD64 address);
    const std::map<DWORD64, Breakpoint>& GetBreakpoints() const { return m_breakpoints; }

    bool Continue();
    bool StepInto();
    bool StepOver();

    bool ReadMemory(DWORD64 address, void* buffer, SIZE_T size, SIZE_T* bytesRead = nullptr);
    bool WriteMemory(DWORD64 address, const void* buffer, SIZE_T size, SIZE_T* bytesWritten = nullptr);

    bool GetRegisters(CONTEXT& context);
    bool SetRegisters(const CONTEXT& context);

    DebugState GetState() const { return m_state; }
    DWORD GetProcessId() const { return m_pid; }
    HANDLE GetProcessHandle() const { return m_hProcess; }
    HANDLE GetThreadHandle() const { return m_hThread; }
    DWORD64 GetCurrentAddress() const { return m_currentAddress; }

    void SetDebugEventListener(HWND hWnd) { m_hWndListener = hWnd; }

    std::wstring GetLastErrorString() const { return m_lastError; }

private:
    static DWORD WINAPI DebugThreadProc(LPVOID lpParam);
    void DebugLoop();
    void HandleDebugEvent(const DEBUG_EVENT& debugEvent);

    void OnCreateProcess(const CREATE_PROCESS_DEBUG_INFO& info);
    void OnCreateThread(const CREATE_THREAD_DEBUG_INFO& info);
    void OnExitProcess(const EXIT_PROCESS_DEBUG_INFO& info);
    void OnExitThread(const EXIT_THREAD_DEBUG_INFO& info);
    void OnLoadDll(const LOAD_DLL_DEBUG_INFO& info);
    void OnUnloadDll(const UNLOAD_DLL_DEBUG_INFO& info);
    void OnException(const EXCEPTION_DEBUG_INFO& info);
    void OnDebugString(const OUTPUT_DEBUG_STRING_INFO& info);

    bool RestoreBreakpoint(DWORD64 address);
    bool EnableBreakpoint(DWORD64 address);
    void HandleBreakpointHit(DWORD64 address);

    HANDLE m_hProcess;
    HANDLE m_hThread;
    DWORD m_pid;
    DWORD m_tid;
    HANDLE m_hDebugThread;
    bool m_shouldStop;
    DebugState m_state;
    DWORD64 m_currentAddress;

    std::map<DWORD64, Breakpoint> m_breakpoints;
    std::mutex m_mutex;
    std::wstring m_lastError;
    HWND m_hWndListener;
    bool m_steppingOver;
    DWORD64 m_stepOverAddress;
};
