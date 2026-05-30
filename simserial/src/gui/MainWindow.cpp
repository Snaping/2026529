#include "MainWindow.h"
#include "TerminalWidget.h"
#include "VirtualPortWidget.h"
#include "HookControlWidget.h"
#include "PortMonitorWidget.h"
#include "DataVisualizerWidget.h"
#include "PluginManagerWidget.h"
#include "SerialPortEnumerator.h"
#include "IPCServer.h"
#include "SerialHookEngine.h"
#include "DataRouter.h"
#include <QMenuBar>
#include <QToolBar>
#include <QMessageBox>
#include <QCloseEvent>
#include <QSettings>

MainWindow::MainWindow(QWidget* parent)
    : QMainWindow(parent)
{
    createUi();
    createMenus();
    createToolBar();
    setupConnections();
    loadSettings();

    setWindowTitle("SimSerial - Serial Port Simulation Tool");
    resize(1200, 800);

    updateStatusBar();
}

MainWindow::~MainWindow()
{
    saveSettings();
}

void MainWindow::closeEvent(QCloseEvent* event)
{
    saveSettings();
    event->accept();
}

void MainWindow::createUi()
{
    m_tabWidget = new QTabWidget(this);

    m_terminalWidget = new TerminalWidget(this);
    m_virtualPortWidget = new VirtualPortWidget(this);
    m_hookControlWidget = new HookControlWidget(this);
    m_portMonitorWidget = new PortMonitorWidget(this);
    m_dataVisualizerWidget = new DataVisualizerWidget(this);
    m_pluginManagerWidget = new PluginManagerWidget(this);

    m_tabWidget->addTab(m_terminalWidget, "Terminal");
    m_tabWidget->addTab(m_virtualPortWidget, "Virtual Ports");
    m_tabWidget->addTab(m_hookControlWidget, "Hook Control");
    m_tabWidget->addTab(m_portMonitorWidget, "Port Monitor");
    m_tabWidget->addTab(m_dataVisualizerWidget, "Data Visualizer");
    m_tabWidget->addTab(m_pluginManagerWidget, "Plugins");

    setCentralWidget(m_tabWidget);

    m_statusPortCount = new QLabel("Ports: 0", this);
    m_statusHookCount = new QLabel("Hooked: 0", this);
    m_statusConnection = new QLabel("IPC: Disconnected", this);

    statusBar()->addWidget(m_statusPortCount);
    statusBar()->addPermanentWidget(m_statusHookCount);
    statusBar()->addPermanentWidget(m_statusConnection);

    m_statusTimer = new QTimer(this);
    m_statusTimer->setInterval(1000);
    connect(m_statusTimer, &QTimer::timeout, this, &MainWindow::updateStatusBar);
    m_statusTimer->start();
}

void MainWindow::createMenus()
{
    QMenu* fileMenu = menuBar()->addMenu("&File");
    fileMenu->addAction("Exit", this, &QWidget::close, QKeySequence::Quit);

    QMenu* toolsMenu = menuBar()->addMenu("&Tools");
    toolsMenu->addAction("Refresh Ports", m_portMonitorWidget, &PortMonitorWidget::refreshPorts, QKeySequence("F5"));
    toolsMenu->addSeparator();
    toolsMenu->addAction("Clear Log", m_dataVisualizerWidget, &DataVisualizerWidget::clearLog);

    QMenu* helpMenu = menuBar()->addMenu("&Help");
    helpMenu->addAction("About", this, &MainWindow::showAbout);
    helpMenu->addAction("About Qt", qApp, &QApplication::aboutQt);
}

void MainWindow::createToolBar()
{
    QToolBar* toolBar = addToolBar("Main Toolbar");
    toolBar->setMovable(false);

    toolBar->addAction("Refresh Ports", m_portMonitorWidget, &PortMonitorWidget::refreshPorts);
    toolBar->addSeparator();
    toolBar->addAction("Start Router", []() {
        DataRouter::instance()->start();
    });
    toolBar->addAction("Stop Router", []() {
        DataRouter::instance()->stop();
    });
    toolBar->addSeparator();
    toolBar->addAction("Clear Log", m_dataVisualizerWidget, &DataVisualizerWidget::clearLog);
}

void MainWindow::setupConnections()
{
    connect(SerialPortEnumerator::instance(), &SerialPortEnumerator::portsChanged,
            this, &MainWindow::onPortsChanged);
    connect(IPCServer::instance(), &IPCServer::clientConnected,
            this, &MainWindow::updateStatusBar);
    connect(IPCServer::instance(), &IPCServer::clientDisconnected,
            this, &MainWindow::updateStatusBar);
}

void MainWindow::onPortsChanged()
{
    updateStatusBar();
}

void MainWindow::updateStatusBar()
{
    int portCount = SerialPortEnumerator::instance()->listAllPorts().size();
    int virtualCount = SerialPortEnumerator::instance()->listVirtualPorts().size();
    int physicalCount = portCount - virtualCount;
    m_statusPortCount->setText(QString("Ports: %1 (Phy: %2, Vir: %3)")
        .arg(portCount).arg(physicalCount).arg(virtualCount));

    int hookedCount = SerialHookEngine::instance()->hookedProcesses().size();
    m_statusHookCount->setText(QString("Hooked: %1").arg(hookedCount));

    int ipcClients = IPCServer::instance()->clients().size();
    m_statusConnection->setText(QString("IPC: %1 client(s)").arg(ipcClients));
}

void MainWindow::showAbout()
{
    QMessageBox::about(this, "About SimSerial",
        "<h2>SimSerial v1.0.0</h2>"
        "<p>A serial port simulation and monitoring tool for Windows.</p>"
        "<p><b>Features:</b></p>"
        "<ul>"
        "<li>Virtual serial port pair creation</li>"
        "<li>Real serial port monitoring</li>"
        "<li>API Hook for port redirection</li>"
        "<li>Data logging and visualization</li>"
        "<li>Plugin support for data filtering</li>"
        "<li>Built-in serial terminal</li>"
        "</ul>"
        "<p>Built with Qt6 and C++17</p>");
}

void MainWindow::loadSettings()
{
    QSettings settings("SimSerial", "SimSerial");
    restoreGeometry(settings.value("geometry").toByteArray());
    restoreState(settings.value("windowState").toByteArray());
    m_tabWidget->setCurrentIndex(settings.value("currentTab", 0).toInt());
}

void MainWindow::saveSettings()
{
    QSettings settings("SimSerial", "SimSerial");
    settings.setValue("geometry", saveGeometry());
    settings.setValue("windowState", saveState());
    settings.setValue("currentTab", m_tabWidget->currentIndex());
}
