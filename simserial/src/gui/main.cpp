#include <QApplication>
#include <QStyleFactory>
#include <QFont>
#include <QIcon>
#include "MainWindow.h"
#include "Logger.h"
#include "SerialPortEnumerator.h"
#include "PluginManager.h"
#include "IPCServer.h"
#include "DataRouter.h"
#include "VirtualPortManager.h"
#include <QDir>

int main(int argc, char* argv[])
{
    QApplication app(argc, argv);

    app.setApplicationName("SimSerial");
    app.setApplicationVersion("1.0.0");
    app.setOrganizationName("SimSerial");
    app.setStyle(QStyleFactory::create("Fusion"));

    QFont font("Segoe UI", 9);
    app.setFont(font);

    Logger::instance()->log(LogLevel::Info, "SimSerial starting...");

    SerialPortEnumerator::instance()->setAutoRefresh(true);

    IPCServer::instance()->start(55555);

    QDir appDir(QCoreApplication::applicationDirPath());
    QString pluginDir = appDir.absoluteFilePath("plugins");
    if (!QDir(pluginDir).exists()) {
        pluginDir = appDir.absoluteFilePath("../plugins");
    }
    PluginManager::instance()->loadPlugins(pluginDir);

    VirtualPortManager::instance()->setBackend(VirtualPortManager::BackendType::InternalLoopback);

    MainWindow w;
    w.show();

    int result = app.exec();

    PluginManager::instance()->unloadPlugins();
    IPCServer::instance()->stop();
    DataRouter::instance()->stop();
    SerialPortEnumerator::instance()->setAutoRefresh(false);

    Logger::instance()->log(LogLevel::Info, "SimSerial shutdown complete");

    return result;
}
