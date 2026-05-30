#include "HookConfig.h"
#include <windows.h>
#include <QCoreApplication>
#include <QDir>

HookConfig* HookConfig::instance()
{
    static HookConfig instance;
    return &instance;
}

HookConfig::HookConfig(QObject* parent)
    : QObject(parent)
{
    m_processId = GetCurrentProcessId();
}

HookConfig::~HookConfig()
{
}

void HookConfig::load()
{
    QSettings settings("SimSerial", "Hook");
    m_targetPort = settings.value("targetPort", "COM1").toString();
    m_redirectPort = settings.value("redirectPort", "COM2").toString();
    m_hookMode = (HookMode)settings.value("hookMode", (int)HookMode::Redirect).toInt();
    m_loggingEnabled = settings.value("loggingEnabled", true).toBool();
    m_ipcAddress = settings.value("ipcAddress", "127.0.0.1").toString();
    m_ipcPort = settings.value("ipcPort", 55555).toUInt();

    m_portRedirects.clear();
    int size = settings.beginReadArray("portRedirects");
    for (int i = 0; i < size; ++i) {
        settings.setArrayIndex(i);
        QString from = settings.value("from").toString();
        QString to = settings.value("to").toString();
        m_portRedirects[from.toUpper()] = to;
    }
    settings.endArray();

    if (!m_targetPort.isEmpty() && !m_redirectPort.isEmpty()) {
        m_portRedirects[m_targetPort.toUpper()] = m_redirectPort;
    }
}

void HookConfig::save()
{
    QSettings settings("SimSerial", "Hook");
    settings.setValue("targetPort", m_targetPort);
    settings.setValue("redirectPort", m_redirectPort);
    settings.setValue("hookMode", (int)m_hookMode);
    settings.setValue("loggingEnabled", m_loggingEnabled);
    settings.setValue("ipcAddress", m_ipcAddress);
    settings.setValue("ipcPort", m_ipcPort);

    settings.beginWriteArray("portRedirects");
    int i = 0;
    for (auto it = m_portRedirects.begin(); it != m_portRedirects.end(); ++it, ++i) {
        settings.setArrayIndex(i);
        settings.setValue("from", it.key());
        settings.setValue("to", it.value());
    }
    settings.endArray();
}

QString HookConfig::targetPort() const
{
    return m_targetPort;
}

QString HookConfig::redirectPort() const
{
    return m_redirectPort;
}

void HookConfig::setPortRedirect(const QString& target, const QString& redirect)
{
    m_targetPort = target;
    m_redirectPort = redirect;
    m_portRedirects[target.toUpper()] = redirect;
    save();
}

HookMode HookConfig::hookMode() const
{
    return m_hookMode;
}

void HookConfig::setHookMode(HookMode mode)
{
    m_hookMode = mode;
    save();
}

bool HookConfig::isLoggingEnabled() const
{
    return m_loggingEnabled;
}

void HookConfig::setLoggingEnabled(bool enabled)
{
    m_loggingEnabled = enabled;
    save();
}

QString HookConfig::ipcServerAddress() const
{
    return m_ipcAddress;
}

void HookConfig::setIpcServerAddress(const QString& address)
{
    m_ipcAddress = address;
    save();
}

quint16 HookConfig::ipcServerPort() const
{
    return m_ipcPort;
}

void HookConfig::setIpcServerPort(quint16 port)
{
    m_ipcPort = port;
    save();
}

bool HookConfig::isPortRedirected(const QString& portName) const
{
    return m_portRedirects.contains(portName.toUpper());
}

QString HookConfig::getRedirectPort(const QString& portName) const
{
    return m_portRedirects.value(portName.toUpper(), QString());
}

DWORD HookConfig::currentProcessId() const
{
    return m_processId;
}
