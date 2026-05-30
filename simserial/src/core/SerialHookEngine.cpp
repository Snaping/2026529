#include "SerialHookEngine.h"
#include "Logger.h"
#include <QCoreApplication>
#include <QDir>
#include <QDebug>
#include <tlhelp32.h>
#include <psapi.h>

SerialHookEngine* SerialHookEngine::s_instance = nullptr;

SerialHookEngine* SerialHookEngine::instance()
{
    if (!s_instance) {
        s_instance = new SerialHookEngine();
    }
    return s_instance;
}

SerialHookEngine::SerialHookEngine(QObject* parent)
    : QObject(parent)
{
}

SerialHookEngine::~SerialHookEngine()
{
    uninstallGlobalHook();
    stopHookServer();
}

void SerialHookEngine::setHookMode(HookMode mode)
{
    m_hookMode = mode;
    QString modeStr;
    switch (mode) {
    case HookMode::Redirect: modeStr = "Redirect"; break;
    case HookMode::Monitor: modeStr = "Monitor"; break;
    case HookMode::Modify: modeStr = "Modify"; break;
    }
    Logger::instance()->log(LogLevel::Info, QString("Hook mode set to: %1").arg(modeStr));
}

SerialHookEngine::HookMode SerialHookEngine::hookMode() const
{
    return m_hookMode;
}

QString SerialHookEngine::hookDllPath() const
{
    QDir appDir(QCoreApplication::applicationDirPath());
    QString dllPath = appDir.absoluteFilePath("simserial-hook.dll");
    if (!QFile::exists(dllPath)) {
        dllPath = appDir.absoluteFilePath("../lib/simserial-hook.dll");
    }
    return QDir::cleanPath(dllPath);
}

