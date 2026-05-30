#ifndef IPLUGIN_H
#define IPLUGIN_H

#include <QtPlugin>
#include <QString>
#include <QVariant>
#include <QJsonObject>

class IPlugin
{
public:
    virtual ~IPlugin() = default;

    virtual QString name() const = 0;
    virtual QString version() const = 0;
    virtual QString description() const = 0;
    virtual QString author() const = 0;

    virtual bool initialize(const QJsonObject& config) = 0;
    virtual void shutdown() = 0;

    virtual QJsonObject getConfig() const = 0;
    virtual void setConfig(const QJsonObject& config) = 0;
};

#define IPlugin_IID "com.simserial.IPlugin/1.0"
Q_DECLARE_INTERFACE(IPlugin, IPlugin_IID)

#endif // IPLUGIN_H
