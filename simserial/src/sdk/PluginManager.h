#ifndef PLUGINMANAGER_H
#define PLUGINMANAGER_H

#include <QObject>
#include <QList>
#include <QDir>
#include <QPluginLoader>
#include <QJsonObject>
#include <QMap>
#include "IPlugin.h"
#include "IDataFilter.h"
#include "IProtocolParser.h"

class PluginManager : public QObject
{
    Q_OBJECT

public:
    static PluginManager* instance();

    bool loadPlugins(const QString& pluginDir);
    void unloadPlugins();
    bool loadPlugin(const QString& filePath);
    bool unloadPlugin(const QString& name);
    int loadAllPlugins(const QString& pluginDir);

    QList<IPlugin*> allPlugins() const;
    QList<ISerialDataFilter*> dataFilters() const;
    QList<IProtocolParser*> protocolParsers() const;

    IPlugin* pluginByName(const QString& name) const;
    IPlugin* plugin(const QString& name) const;
    QStringList loadedPlugins() const;
    QString pluginPath(const QString& name) const;
    QString lastError() const;

    bool enablePlugin(const QString& name);
    bool disablePlugin(const QString& name);

    QList<QPluginLoader*> loaders() const;

signals:
    void pluginLoaded(IPlugin* plugin);
    void pluginUnloaded(IPlugin* plugin);

private:
    explicit PluginManager(QObject* parent = nullptr);
    ~PluginManager() override;

private:
    QList<QPluginLoader*> m_loaders;
    QList<IPlugin*> m_plugins;
    QMap<QString, QString> m_pluginPaths;
    QString m_lastError;
};

#endif // PLUGINMANAGER_H
