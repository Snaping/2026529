#ifndef HOOKCONFIG_H
#define HOOKCONFIG_H

#include <QObject>
#include <QString>
#include <QMap>
#include <QSettings>
#include <windows.h>

enum class HookMode {
    Redirect = 0,
    Monitor = 1,
    Modify = 2
};

class HookConfig : public QObject
{
    Q_OBJECT

public:
    static HookConfig* instance();

    void load();
    void save();

    QString targetPort() const;
    QString redirectPort() const;
    void setPortRedirect(const QString& target, const QString& redirect);

    HookMode hookMode() const;
    void setHookMode(HookMode mode);

    bool isLoggingEnabled() const;
    void setLoggingEnabled(bool enabled);

    QString ipcServerAddress() const;
    void setIpcServerAddress(const QString& address);

    quint16 ipcServerPort() const;
    void setIpcServerPort(quint16 port);

    bool isPortRedirected(const QString& portName) const;
    QString getRedirectPort(const QString& portName) const;

    DWORD currentProcessId() const;

private:
    explicit HookConfig(QObject* parent = nullptr);
    ~HookConfig() override;

private:
    QString m_targetPort;
    QString m_redirectPort;
    HookMode m_hookMode = HookMode::Redirect;
    bool m_loggingEnabled = true;
    QString m_ipcAddress = "127.0.0.1";
    quint16 m_ipcPort = 55555;
    QMap<QString, QString> m_portRedirects;
    DWORD m_processId = 0;
};

#endif // HOOKCONFIG_H
