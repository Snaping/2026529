#ifndef HOOKCONTROLWIDGET_H
#define HOOKCONTROLWIDGET_H

#include <QWidget>

class QTableWidget;
class QPushButton;
class QComboBox;
class QLineEdit;
class QLabel;
class QGroupBox;
class QCheckBox;

class HookControlWidget : public QWidget
{
    Q_OBJECT

public:
    explicit HookControlWidget(QWidget* parent = nullptr);
    ~HookControlWidget() override = default;

public slots:
    void refreshProcesses();

private slots:
    void onInstallGlobal();
    void onUninstallGlobal();
    void onHookProcess();
    void onUnhookProcess();
    void onRefresh();
    void updateHookedProcesses();

private:
    void createUi();
    void setupConnections();

private:
    QComboBox* m_targetPortCombo = nullptr;
    QComboBox* m_redirectPortCombo = nullptr;
    QComboBox* m_modeCombo = nullptr;
    QLineEdit* m_processIdEdit = nullptr;
    QPushButton* m_installGlobalBtn = nullptr;
    QPushButton* m_uninstallGlobalBtn = nullptr;
    QPushButton* m_hookProcessBtn = nullptr;
    QPushButton* m_unhookProcessBtn = nullptr;
    QPushButton* m_refreshBtn = nullptr;
    QTableWidget* m_processTable = nullptr;
    QLabel* m_statusLabel = nullptr;
    QCheckBox* m_loggingCheck = nullptr;
};

#endif // HOOKCONTROLWIDGET_H