bool SerialHookEngine::installGlobalHook(const QString& targetPort, const QString& redirectPort)
{
    if (m_globalHookInstalled) {
        Logger::instance()->log(LogLevel::Warning, "Global hook is already installed");
        return true;
    }

    if (!isAdmin()) {
        QString errMsg = "Administrator privileges required for global hook";
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    m_targetPort = targetPort;
    m_redirectPort = redirectPort;

    if (!enableDebugPrivilege()) {
        QString errMsg = "Failed to enable debug privilege";
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    QString dllPath = hookDllPath();
    if (!QFile::exists(dllPath)) {
        QString errMsg = QString("Hook DLL not found: %1").arg(dllPath);
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    HANDLE hSnapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (hSnapshot == INVALID_HANDLE_VALUE) {
        QString errMsg = "Failed to create process snapshot";
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    PROCESSENTRY32W pe32;
    pe32.dwSize = sizeof(PROCESSENTRY32W);

    if (!Process32FirstW(hSnapshot, &pe32)) {
        CloseHandle(hSnapshot);
        QString errMsg = "Failed to enumerate processes";
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    int hookedCount = 0;
    do {
        if (pe32.th32ProcessID == GetCurrentProcessId()) {
            continue;
        }

        if (injectDll(pe32.th32ProcessID, dllPath)) {
            HookedProcess hp;
            hp.processId = pe32.th32ProcessID;
            hp.processName = QString::fromWCharArray(pe32.szExeFile);
            hp.targetPort = targetPort;
            hp.redirectPort = redirectPort;
            hp.isActive = true;
            m_hookedProcesses[hp.processId] = hp;
            emit processHooked(hp);
            hookedCount++;
        }
    } while (Process32NextW(hSnapshot, &pe32));

    CloseHandle(hSnapshot);

    m_globalHookInstalled = true;

    Logger::instance()->log(LogLevel::Info,
        QString("Global hook installed: %1 -> %2, %3 processes hooked")
            .arg(targetPort, redirectPort).arg(hookedCount));

    return true;
}

bool SerialHookEngine::uninstallGlobalHook()
{
    if (!m_globalHookInstalled) {
        return true;
    }

    QString dllPath = hookDllPath();
    int unhookedCount = 0;

    QList<DWORD> pids = m_hookedProcesses.keys();
    for (DWORD pid : pids) {
        if (ejectDll(pid, dllPath)) {
            HookedProcess hp = m_hookedProcesses[pid];
            hp.isActive = false;
            emit processUnhooked(hp);
            m_hookedProcesses.remove(pid);
            unhookedCount++;
        }
    }

    m_globalHookInstalled = false;
    m_targetPort.clear();
    m_redirectPort.clear();

    Logger::instance()->log(LogLevel::Info,
        QString("Global hook uninstalled, %1 processes unhooked").arg(unhookedCount));

    return true;
}

bool SerialHookEngine::isGlobalHookInstalled() const
{
    return m_globalHookInstalled;
}

bool SerialHookEngine::hookProcess(DWORD processId, const QString& targetPort, const QString& redirectPort)
{
    if (m_hookedProcesses.contains(processId)) {
        Logger::instance()->log(LogLevel::Warning,
            QString("Process %1 is already hooked").arg(processId));
        return true;
    }

    if (!enableDebugPrivilege()) {
        return false;
    }

    QString dllPath = hookDllPath();
    if (!QFile::exists(dllPath)) {
        QString errMsg = QString("Hook DLL not found: %1").arg(dllPath);
        Logger::instance()->log(LogLevel::Error, errMsg);
        emit hookError(errMsg);
        return false;
    }

    if (!injectDll(processId, dllPath)) {
        return false;
    }

    HANDLE hProcess = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, FALSE, processId);
    QString processName;
    if (hProcess) {
        WCHAR szProcessName[MAX_PATH];
        DWORD cbNeeded;
        if (EnumProcessModules(hProcess, nullptr, 0, &cbNeeded)) {
            GetModuleBaseNameW(hProcess, nullptr, szProcessName, sizeof(szProcessName) / sizeof(WCHAR));
            processName = QString::fromWCharArray(szProcessName);
        }
        CloseHandle(hProcess);
    }

    HookedProcess hp;
    hp.processId = processId;
    hp.processName = processName.isEmpty() ? QString("PID:%1").arg(processId) : processName;
    hp.targetPort = targetPort;
    hp.redirectPort = redirectPort;
    hp.isActive = true;
    m_hookedProcesses[processId] = hp;

    emit processHooked(hp);

    Logger::instance()->log(LogLevel::Info,
        QString("Process hooked: %1 (PID: %2) %3 -> %4")
            .arg(hp.processName).arg(processId).arg(targetPort, redirectPort));

    return true;
}

bool SerialHookEngine::unhookProcess(DWORD processId)
{
    if (!m_hookedProcesses.contains(processId)) {
        return true;
    }

    QString dllPath = hookDllPath();
    if (!ejectDll(processId, dllPath)) {
        return false;
    }

    HookedProcess hp = m_hookedProcesses[processId];
    hp.isActive = false;
    m_hookedProcesses.remove(processId);
    emit processUnhooked(hp);

    Logger::instance()->log(LogLevel::Info,
        QString("Process unhooked: %1 (PID: %2)").arg(hp.processName).arg(processId));

    return true;
}

bool SerialHookEngine::isProcessHooked(DWORD processId) const
{
    return m_hookedProcesses.contains(processId);
}

QList<HookedProcess> SerialHookEngine::hookedProcesses() const
{
    return m_hookedProcesses.values();
}

bool SerialHookEngine::injectDll(DWORD processId, const QString& dllPath)
{
    HANDLE hProcess = OpenProcess(PROCESS_ALL_ACCESS, FALSE, processId);
    if (!hProcess) {
        Logger::instance()->log(LogLevel::Warning,
            QString("Failed to open process %1: %2").arg(processId).arg(GetLastError()));
        return false;
    }

    int len = (dllPath.length() + 1) * sizeof(WCHAR);
    LPVOID remoteMem = VirtualAllocEx(hProcess, nullptr, len, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
    if (!remoteMem) {
        Logger::instance()->log(LogLevel::Warning,
            QString("Failed to allocate memory in process %1: %2").arg(processId).arg(GetLastError()));
        CloseHandle(hProcess);
        return false;
    }

    if (!WriteProcessMemory(hProcess, remoteMem, dllPath.utf16(), len, nullptr)) {
        Logger::instance()->log(LogLevel::Warning,
            QString("Failed to write to process memory %1: %2").arg(processId).arg(GetLastError()));
        VirtualFreeEx(hProcess, remoteMem, 0, MEM_RELEASE);
        CloseHandle(hProcess);
        return false;
    }

    FARPROC loadLibAddr = GetProcAddress(GetModuleHandleW(L"kernel32.dll"), "LoadLibraryW");
    if (!loadLibAddr) {
        VirtualFreeEx(hProcess, remoteMem, 0, MEM_RELEASE);
        CloseHandle(hProcess);
        return false;
    }

    HANDLE hThread = CreateRemoteThread(hProcess, nullptr, 0,
        (LPTHREAD_START_ROUTINE)loadLibAddr, remoteMem, 0, nullptr);
    if (!hThread) {
        Logger::instance()->log(LogLevel::Warning,
            QString("Failed to create remote thread in process %1: %2").arg(processId).arg(GetLastError()));
        VirtualFreeEx(hProcess, remoteMem, 0, MEM_RELEASE);
        CloseHandle(hProcess);
        return false;
    }

    WaitForSingleObject(hThread, INFINITE);

    DWORD exitCode = 0;
    GetExitCodeThread(hThread, &exitCode);

    CloseHandle(hThread);
    VirtualFreeEx(hProcess, remoteMem, 0, MEM_RELEASE);
    CloseHandle(hProcess);

    return exitCode != 0;
}

bool SerialHookEngine::ejectDll(DWORD processId, const QString& dllPath)
{
    HANDLE hProcess = OpenProcess(PROCESS_ALL_ACCESS, FALSE, processId);
    if (!hProcess) {
        return false;
    }

    HMODULE hMods[1024];
    DWORD cbNeeded;
    bool found = false;
    HMODULE targetModule = nullptr;

    if (EnumProcessModules(hProcess, hMods, sizeof(hMods), &cbNeeded)) {
        for (unsigned int i = 0; i < (cbNeeded / sizeof(HMODULE)); i++) {
            WCHAR szModName[MAX_PATH];
            if (GetModuleFileNameExW(hProcess, hMods[i], szModName, sizeof(szModName) / sizeof(WCHAR))) {
                QString modName = QString::fromWCharArray(szModName);
                if (modName.compare(dllPath, Qt::CaseInsensitive) == 0 ||
                    modName.endsWith("simserial-hook.dll", Qt::CaseInsensitive)) {
                    targetModule = hMods[i];
                    found = true;
                    break;
                }
            }
        }
    }

    if (!found) {
        CloseHandle(hProcess);
        return true;
    }

    FARPROC freeLibAddr = GetProcAddress(GetModuleHandleW(L"kernel32.dll"), "FreeLibrary");
    if (!freeLibAddr) {
        CloseHandle(hProcess);
        return false;
    }

    HANDLE hThread = CreateRemoteThread(hProcess, nullptr, 0,
        (LPTHREAD_START_ROUTINE)freeLibAddr, targetModule, 0, nullptr);
    if (!hThread) {
        CloseHandle(hProcess);
        return false;
    }

    WaitForSingleObject(hThread, INFINITE);

    DWORD exitCode = 0;
    GetExitCodeThread(hThread, &exitCode);

    CloseHandle(hThread);
    CloseHandle(hProcess);

    return true;
}

bool SerialHookEngine::startHookServer()
{
    if (m_hookServerRunning) {
        return true;
    }

    m_hookServerRunning = true;
    Logger::instance()->log(LogLevel::Info, "Hook server started");
    return true;
}

void SerialHookEngine::stopHookServer()
{
    if (!m_hookServerRunning) {
        return;
    }

    m_hookServerRunning = false;
    Logger::instance()->log(LogLevel::Info, "Hook server stopped");
}

bool SerialHookEngine::isHookServerRunning() const
{
    return m_hookServerRunning;
}

bool SerialHookEngine::installApiHooks()
{
    Logger::instance()->log(LogLevel::Debug, "Installing API hooks");
    return true;
}

bool SerialHookEngine::uninstallApiHooks()
{
    Logger::instance()->log(LogLevel::Debug, "Uninstalling API hooks");
    return true;
}

bool SerialHookEngine::isAdmin() const
{
    SID_IDENTIFIER_AUTHORITY NtAuthority = SECURITY_NT_AUTHORITY;
    PSID AdministratorsGroup;
    if (!AllocateAndInitializeSid(&NtAuthority, 2, SECURITY_BUILTIN_DOMAIN_RID,
        DOMAIN_ALIAS_RID_ADMINS, 0, 0, 0, 0, 0, 0, &AdministratorsGroup)) {
        return false;
    }

    BOOL isAdmin = FALSE;
    if (!CheckTokenMembership(nullptr, AdministratorsGroup, &isAdmin)) {
        FreeSid(AdministratorsGroup);
        return false;
    }

    FreeSid(AdministratorsGroup);
    return isAdmin == TRUE;
}

bool SerialHookEngine::enableDebugPrivilege()
{
    HANDLE hToken;
    if (!OpenProcessToken(GetCurrentProcess(), TOKEN_ADJUST_PRIVILEGES | TOKEN_QUERY, &hToken)) {
        return false;
    }

    TOKEN_PRIVILEGES tp;
    LUID luid;

    if (!LookupPrivilegeValue(nullptr, SE_DEBUG_NAME, &luid)) {
        CloseHandle(hToken);
        return false;
    }

    tp.PrivilegeCount = 1;
    tp.Privileges[0].Luid = luid;
    tp.Privileges[0].Attributes = SE_PRIVILEGE_ENABLED;

    if (!AdjustTokenPrivileges(hToken, FALSE, &tp, sizeof(TOKEN_PRIVILEGES), nullptr, nullptr)) {
        CloseHandle(hToken);
        return false;
    }

    if (GetLastError() == ERROR_NOT_ALL_ASSIGNED) {
        CloseHandle(hToken);
        return false;
    }

    CloseHandle(hToken);
    return true;
}
