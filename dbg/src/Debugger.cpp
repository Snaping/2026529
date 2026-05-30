#include "Debugger.h"
#include <dbghelp.h>
#include <tlhelp32.h>
#include <sstream>
#include <iomanip>
#include <winerror.h>

#pragma comment(lib, "dbghelp.lib")

#ifndef ERROR_DEBUGGER_IN_USE
#define ERROR_DEBUGGER_IN_USE 1279
#endif

static HANDLE GetMainThreadHandle(DWORD pid) {
    HANDLE hSnapshot = CreateToolhelp32Snapshot(TH32CS_SNAPTHREAD, 0);
    if (hSnapshot == INVALID_HANDLE_VALUE) {
        return nullptr;
    }

    HANDLE hThread = nullptr;
    THREADENTRY32 te = { sizeof(te) };
    if (Thread32First(hSnapshot, &te)) {
        do {
            if (te.th32OwnerProcessID == pid) {
                hThread = OpenThread(THREAD_ALL_ACCESS, FALSE, te.th32ThreadID);
                break;
            }
        } while (Thread32Next(hSnapshot, &te));
    }
    CloseHandle(hSnapshot);
    return hThread;
}

#define WM_DEBUG_EVENT (WM_USER + 100)
#define WM_DEBUG_PAUSED (WM_USER + 101)
#define WM_DEBUG_RESUMED (WM_USER + 102)
#define WM_DEBUG_EXIT (WM_USER + 103)

Debugger::Debugger()
    : m_hProcess(nullptr)
    , m_hThread(nullptr)
    , m_pid(0)
    , m_tid(0)
    , m_hDebugThread(nullptr)
    , m_shouldStop(false)
    , m_state(DebugState::Idle)
    , m_currentAddress(0)
    , m_hWndListener(nullptr)
    , m_steppingOver(false)
    , m_stepOverAddress(0) {
}

Debugger::~Debugger() {
    TerminateProcess();
}

bool Debugger::LaunchProcess(const std::wstring& path) {
    STARTUPINFOW si = { sizeof(si) };
    PROCESS_INFORMATION pi = {};
    si.cb = sizeof(STARTUPINFOW);

    std::wstring mutablePath = path;
    std::wstring workDir = path;
    size_t pos = workDir.find_last_of(L"\\/");
    if (pos != std::wstring::npos) {
        workDir = workDir.substr(0, pos);
    }

    if (!CreateProcessW(nullptr, &mutablePath[0], nullptr, nullptr, FALSE,
                        DEBUG_PROCESS | CREATE_NEW_CONSOLE, nullptr,
                        pos != std::wstring::npos ? workDir.c_str() : nullptr, &si, &pi)) {
        DWORD error = GetLastError();
        std::wostringstream oss;
        oss << L"CreateProcess failed: " << error;
        m_lastError = oss.str();
        return false;
    }

    m_hProcess = pi.hProcess;
    m_hThread = pi.hThread;
    m_pid = pi.dwProcessId;
    m_tid = pi.dwThreadId;
    m_state = DebugState::Running;
    m_breakpoints.clear();
    m_shouldStop = false;

    m_hDebugThread = CreateThread(nullptr, 0, DebugThreadProc, this, 0, nullptr);
    if (!m_hDebugThread) {
        m_lastError = L"Failed to create debug thread";
        ::TerminateProcess(m_hProcess, 0);
        CloseHandle(m_hProcess);
        CloseHandle(m_hThread);
        return false;
    }

    return true;
}

