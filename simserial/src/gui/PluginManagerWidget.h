#ifndef PLUGINMANAGERWIDGET_H
#define PLUGINMANAGERWIDGET_H

#include <QWidget>

class QTableWidget;
class QPushButton;
class QLineEdit;
class QLabel;
class QTextEdit;
class QCheckBox;

class PluginManagerWidget : public QWidget
{
    Q_OBJECT

public:
    explicit PluginManagerWidget(QWidget* parent = nullptr);
    ~PluginManagerWidget() override = default;

public slots:
    void refreshPlugins();

private slots:
    void onLoadPlugin();
    void onUnloadPlugin();
    void onLoadDefault();
    void onConfigurePlugin();
    void updatePluginList();

private:
    void createUi();
    void setupConnections();

private:
    QTableWidget* m_pluginTable = nullptr;
    QPushButton* m_loadBtn = nullptr;
    QPushButton* m_unloadBtn = nullptr;
    QPushButton* m_defaultBtn = nullptr;
    QPushButton* m_configureBtn = nullptr;
    QPushButton* m_refreshBtn = nullptr;
    QLineEdit* m_pluginPathEdit = nullptr;
    QTextEdit* m_pluginInfo = nullptr;
    QLabel* m_statusLabel = nullptr;
    QCheckBox* m_autoLoadCheck = nullptr;
};

#endif // PLUGINMANAGERWIDGET_H
