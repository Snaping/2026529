#ifndef SERIALHOOKENGINE_H
#define SERIALHOOKENGINE_H

#include <QObject>
#include <QList>
#include <QString>
#include <QMap>
#include <windows.h>

struct HookedProcess {
    DWORD processId;
    QString processName;
    QString targetPort;
    QString redirectPort;
    bool isActive;
};

struct ApiHookInfo {
    QString functionName;
    QString moduleName;
    void* originalFunction;
    void* hookFunction;
    bool isInstalled;
};

class SerialHookEngine : public QObject
{
    Q_OBJECT

public:
    enum class HookMode {
        Redirect,
        Monitor,
        Modify
    };

    static SerialHookEngine* instance();

    bool installGlobalHook(const QString& targetPort, const QString& redirectPort);
    bool uninstallGlobalHook();
    bool isGlobalHookInstalled() const;

    bool hookProcess(DWORD processId, const QString& targetPort, const QString& redirectPort);
    bool unhookProcess(DWORD processId);
    bool isProcessHooked(DWORD processId) const;

    QList<HookedProcess> hookedProcesses() const;

    bool injectDll(DWORD processId, const QString& dllPath);
    bool ejectDll(DWORD processId, const QString& dllPath);

    bool startHookServer();
    void stopHookServer();
    bool isHookServerRunning() const;

    void setHookMode(HookMode mode);
    HookMode hookMode() const;

    QString hookDllPath() const;

signals:
    void processHooked(const HookedProcess& process);
    void processUnhooked(const HookedProcess& process);
    void hookDataReceived(const QByteArray& data, const QString& portName, bool isTx, DWORD processId);
    void hookError(const QString& message);

private:
    explicit SerialHookEngine(QObject* parent = nullptr);
    ~SerialHookEngine() override;

    bool installApiHooks();
    bool uninstallApiHooks();

    bool isAdmin() const;
    bool enableDebugPrivilege();

private:
    HookMode m_hookMode = HookMode::Redirect;
    bool m_globalHookInstalled = false;
    bool m_hookServerRunning = false;
    QMap<DWORD, HookedProcess> m_hookedProcesses;
    QList<ApiHookInfo> m_apiHooks;
    QString m_targetPort;
    QString m_redirectPort;

    static SerialHookEngine* s_instance;
};

#endif // SERIALHOOKENGINE_H