bool Debugger::AttachProcess(DWORD pid) {
    if (pid == 0 || pid == 4) {
        m_lastError = L"Cannot attach to system idle process (PID 0) or system process (PID 4)";
        return false;
    }

    if (GetCurrentProcessId() == pid) {
        m_lastError = L"Cannot attach debugger to itself";
        return false;
    }

    HANDLE hTestProcess = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, FALSE, pid);
    if (!hTestProcess) {
        DWORD error = GetLastError();
        std::wostringstream oss;
        oss << L"Process not accessible (error: " << error << L")";
        if (error == ERROR_ACCESS_DENIED) {
            oss << L" - try running as Administrator";
        } else if (error == ERROR_INVALID_PARAMETER) {
            oss << L" - process does not exist";
        }
        m_lastError = oss.str();
        return false;
    }
    CloseHandle(hTestProcess);

    if (!DebugActiveProcess(pid)) {
        DWORD error = GetLastError();
        std::wostringstream oss;
        oss << L"DebugActiveProcess failed: " << error;
        
        switch (error) {
            case ERROR_INVALID_PARAMETER:
                oss << L" (Invalid PID or cannot debug this process. Possible architecture mismatch: 64-bit debugger cannot debug 32-bit process, or vice versa)";
                break;
            case ERROR_ACCESS_DENIED:
                oss << L" (Access denied - try running as Administrator)";
                break;
            case ERROR_DEBUGGER_IN_USE:
                oss << L" (Process is already being debugged)";
                break;
            case ERROR_NOT_ENOUGH_MEMORY:
                oss << L" (Not enough memory)";
                break;
            case ERROR_PARTIAL_COPY:
                oss << L" (Architecture mismatch between debugger and target process)";
                break;
        }
        
        m_lastError = oss.str();
        return false;
    }

    m_pid = pid;
    m_hProcess = OpenProcess(PROCESS_ALL_ACCESS, FALSE, pid);
    if (!m_hProcess) {
        DWORD error = GetLastError();
        std::wostringstream oss;
        oss << L"Failed to open process (error: " << error << L")";
        m_lastError = oss.str();
        DebugActiveProcessStop(pid);
        return false;
    }

    m_hThread = GetMainThreadHandle(pid);
    if (!m_hThread) {
        m_lastError = L"Failed to open thread (process may have no threads yet)";
    }

    SymInitialize(m_hProcess, nullptr, TRUE);

    m_state = DebugState::Running;
    m_breakpoints.clear();
    m_shouldStop = false;

    m_hDebugThread = CreateThread(nullptr, 0, DebugThreadProc, this, 0, nullptr);
    if (!m_hDebugThread) {
        m_lastError = L"Failed to create debug thread";
        return false;
    }

    return true;
}

bool Debugger::DetachProcess() {
    if (m_state == DebugState::Idle || m_state == DebugState::Terminated) {
        return true;
    }

    m_shouldStop = true;

    for (auto& pair : m_breakpoints) {
        RestoreBreakpoint(pair.first);
    }

    DebugActiveProcessStop(m_pid);

    if (m_hDebugThread) {
        WaitForSingleObject(m_hDebugThread, 5000);
        CloseHandle(m_hDebugThread);
        m_hDebugThread = nullptr;
    }

    if (m_hThread) {
        CloseHandle(m_hThread);
        m_hThread = nullptr;
    }
    if (m_hProcess) {
        CloseHandle(m_hProcess);
        m_hProcess = nullptr;
    }

    m_state = DebugState::Idle;
    m_pid = 0;
    m_tid = 0;
    m_breakpoints.clear();

    return true;
}

bool Debugger::TerminateProcess() {
    if (m_state == DebugState::Idle || m_state == DebugState::Terminated) {
        return true;
    }

    m_shouldStop = true;

    if (m_hProcess) {
        ::TerminateProcess(m_hProcess, 0);
    }

    if (m_hDebugThread) {
        WaitForSingleObject(m_hDebugThread, 5000);
        CloseHandle(m_hDebugThread);
        m_hDebugThread = nullptr;
    }

    if (m_hThread) {
        CloseHandle(m_hThread);
        m_hThread = nullptr;
    }
    if (m_hProcess) {
        CloseHandle(m_hProcess);
        m_hProcess = nullptr;
    }

    m_state = DebugState::Terminated;
    m_pid = 0;
    m_tid = 0;
    m_breakpoints.clear();

    return true;
}

DWORD WINAPI Debugger::DebugThreadProc(LPVOID lpParam) {
    Debugger* debugger = static_cast<Debugger*>(lpParam);
    debugger->DebugLoop();
    return 0;
}

void Debugger::DebugLoop() {
    DEBUG_EVENT debugEvent = {};

    while (!m_shouldStop) {
        if (!WaitForDebugEvent(&debugEvent, INFINITE)) {
            DWORD error = GetLastError();
            if (error == ERROR_INVALID_HANDLE || error == ERROR_ACCESS_DENIED) {
                break;
            }
            Sleep(100);
            continue;
        }

        HandleDebugEvent(debugEvent);

        if (m_state == DebugState::Paused || m_state == DebugState::SingleStep) {
            if (m_hWndListener) {
                PostMessage(m_hWndListener, WM_DEBUG_PAUSED, 0, 0);
            }

            while ((m_state == DebugState::Paused || m_state == DebugState::SingleStep) && !m_shouldStop) {
                Sleep(100);
            }

            if (m_state == DebugState::Terminated || m_shouldStop) {
                break;
            }
        }

        ContinueDebugEvent(debugEvent.dwProcessId, debugEvent.dwThreadId, DBG_CONTINUE);
    }

    if (m_hWndListener) {
        PostMessage(m_hWndListener, WM_DEBUG_EXIT, 0, 0);
    }
}

