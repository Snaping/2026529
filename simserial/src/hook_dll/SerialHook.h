#ifndef SERIALHOOK_H
#define SERIALHOOK_H

#include <QObject>
#include <windows.h>
#include <QMap>
#include <QByteArray>
#include <QMutex>

struct HookEntry {
    QString functionName;
    QString moduleName;
    void* originalFunction;
    void* hookFunction;
    bool isInstalled;
    BYTE originalBytes[16];
    BYTE jumpBytes[16];
};

class SerialHook : public QObject
{
    Q_OBJECT

public:
    static SerialHook* instance();

    bool installHooks();
    bool uninstallHooks();
    bool isHooksInstalled() const;

    void setPortNameOverride(HANDLE hFile, const QString& portName);
    QString getPortNameOverride(HANDLE hFile) const;
    void removePortNameOverride(HANDLE hFile);

private:
    explicit SerialHook(QObject* parent = nullptr);
    ~SerialHook() override;

    bool installInlineHook(void* targetFunc, void* hookFunc, HookEntry& entry);
    bool uninstallInlineHook(HookEntry& entry);

    bool writeJumpInstruction(void* address, void* target);
    bool writeProtectedMemory(void* address, const void* data, size_t size);

    QString resolvePortName(LPCWSTR lpFileName);
    QString normalizePortName(LPCWSTR lpFileName);

private:
    static HANDLE WINAPI HookedCreateFileW(
        LPCWSTR lpFileName,
        DWORD dwDesiredAccess,
        DWORD dwShareMode,
        LPSECURITY_ATTRIBUTES lpSecurityAttributes,
        DWORD dwCreationDisposition,
        DWORD dwFlagsAndAttributes,
        HANDLE hTemplateFile
    );

    static BOOL WINAPI HookedReadFile(
        HANDLE hFile,
        LPVOID lpBuffer,
        DWORD nNumberOfBytesToRead,
        LPDWORD lpNumberOfBytesRead,
        LPOVERLAPPED lpOverlapped
    );

    static BOOL WINAPI HookedWriteFile(
        HANDLE hFile,
        LPCVOID lpBuffer,
        DWORD nNumberOfBytesToWrite,
        LPDWORD lpNumberOfBytesWritten,
        LPOVERLAPPED lpOverlapped
    );

    static BOOL WINAPI HookedGetCommState(
        HANDLE hFile,
        LPDCB lpDCB
    );

    static BOOL WINAPI HookedSetCommState(
        HANDLE hFile,
        LPDCB lpDCB
    );

    static BOOL WINAPI HookedGetCommTimeouts(
        HANDLE hFile,
        LPCOMMTIMEOUTS lpCommTimeouts
    );

    static BOOL WINAPI HookedSetCommTimeouts(
        HANDLE hFile,
        LPCOMMTIMEOUTS lpCommTimeouts
    );

    static BOOL WINAPI HookedCloseHandle(
        HANDLE hObject
    );

    static BOOL WINAPI HookedPurgeComm(
        HANDLE hFile,
        DWORD dwFlags
    );

    static BOOL WINAPI HookedEscapeCommFunction(
        HANDLE hFile,
        DWORD dwFunc
    );

    static BOOL WINAPI HookedGetCommModemStatus(
        HANDLE hFile,
        LPDWORD lpModemStat
    );

    static BOOL WINAPI HookedSetCommMask(
        HANDLE hFile,
        DWORD dwEvtMask
    );

    static BOOL WINAPI HookedWaitCommEvent(
        HANDLE hFile,
        LPDWORD lpEvtMask,
        LPOVERLAPPED lpOverlapped
    );

private:
    bool m_hooksInstalled = false;
    QMap<QString, HookEntry> m_hooks;
    QMap<HANDLE, QString> m_handleToPortMap;
    mutable QMutex m_hookMutex;

    static SerialHook* s_instance;

    decltype(&CreateFileW) m_OriginalCreateFileW = nullptr;
    decltype(&ReadFile) m_OriginalReadFile = nullptr;
    decltype(&WriteFile) m_OriginalWriteFile = nullptr;
    decltype(&GetCommState) m_OriginalGetCommState = nullptr;
    decltype(&SetCommState) m_OriginalSetCommState = nullptr;
    decltype(&GetCommTimeouts) m_OriginalGetCommTimeouts = nullptr;
    decltype(&SetCommTimeouts) m_OriginalSetCommTimeouts = nullptr;
    decltype(&CloseHandle) m_OriginalCloseHandle = nullptr;
    decltype(&PurgeComm) m_OriginalPurgeComm = nullptr;
    decltype(&EscapeCommFunction) m_OriginalEscapeCommFunction = nullptr;
    decltype(&GetCommModemStatus) m_OriginalGetCommModemStatus = nullptr;
    decltype(&SetCommMask) m_OriginalSetCommMask = nullptr;
    decltype(&WaitCommEvent) m_OriginalWaitCommEvent = nullptr;
};

#endif // SERIALHOOK_H
