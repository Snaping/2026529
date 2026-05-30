#include "PluginManager.h"
#include <QCoreApplication>
#include <QDebug>

PluginManager* PluginManager::instance()
{
    static PluginManager instance;
    return &instance;
}

PluginManager::PluginManager(QObject* parent)
    : QObject(parent)
{
}

PluginManager::~PluginManager()
{
    unloadPlugins();
}

bool PluginManager::loadPlugins(const QString& pluginDir)
{
    QDir dir(pluginDir);
    if (!dir.exists()) {
        qWarning() << "Plugin directory does not exist:" << pluginDir;
        return false;
    }

    QStringList filters;
    filters << "*.dll" << "*.so";
    dir.setNameFilters(filters);

    QFileInfoList fileList = dir.entryInfoList(QDir::Files);
    for (const QFileInfo& fileInfo : fileList) {
        loadPlugin(fileInfo.absoluteFilePath());
    }

    return true;
}

void PluginManager::unloadPlugins()
{
    for (IPlugin* plugin : m_plugins) {
        emit pluginUnloaded(plugin);
        plugin->shutdown();
    }
    m_plugins.clear();

    for (QPluginLoader* loader : m_loaders) {
        loader->unload();
        delete loader;
    }
    m_loaders.clear();
    m_pluginPaths.clear();
}

bool PluginManager::loadPlugin(const QString& filePath)
{
    QPluginLoader* loader = new QPluginLoader(filePath);
    QObject* pluginInstance = loader->instance();

    if (!pluginInstance) {
        qWarning() << "Failed to load plugin:" << filePath << loader->errorString();
        delete loader;
        return false;
    }

    IPlugin* plugin = dynamic_cast<IPlugin*>(pluginInstance);
    if (!plugin) {
        qWarning() << "Plugin does not implement IPlugin interface:" << filePath;
        loader->unload();
        delete loader;
        return false;
    }

    QJsonObject metaData = loader->metaData().value("MetaData").toObject();
    if (!plugin->initialize(metaData)) {
        qWarning() << "Failed to initialize plugin:" << plugin->name();
        loader->unload();
        delete loader;
        return false;
    }

    m_loaders.append(loader);
    m_plugins.append(plugin);
    m_pluginPaths[plugin->name()] = filePath;
    emit pluginLoaded(plugin);

    qInfo() << "Loaded plugin:" << plugin->name() << "v" << plugin->version();
    return true;
}

QList<IPlugin*> PluginManager::allPlugins() const
{
    return m_plugins;
}

QList<ISerialDataFilter*> PluginManager::dataFilters() const
{
    QList<ISerialDataFilter*> filters;
    for (IPlugin* plugin : m_plugins) {
        ISerialDataFilter* filter = dynamic_cast<ISerialDataFilter*>(plugin);
        if (filter) {
            filters.append(filter);
        }
    }
    return filters;
}

QList<IProtocolParser*> PluginManager::protocolParsers() const
{
    QList<IProtocolParser*> parsers;
    for (IPlugin* plugin : m_plugins) {
        IProtocolParser* parser = dynamic_cast<IProtocolParser*>(plugin);
        if (parser) {
            parsers.append(parser);
        }
    }
    return parsers;
}

IPlugin* PluginManager::pluginByName(const QString& name) const
{
    for (IPlugin* plugin : m_plugins) {
        if (plugin->name() == name) {
            return plugin;
        }
    }
    return nullptr;
}

IPlugin* PluginManager::plugin(const QString& name) const
{
    return pluginByName(name);
}

QStringList PluginManager::loadedPlugins() const
{
    QStringList names;
    for (IPlugin* plugin : m_plugins) {
        names.append(plugin->name());
    }
    return names;
}

QString PluginManager::pluginPath(const QString& name) const
{
    return m_pluginPaths.value(name, QString());
}

bool PluginManager::unloadPlugin(const QString& name)
{
    for (int i = 0; i < m_plugins.size(); ++i) {
        if (m_plugins[i]->name() == name) {
            m_plugins[i]->shutdown();
            m_plugins.removeAt(i);
            if (i < m_loaders.size()) {
                m_loaders[i]->unload();
                delete m_loaders[i];
                m_loaders.removeAt(i);
            }
            m_pluginPaths.remove(name);
            return true;
        }
    }
    return false;
}

int PluginManager::loadAllPlugins(const QString& pluginDir)
{
    int count = 0;
    QDir dir(pluginDir);
    if (!dir.exists()) return 0;

    QStringList filters;
    filters << "*.dll" << "*.so";
    dir.setNameFilters(filters);

    QFileInfoList fileList = dir.entryInfoList(QDir::Files);
    for (const QFileInfo& fileInfo : fileList) {
        if (loadPlugin(fileInfo.absoluteFilePath())) {
            count++;
        }
    }
    return count;
}

QString PluginManager::lastError() const
{
    return m_lastError;
}

bool PluginManager::enablePlugin(const QString& name)
{
    IPlugin* plugin = pluginByName(name);
    if (!plugin) return false;

    ISerialDataFilter* filter = dynamic_cast<ISerialDataFilter*>(plugin);
    if (filter) {
        filter->setEnabled(true);
        return true;
    }
    return false;
}

bool PluginManager::disablePlugin(const QString& name)
{
    IPlugin* plugin = pluginByName(name);
    if (!plugin) return false;

    ISerialDataFilter* filter = dynamic_cast<ISerialDataFilter*>(plugin);
    if (filter) {
        filter->setEnabled(false);
        return true;
    }
    return false;
}

QList<QPluginLoader*> PluginManager::loaders() const
{
    return m_loaders;
}