void Debugger::HandleDebugEvent(const DEBUG_EVENT& debugEvent) {
    switch (debugEvent.dwDebugEventCode) {
        case CREATE_PROCESS_DEBUG_EVENT:
            OnCreateProcess(debugEvent.u.CreateProcessInfo);
            break;
        case CREATE_THREAD_DEBUG_EVENT:
            OnCreateThread(debugEvent.u.CreateThread);
            break;
        case EXIT_PROCESS_DEBUG_EVENT:
            OnExitProcess(debugEvent.u.ExitProcess);
            break;
        case EXIT_THREAD_DEBUG_EVENT:
            OnExitThread(debugEvent.u.ExitThread);
            break;
        case LOAD_DLL_DEBUG_EVENT:
            OnLoadDll(debugEvent.u.LoadDll);
            break;
        case UNLOAD_DLL_DEBUG_EVENT:
            OnUnloadDll(debugEvent.u.UnloadDll);
            break;
        case EXCEPTION_DEBUG_EVENT:
            OnException(debugEvent.u.Exception);
            break;
        case OUTPUT_DEBUG_STRING_EVENT:
            OnDebugString(debugEvent.u.DebugString);
            break;
    }
}

void Debugger::OnCreateProcess(const CREATE_PROCESS_DEBUG_INFO& info) {
    m_hThread = info.hThread;
    m_tid = GetThreadId(info.hThread);
    m_currentAddress = (DWORD64)info.lpStartAddress;

    SymInitialize(m_hProcess, nullptr, TRUE);
}

void Debugger::OnCreateThread(const CREATE_THREAD_DEBUG_INFO& info) {
}

void Debugger::OnExitProcess(const EXIT_PROCESS_DEBUG_INFO& info) {
    m_state = DebugState::Terminated;
    m_shouldStop = true;
}

void Debugger::OnExitThread(const EXIT_THREAD_DEBUG_INFO& info) {
}

void Debugger::OnLoadDll(const LOAD_DLL_DEBUG_INFO& info) {
}

void Debugger::OnUnloadDll(const UNLOAD_DLL_DEBUG_INFO& info) {
}

void Debugger::OnException(const EXCEPTION_DEBUG_INFO& info) {
    DWORD exceptionCode = info.ExceptionRecord.ExceptionCode;
    DWORD64 exceptionAddress = (DWORD64)info.ExceptionRecord.ExceptionAddress;

    if (exceptionCode == EXCEPTION_BREAKPOINT) {
        auto it = m_breakpoints.find(exceptionAddress);
        if (it != m_breakpoints.end() && it->second.enabled) {
            HandleBreakpointHit(exceptionAddress);
        } else {
            m_currentAddress = exceptionAddress;
            m_state = DebugState::Paused;
        }
    } else if (exceptionCode == EXCEPTION_SINGLE_STEP) {
        if (m_steppingOver) {
            m_steppingOver = false;
            CONTEXT ctx;
            ctx.ContextFlags = CONTEXT_CONTROL;
            if (GetThreadContext(m_hThread, &ctx)) {
                m_currentAddress = ctx.Rip;
                if (m_currentAddress == m_stepOverAddress) {
                    m_state = DebugState::Paused;
                } else {
                    m_state = DebugState::Running;
                }
            }
        } else {
            CONTEXT ctx;
            ctx.ContextFlags = CONTEXT_CONTROL;
            if (GetThreadContext(m_hThread, &ctx)) {
                m_currentAddress = ctx.Rip;
            }
            m_state = DebugState::Paused;
        }
    } else {
        m_currentAddress = exceptionAddress;
        m_state = DebugState::Paused;
    }
}

void Debugger::OnDebugString(const OUTPUT_DEBUG_STRING_INFO& info) {
}

void Debugger::HandleBreakpointHit(DWORD64 address) {
    RestoreBreakpoint(address);

    CONTEXT ctx;
    ctx.ContextFlags = CONTEXT_CONTROL;
    if (GetThreadContext(m_hThread, &ctx)) {
        ctx.Rip = address;
        SetThreadContext(m_hThread, &ctx);
        m_currentAddress = ctx.Rip;
    }

    ctx.ContextFlags = CONTEXT_CONTROL;
    if (GetThreadContext(m_hThread, &ctx)) {
        ctx.EFlags |= 0x100;
        SetThreadContext(m_hThread, &ctx);
    }

    m_state = DebugState::SingleStep;
}

bool Debugger::SetBreakpoint(DWORD64 address) {
    std::lock_guard<std::mutex> lock(m_mutex);

    auto it = m_breakpoints.find(address);
    if (it != m_breakpoints.end()) {
        return true;
    }

    Breakpoint bp;
    bp.address = address;
    bp.enabled = false;
    bp.originalByte = 0;

    if (!ReadMemory(address, &bp.originalByte, 1)) {
        return false;
    }

    BYTE int3 = 0xCC;
    if (!WriteMemory(address, &int3, 1)) {
        return false;
    }

    bp.enabled = true;
    m_breakpoints[address] = bp;

    return true;
}

