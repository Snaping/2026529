#include "SerialHook.h"
#include "HookConfig.h"
#include "IPCManager.h"
#include <QDebug>
#include <QRegularExpression>

SerialHook* SerialHook::s_instance = nullptr;

SerialHook* SerialHook::instance()
{
    if (!s_instance) {
        s_instance = new SerialHook();
    }
    return s_instance;
}

SerialHook::SerialHook(QObject* parent)
    : QObject(parent)
{
}

SerialHook::~SerialHook()
{
    uninstallHooks();
}

bool SerialHook::installHooks()
{
    if (m_hooksInstalled) {
        return true;
    }

    QMutexLocker locker(&m_hookMutex);

    HMODULE hKernel32 = GetModuleHandleW(L"kernel32.dll");
    if (!hKernel32) {
        return false;
    }

    m_OriginalCreateFileW = (decltype(m_OriginalCreateFileW))GetProcAddress(hKernel32, "CreateFileW");
    m_OriginalReadFile = (decltype(m_OriginalReadFile))GetProcAddress(hKernel32, "ReadFile");
    m_OriginalWriteFile = (decltype(m_OriginalWriteFile))GetProcAddress(hKernel32, "WriteFile");
    m_OriginalGetCommState = (decltype(m_OriginalGetCommState))GetProcAddress(hKernel32, "GetCommState");
    m_OriginalSetCommState = (decltype(m_OriginalSetCommState))GetProcAddress(hKernel32, "SetCommState");
    m_OriginalGetCommTimeouts = (decltype(m_OriginalGetCommTimeouts))GetProcAddress(hKernel32, "GetCommTimeouts");
    m_OriginalSetCommTimeouts = (decltype(m_OriginalSetCommTimeouts))GetProcAddress(hKernel32, "SetCommTimeouts");
    m_OriginalCloseHandle = (decltype(m_OriginalCloseHandle))GetProcAddress(hKernel32, "CloseHandle");
    m_OriginalPurgeComm = (decltype(m_OriginalPurgeComm))GetProcAddress(hKernel32, "PurgeComm");
    m_OriginalEscapeCommFunction = (decltype(m_OriginalEscapeCommFunction))GetProcAddress(hKernel32, "EscapeCommFunction");
    m_OriginalGetCommModemStatus = (decltype(m_OriginalGetCommModemStatus))GetProcAddress(hKernel32, "GetCommModemStatus");
    m_OriginalSetCommMask = (decltype(m_OriginalSetCommMask))GetProcAddress(hKernel32, "SetCommMask");
    m_OriginalWaitCommEvent = (decltype(m_OriginalWaitCommEvent))GetProcAddress(hKernel32, "WaitCommEvent");

    bool allOk = true;

    HookEntry entry;
    if (m_OriginalCreateFileW) {
        if (installInlineHook(m_OriginalCreateFileW, (void*)HookedCreateFileW, entry)) {
            m_hooks["CreateFileW"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalReadFile) {
        if (installInlineHook(m_OriginalReadFile, (void*)HookedReadFile, entry)) {
            m_hooks["ReadFile"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalWriteFile) {
        if (installInlineHook(m_OriginalWriteFile, (void*)HookedWriteFile, entry)) {
            m_hooks["WriteFile"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalGetCommState) {
        if (installInlineHook(m_OriginalGetCommState, (void*)HookedGetCommState, entry)) {
            m_hooks["GetCommState"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalSetCommState) {
        if (installInlineHook(m_OriginalSetCommState, (void*)HookedSetCommState, entry)) {
            m_hooks["SetCommState"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalGetCommTimeouts) {
        if (installInlineHook(m_OriginalGetCommTimeouts, (void*)HookedGetCommTimeouts, entry)) {
            m_hooks["GetCommTimeouts"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalSetCommTimeouts) {
        if (installInlineHook(m_OriginalSetCommTimeouts, (void*)HookedSetCommTimeouts, entry)) {
            m_hooks["SetCommTimeouts"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalCloseHandle) {
        if (installInlineHook(m_OriginalCloseHandle, (void*)HookedCloseHandle, entry)) {
            m_hooks["CloseHandle"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalPurgeComm) {
        if (installInlineHook(m_OriginalPurgeComm, (void*)HookedPurgeComm, entry)) {
            m_hooks["PurgeComm"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalEscapeCommFunction) {
        if (installInlineHook(m_OriginalEscapeCommFunction, (void*)HookedEscapeCommFunction, entry)) {
            m_hooks["EscapeCommFunction"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalGetCommModemStatus) {
        if (installInlineHook(m_OriginalGetCommModemStatus, (void*)HookedGetCommModemStatus, entry)) {
            m_hooks["GetCommModemStatus"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalSetCommMask) {
        if (installInlineHook(m_OriginalSetCommMask, (void*)HookedSetCommMask, entry)) {
            m_hooks["SetCommMask"] = entry;
        } else {
            allOk = false;
        }
    }

    if (m_OriginalWaitCommEvent) {
        if (installInlineHook(m_OriginalWaitCommEvent, (void*)HookedWaitCommEvent, entry)) {
            m_hooks["WaitCommEvent"] = entry;
        } else {
            allOk = false;
        }
    }

    m_hooksInstalled = allOk;
    return allOk;
}

bool SerialHook::uninstallHooks()
{
    if (!m_hooksInstalled) {
        return true;
    }

    QMutexLocker locker(&m_hookMutex);

    for (auto it = m_hooks.begin(); it != m_hooks.end(); ++it) {
        uninstallInlineHook(*it);
    }

    m_hooks.clear();
    m_hooksInstalled = false;
    return true;
}

bool SerialHook::isHooksInstalled() const
{
    return m_hooksInstalled;
}

void SerialHook::setPortNameOverride(HANDLE hFile, const QString& portName)
{
    QMutexLocker locker(&m_hookMutex);
    m_handleToPortMap[hFile] = portName;
}

QString SerialHook::getPortNameOverride(HANDLE hFile) const
{
    QMutexLocker locker(&m_hookMutex);
    return m_handleToPortMap.value(hFile, QString());
}

void SerialHook::removePortNameOverride(HANDLE hFile)
{
    QMutexLocker locker(&m_hookMutex);
    m_handleToPortMap.remove(hFile);
}

bool SerialHook::installInlineHook(void* targetFunc, void* hookFunc, HookEntry& entry)
{
    if (!targetFunc || !hookFunc) {
        return false;
    }

    entry.originalFunction = targetFunc;
    entry.hookFunction = hookFunc;
    entry.isInstalled = false;

    DWORD oldProtect;
    if (!VirtualProtect(targetFunc, 16, PAGE_EXECUTE_READWRITE, &oldProtect)) {
        return false;
    }

    memcpy(entry.originalBytes, targetFunc, 16);

    bool ok = writeJumpInstruction(targetFunc, hookFunc);

    if (ok) {
        memcpy(entry.jumpBytes, targetFunc, 16);
        entry.isInstalled = true;
    } else {
        memcpy(targetFunc, entry.originalBytes, 16);
    }

    VirtualProtect(targetFunc, 16, oldProtect, &oldProtect);
    FlushInstructionCache(GetCurrentProcess(), targetFunc, 16);

    return ok;
}

bool SerialHook::uninstallInlineHook(HookEntry& entry)
{
    if (!entry.isInstalled || !entry.originalFunction) {
        return true;
    }

    DWORD oldProtect;
    if (!VirtualProtect(entry.originalFunction, 16, PAGE_EXECUTE_READWRITE, &oldProtect)) {
        return false;
    }

    memcpy(entry.originalFunction, entry.originalBytes, 16);

    VirtualProtect(entry.originalFunction, 16, oldProtect, &oldProtect);
    FlushInstructionCache(GetCurrentProcess(), entry.originalFunction, 16);

    entry.isInstalled = false;
    return true;
}

bool SerialHook::writeJumpInstruction(void* address, void* target)
{
    if (!address || !target) {
        return false;
    }

#if defined(_M_X64) || defined(__x86_64__)
    BYTE jumpCode[] = {
        0xFF, 0x25, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
    };
    quint64 targetAddr = (quint64)target;
    memcpy(jumpCode + 6, &targetAddr, 8);
    memcpy(address, jumpCode, 14);
    return true;
#else
    BYTE jumpCode[] = { 0xE9, 0x00, 0x00, 0x00, 0x00 };
    DWORD relativeAddr = (DWORD)target - (DWORD)address - 5;
    memcpy(jumpCode + 1, &relativeAddr, 4);
    memcpy(address, jumpCode, 5);
    return true;
#endif
}

bool SerialHook::writeProtectedMemory(void* address, const void* data, size_t size)
{
    DWORD oldProtect;
    if (!VirtualProtect(address, size, PAGE_EXECUTE_READWRITE, &oldProtect)) {
        return false;
    }

    memcpy(address, data, size);

    VirtualProtect(address, size, oldProtect, &oldProtect);
    FlushInstructionCache(GetCurrentProcess(), address, size);

    return true;
}

QString SerialHook::resolvePortName(LPCWSTR lpFileName)
{
    if (!lpFileName) {
        return QString();
    }

    QString fileName = QString::fromWCharArray(lpFileName);
    return normalizePortName(lpFileName);
}

QString SerialHook::normalizePortName(LPCWSTR lpFileName)
{
    if (!lpFileName) {
        return QString();
    }

    QString fileName = QString::fromWCharArray(lpFileName);

    QRegularExpression regex(R"(\\\\\.\\(COM\d+))", QRegularExpression::CaseInsensitiveOption);
    QRegularExpressionMatch match = regex.match(fileName);
    if (match.hasMatch()) {
        return match.captured(1).toUpper();
    }

    QRegularExpression simpleRegex(R"(^(COM\d+)$)", QRegularExpression::CaseInsensitiveOption);
    match = simpleRegex.match(fileName);
    if (match.hasMatch()) {
        return match.captured(1).toUpper();
    }

    if (fileName.startsWith("COM", Qt::CaseInsensitive)) {
        QRegularExpression numRegex(R"(COM(\d+))", QRegularExpression::CaseInsensitiveOption);
        match = numRegex.match(fileName);
        if (match.hasMatch()) {
            return QString("COM%1").arg(match.captured(1)).toUpper();
        }
    }

    return QString();
}

HANDLE WINAPI SerialHook::HookedCreateFileW(
    LPCWSTR lpFileName,
    DWORD dwDesiredAccess,
    DWORD dwShareMode,
    LPSECURITY_ATTRIBUTES lpSecurityAttributes,
    DWORD dwCreationDisposition,
    DWORD dwFlagsAndAttributes,
    HANDLE hTemplateFile)
{
    if (!s_instance || !s_instance->m_OriginalCreateFileW) {
        return CreateFileW(lpFileName, dwDesiredAccess, dwShareMode, lpSecurityAttributes,
                          dwCreationDisposition, dwFlagsAndAttributes, hTemplateFile);
    }

    QString portName = s_instance->normalizePortName(lpFileName);
    if (!portName.isEmpty()) {
        HookConfig* config = HookConfig::instance();

        if (config->isPortRedirected(portName)) {
            QString redirectPort = config->getRedirectPort(portName);

            if (HookConfig::instance()->isLoggingEnabled()) {
                QString logMsg = QString("Port redirect: %1 -> %2").arg(portName, redirectPort);
                IPCManager::instance()->sendLog(logMsg, portName);
            }

            std::wstring redirectPath = QString("\\\\.\\%1").arg(redirectPort).toStdWString();

            HANDLE hFile = s_instance->m_OriginalCreateFileW(
                redirectPath.c_str(), dwDesiredAccess, dwShareMode, lpSecurityAttributes,
                dwCreationDisposition, dwFlagsAndAttributes, hTemplateFile);

            if (hFile != INVALID_HANDLE_VALUE) {
                s_instance->setPortNameOverride(hFile, portName);

                if (HookConfig::instance()->isLoggingEnabled()) {
                    QString logMsg = QString("Opened redirected port: %1 (handle: %2)").arg(portName).arg((quint64)hFile);
                    IPCManager::instance()->sendLog(logMsg, portName);
                }
            }

            return hFile;
        }
    }

    HANDLE hFile = s_instance->m_OriginalCreateFileW(
        lpFileName, dwDesiredAccess, dwShareMode, lpSecurityAttributes,
        dwCreationDisposition, dwFlagsAndAttributes, hTemplateFile);

    if (hFile != INVALID_HANDLE_VALUE && !portName.isEmpty()) {
        s_instance->setPortNameOverride(hFile, portName);

        if (HookConfig::instance()->isLoggingEnabled()) {
            QString logMsg = QString("Opened port: %1 (handle: %2)").arg(portName).arg((quint64)hFile);
            IPCManager::instance()->sendLog(logMsg, portName);
        }
    }

    return hFile;
}

BOOL WINAPI SerialHook::HookedReadFile(
    HANDLE hFile,
    LPVOID lpBuffer,
    DWORD nNumberOfBytesToRead,
    LPDWORD lpNumberOfBytesRead,
    LPOVERLAPPED lpOverlapped)
{
    if (!s_instance || !s_instance->m_OriginalReadFile) {
        return ReadFile(hFile, lpBuffer, nNumberOfBytesToRead, lpNumberOfBytesRead, lpOverlapped);
    }

    QString portName = s_instance->getPortNameOverride(hFile);

    BOOL result = s_instance->m_OriginalReadFile(
        hFile, lpBuffer, nNumberOfBytesToRead, lpNumberOfBytesRead, lpOverlapped);

    if (result && !portName.isEmpty() && lpNumberOfBytesRead && *lpNumberOfBytesRead > 0) {
        QByteArray data((const char*)lpBuffer, *lpNumberOfBytesRead);

        if (HookConfig::instance()->isLoggingEnabled()) {
            IPCManager::instance()->sendData(data, portName, false);
        }
    }

    return result;
}

BOOL WINAPI SerialHook::HookedWriteFile(
    HANDLE hFile,
    LPCVOID lpBuffer,
    DWORD nNumberOfBytesToWrite,
    LPDWORD lpNumberOfBytesWritten,
    LPOVERLAPPED lpOverlapped)
{
    if (!s_instance || !s_instance->m_OriginalWriteFile) {
        return WriteFile(hFile, lpBuffer, nNumberOfBytesToWrite, lpNumberOfBytesWritten, lpOverlapped);
    }

    QString portName = s_instance->getPortNameOverride(hFile);

    if (!portName.isEmpty() && nNumberOfBytesToWrite > 0) {
        QByteArray data((const char*)lpBuffer, nNumberOfBytesToWrite);

        if (HookConfig::instance()->isLoggingEnabled()) {
            IPCManager::instance()->sendData(data, portName, true);
        }
    }

    return s_instance->m_OriginalWriteFile(
        hFile, lpBuffer, nNumberOfBytesToWrite, lpNumberOfBytesWritten, lpOverlapped);
}

BOOL WINAPI SerialHook::HookedGetCommState(HANDLE hFile, LPDCB lpDCB)
{
    if (!s_instance || !s_instance->m_OriginalGetCommState) {
        return GetCommState(hFile, lpDCB);
    }
    return s_instance->m_OriginalGetCommState(hFile, lpDCB);
}

BOOL WINAPI SerialHook::HookedSetCommState(HANDLE hFile, LPDCB lpDCB)
{
    if (!s_instance || !s_instance->m_OriginalSetCommState) {
        return SetCommState(hFile, lpDCB);
    }
    return s_instance->m_OriginalSetCommState(hFile, lpDCB);
}

BOOL WINAPI SerialHook::HookedGetCommTimeouts(HANDLE hFile, LPCOMMTIMEOUTS lpCommTimeouts)
{
    if (!s_instance || !s_instance->m_OriginalGetCommTimeouts) {
        return GetCommTimeouts(hFile, lpCommTimeouts);
    }
    return s_instance->m_OriginalGetCommTimeouts(hFile, lpCommTimeouts);
}

BOOL WINAPI SerialHook::HookedSetCommTimeouts(HANDLE hFile, LPCOMMTIMEOUTS lpCommTimeouts)
{
    if (!s_instance || !s_instance->m_OriginalSetCommTimeouts) {
        return SetCommTimeouts(hFile, lpCommTimeouts);
    }
    return s_instance->m_OriginalSetCommTimeouts(hFile, lpCommTimeouts);
}

BOOL WINAPI SerialHook::HookedCloseHandle(HANDLE hObject)
{
    if (!s_instance || !s_instance->m_OriginalCloseHandle) {
        return CloseHandle(hObject);
    }

    QString portName = s_instance->getPortNameOverride(hObject);
    if (!portName.isEmpty()) {
        if (HookConfig::instance()->isLoggingEnabled()) {
            QString logMsg = QString("Closed port: %1 (handle: %2)").arg(portName).arg((quint64)hObject);
            IPCManager::instance()->sendLog(logMsg, portName);
        }
        s_instance->removePortNameOverride(hObject);
    }

    return s_instance->m_OriginalCloseHandle(hObject);
}

BOOL WINAPI SerialHook::HookedPurgeComm(HANDLE hFile, DWORD dwFlags)
{
    if (!s_instance || !s_instance->m_OriginalPurgeComm) {
        return PurgeComm(hFile, dwFlags);
    }
    return s_instance->m_OriginalPurgeComm(hFile, dwFlags);
}

BOOL WINAPI SerialHook::HookedEscapeCommFunction(HANDLE hFile, DWORD dwFunc)
{
    if (!s_instance || !s_instance->m_OriginalEscapeCommFunction) {
        return EscapeCommFunction(hFile, dwFunc);
    }
    return s_instance->m_OriginalEscapeCommFunction(hFile, dwFunc);
}

BOOL WINAPI SerialHook::HookedGetCommModemStatus(HANDLE hFile, LPDWORD lpModemStat)
{
    if (!s_instance || !s_instance->m_OriginalGetCommModemStatus) {
        return GetCommModemStatus(hFile, lpModemStat);
    }
    return s_instance->m_OriginalGetCommModemStatus(hFile, lpModemStat);
}

BOOL WINAPI SerialHook::HookedSetCommMask(HANDLE hFile, DWORD dwEvtMask)
{
    if (!s_instance || !s_instance->m_OriginalSetCommMask) {
        return SetCommMask(hFile, dwEvtMask);
    }
    return s_instance->m_OriginalSetCommMask(hFile, dwEvtMask);
}

BOOL WINAPI SerialHook::HookedWaitCommEvent(HANDLE hFile, LPDWORD lpEvtMask, LPOVERLAPPED lpOverlapped)
{
    if (!s_instance || !s_instance->m_OriginalWaitCommEvent) {
        return WaitCommEvent(hFile, lpEvtMask, lpOverlapped);
    }
    return s_instance->m_OriginalWaitCommEvent(hFile, lpEvtMask, lpOverlapped);
}
