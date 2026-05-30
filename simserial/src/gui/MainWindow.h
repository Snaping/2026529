#ifndef MAINWINDOW_H
#define MAINWINDOW_H

#include <QMainWindow>
#include <QTabWidget>
#include <QStatusBar>
#include <QLabel>
#include <QTimer>

class TerminalWidget;
class VirtualPortWidget;
class HookControlWidget;
class PortMonitorWidget;
class DataVisualizerWidget;
class PluginManagerWidget;

class MainWindow : public QMainWindow
{
    Q_OBJECT

public:
    explicit MainWindow(QWidget* parent = nullptr);
    ~MainWindow() override;

protected:
    void closeEvent(QCloseEvent* event) override;

private slots:
    void onPortsChanged();
    void updateStatusBar();
    void showAbout();

private:
    void createUi();
    void createMenus();
    void createToolBar();
    void setupConnections();
    void loadSettings();
    void saveSettings();

private:
    QTabWidget* m_tabWidget = nullptr;
    TerminalWidget* m_terminalWidget = nullptr;
    VirtualPortWidget* m_virtualPortWidget = nullptr;
    HookControlWidget* m_hookControlWidget = nullptr;
    PortMonitorWidget* m_portMonitorWidget = nullptr;
    DataVisualizerWidget* m_dataVisualizerWidget = nullptr;
    PluginManagerWidget* m_pluginManagerWidget = nullptr;

    QLabel* m_statusPortCount = nullptr;
    QLabel* m_statusHookCount = nullptr;
    QLabel* m_statusConnection = nullptr;
    QTimer* m_statusTimer = nullptr;
};

#endif // MAINWINDOW_H