bool Debugger::RemoveBreakpoint(DWORD64 address) {
    std::lock_guard<std::mutex> lock(m_mutex);

    auto it = m_breakpoints.find(address);
    if (it == m_breakpoints.end()) {
        return true;
    }

    if (it->second.enabled) {
        RestoreBreakpoint(address);
    }

    m_breakpoints.erase(it);
    return true;
}

bool Debugger::ToggleBreakpoint(DWORD64 address) {
    std::lock_guard<std::mutex> lock(m_mutex);

    auto it = m_breakpoints.find(address);
    if (it == m_breakpoints.end()) {
        return SetBreakpoint(address);
    }

    if (it->second.enabled) {
        return RestoreBreakpoint(address);
    } else {
        return EnableBreakpoint(address);
    }
}

bool Debugger::RestoreBreakpoint(DWORD64 address) {
    auto it = m_breakpoints.find(address);
    if (it == m_breakpoints.end() || !it->second.enabled) {
        return true;
    }

    if (!WriteMemory(address, &it->second.originalByte, 1)) {
        return false;
    }

    it->second.enabled = false;
    return true;
}

bool Debugger::EnableBreakpoint(DWORD64 address) {
    auto it = m_breakpoints.find(address);
    if (it == m_breakpoints.end() || it->second.enabled) {
        return true;
    }

    BYTE int3 = 0xCC;
    if (!WriteMemory(address, &int3, 1)) {
        return false;
    }

    it->second.enabled = true;
    return true;
}

bool Debugger::Continue() {
    for (auto& pair : m_breakpoints) {
        if (!pair.second.enabled) {
            EnableBreakpoint(pair.first);
        }
    }

    m_state = DebugState::Running;

    if (m_hWndListener) {
        PostMessage(m_hWndListener, WM_DEBUG_RESUMED, 0, 0);
    }

    return true;
}

bool Debugger::StepInto() {
    CONTEXT ctx;
    ctx.ContextFlags = CONTEXT_CONTROL;
    if (!GetThreadContext(m_hThread, &ctx)) {
        return false;
    }

    ctx.EFlags |= 0x100;
    if (!SetThreadContext(m_hThread, &ctx)) {
        return false;
    }

    m_state = DebugState::Running;
    return true;
}

bool Debugger::StepOver() {
    BYTE buffer[16];
    SIZE_T bytesRead;
    if (!ReadMemory(m_currentAddress, buffer, sizeof(buffer), &bytesRead)) {
        return StepInto();
    }

    if (bytesRead > 0 && (buffer[0] == 0xE8 || buffer[0] == 0x9A)) {
        DWORD64 nextAddress = m_currentAddress + 5;
        m_steppingOver = true;
        m_stepOverAddress = nextAddress;
        SetBreakpoint(nextAddress);
        return Continue();
    } else if (bytesRead > 1 && buffer[0] == 0xFF && (buffer[1] & 0x38) == 0x10) {
        DWORD64 nextAddress = m_currentAddress + 2;
        m_steppingOver = true;
        m_stepOverAddress = nextAddress;
        SetBreakpoint(nextAddress);
        return Continue();
    }

    return StepInto();
}

bool Debugger::ReadMemory(DWORD64 address, void* buffer, SIZE_T size, SIZE_T* bytesRead) {
    if (!m_hProcess) {
        return false;
    }

    SIZE_T read = 0;
    BOOL result = ReadProcessMemory(m_hProcess, (LPCVOID)address, buffer, size, &read);

    if (bytesRead) {
        *bytesRead = read;
    }

    return result != FALSE && read == size;
}

bool Debugger::WriteMemory(DWORD64 address, const void* buffer, SIZE_T size, SIZE_T* bytesWritten) {
    if (!m_hProcess) {
        return false;
    }

    SIZE_T written = 0;
    BOOL result = WriteProcessMemory(m_hProcess, (LPVOID)address, buffer, size, &written);

    if (bytesWritten) {
        *bytesWritten = written;
    }

    return result != FALSE && written == size;
}

bool Debugger::GetRegisters(CONTEXT& context) {
    if (!m_hThread) {
        return false;
    }

    context.ContextFlags = CONTEXT_FULL;
    return GetThreadContext(m_hThread, &context) != FALSE;
}

bool Debugger::SetRegisters(const CONTEXT& context) {
    if (!m_hThread) {
        return false;
    }

    return SetThreadContext(m_hThread, &context) != FALSE;
}
