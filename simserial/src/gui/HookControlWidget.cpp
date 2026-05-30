#include "HookControlWidget.h"
#include "SerialHookEngine.h"
#include "SerialPortEnumerator.h"
#include "IPCServer.h"
#include "Logger.h"
#include <windows.h>
#include <tlhelp32.h>
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGridLayout>
#include <QGroupBox>
#include <QLabel>
#include <QHeaderView>
#include <QMessageBox>
#include <QTableWidgetItem>

HookControlWidget::HookControlWidget(QWidget* parent)
    : QWidget(parent)
{
    createUi();
    setupConnections();
    refreshProcesses();
}

void HookControlWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* configGroup = new QGroupBox("Hook Configuration", this);
    QGridLayout* configLayout = new QGridLayout(configGroup);

    configLayout->addWidget(new QLabel("Target Port:"), 0, 0);
    m_targetPortCombo = new QComboBox(this);
    configLayout->addWidget(m_targetPortCombo, 0, 1);

    configLayout->addWidget(new QLabel("Redirect Port:"), 0, 2);
    m_redirectPortCombo = new QComboBox(this);
    configLayout->addWidget(m_redirectPortCombo, 0, 3);

    configLayout->addWidget(new QLabel("Mode:"), 1, 0);
    m_modeCombo = new QComboBox(this);
    m_modeCombo->addItem("Redirect", (int)SerialHookEngine::HookMode::Redirect);
    m_modeCombo->addItem("Monitor", (int)SerialHookEngine::HookMode::Monitor);
    m_modeCombo->addItem("Modify", (int)SerialHookEngine::HookMode::Modify);
    configLayout->addWidget(m_modeCombo, 1, 1);

    m_loggingCheck = new QCheckBox("Enable Logging", this);
    m_loggingCheck->setChecked(true);
    configLayout->addWidget(m_loggingCheck, 1, 2);

    configLayout->addWidget(new QLabel("Process ID:"), 2, 0);
    m_processIdEdit = new QLineEdit(this);
    m_processIdEdit->setPlaceholderText("Enter PID");
    configLayout->addWidget(m_processIdEdit, 2, 1);

    m_installGlobalBtn = new QPushButton("Install Global Hook", this);
    m_uninstallGlobalBtn = new QPushButton("Uninstall Global Hook", this);
    m_hookProcessBtn = new QPushButton("Hook Process", this);
    m_unhookProcessBtn = new QPushButton("Unhook Process", this);
    m_refreshBtn = new QPushButton("Refresh", this);

    QHBoxLayout* btnLayout = new QHBoxLayout();
    btnLayout->addWidget(m_installGlobalBtn);
    btnLayout->addWidget(m_uninstallGlobalBtn);
    btnLayout->addWidget(m_hookProcessBtn);
    btnLayout->addWidget(m_unhookProcessBtn);
    btnLayout->addWidget(m_refreshBtn);
    configLayout->addLayout(btnLayout, 3, 0, 1, 4);

    mainLayout->addWidget(configGroup);

    m_processTable = new QTableWidget(this);
    m_processTable->setColumnCount(4);
    m_processTable->setHorizontalHeaderLabels({"PID", "Process Name", "Target -> Redirect", "Status"});
    m_processTable->horizontalHeader()->setStretchLastSection(true);
    m_processTable->setSelectionBehavior(QAbstractItemView::SelectRows);
    m_processTable->setEditTriggers(QAbstractItemView::NoEditTriggers);
    mainLayout->addWidget(m_processTable, 1);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);
}

void HookControlWidget::setupConnections()
{
    connect(m_installGlobalBtn, &QPushButton::clicked, this, &HookControlWidget::onInstallGlobal);
    connect(m_uninstallGlobalBtn, &QPushButton::clicked, this, &HookControlWidget::onUninstallGlobal);
    connect(m_hookProcessBtn, &QPushButton::clicked, this, &HookControlWidget::onHookProcess);
    connect(m_unhookProcessBtn, &QPushButton::clicked, this, &HookControlWidget::onUnhookProcess);
    connect(m_refreshBtn, &QPushButton::clicked, this, &HookControlWidget::onRefresh);
    connect(SerialHookEngine::instance(), &SerialHookEngine::processHooked,
            this, &HookControlWidget::updateHookedProcesses);
    connect(SerialHookEngine::instance(), &SerialHookEngine::processUnhooked,
            this, &HookControlWidget::updateHookedProcesses);
    connect(IPCServer::instance(), &IPCServer::clientConnected,
            this, &HookControlWidget::updateHookedProcesses);
    connect(IPCServer::instance(), &IPCServer::clientDisconnected,
            this, &HookControlWidget::updateHookedProcesses);
    connect(m_modeCombo, QOverload<int>::of(&QComboBox::currentIndexChanged), [this](int idx) {
        SerialHookEngine::HookMode mode = (SerialHookEngine::HookMode)m_modeCombo->itemData(idx).toInt();
        SerialHookEngine::instance()->setHookMode(mode);
    });
}

void HookControlWidget::refreshProcesses()
{
    QString currentTarget = m_targetPortCombo->currentText();
    QString currentRedirect = m_redirectPortCombo->currentText();

    m_targetPortCombo->clear();
    m_redirectPortCombo->clear();

    QList<PortInfo> ports = SerialPortEnumerator::instance()->listAllPorts();
    for (const PortInfo& info : ports) {
        m_targetPortCombo->addItem(info.portName);
        m_redirectPortCombo->addItem(info.portName);
    }

    if (!currentTarget.isEmpty()) {
        int idx = m_targetPortCombo->findText(currentTarget);
        if (idx >= 0) m_targetPortCombo->setCurrentIndex(idx);
    }
    if (!currentRedirect.isEmpty()) {
        int idx = m_redirectPortCombo->findText(currentRedirect);
        if (idx >= 0) m_redirectPortCombo->setCurrentIndex(idx);
    }

    updateHookedProcesses();
}

void HookControlWidget::onInstallGlobal()
{
    QString target = m_targetPortCombo->currentText();
    QString redirect = m_redirectPortCombo->currentText();

    if (target.isEmpty() || redirect.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please select both ports");
        return;
    }

    if (target == redirect) {
        QMessageBox::warning(this, "Error", "Target and redirect ports cannot be the same");
        return;
    }

    if (!IPCServer::instance()->isRunning()) {
        IPCServer::instance()->start(55555);
    }

    if (SerialHookEngine::instance()->installGlobalHook(target, redirect)) {
        m_statusLabel->setText(QString("Global hook installed: %1 -> %2").arg(target, redirect));
    } else {
        QMessageBox::critical(this, "Error",
            "Failed to install global hook. Make sure you have administrator privileges.");
    }
    updateHookedProcesses();
}

void HookControlWidget::onUninstallGlobal()
{
    SerialHookEngine::instance()->uninstallGlobalHook();
    m_statusLabel->setText("Global hook uninstalled");
    updateHookedProcesses();
}

void HookControlWidget::onHookProcess()
{
    QString pidStr = m_processIdEdit->text().trimmed();
    if (pidStr.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please enter a process ID");
        return;
    }

    bool ok;
    DWORD pid = pidStr.toULong(&ok);
    if (!ok) {
        QMessageBox::warning(this, "Error", "Invalid process ID");
        return;
    }

    QString target = m_targetPortCombo->currentText();
    QString redirect = m_redirectPortCombo->currentText();

    if (target.isEmpty() || redirect.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please select both ports");
        return;
    }

    if (!IPCServer::instance()->isRunning()) {
        IPCServer::instance()->start(55555);
    }

    if (SerialHookEngine::instance()->hookProcess(pid, target, redirect)) {
        m_statusLabel->setText(QString("Process %1 hooked").arg(pid));
        m_processIdEdit->clear();
    } else {
        QMessageBox::critical(this, "Error", QString("Failed to hook process %1").arg(pid));
    }
    updateHookedProcesses();
}

void HookControlWidget::onUnhookProcess()
{
    int row = m_processTable->currentRow();
    if (row < 0) {
        QMessageBox::information(this, "Info", "Please select a process to unhook");
        return;
    }

    DWORD pid = m_processTable->item(row, 0)->text().toULong();
    if (SerialHookEngine::instance()->unhookProcess(pid)) {
        m_statusLabel->setText(QString("Process %1 unhooked").arg(pid));
    } else {
        QMessageBox::critical(this, "Error", QString("Failed to unhook process %1").arg(pid));
    }
    updateHookedProcesses();
}

void HookControlWidget::onRefresh()
{
    refreshProcesses();
    m_statusLabel->setText("Process list refreshed");
}

void HookControlWidget::updateHookedProcesses()
{
    QList<HookedProcess> processes = SerialHookEngine::instance()->hookedProcesses();
    m_processTable->setRowCount(processes.size());

    for (int i = 0; i < processes.size(); ++i) {
        const HookedProcess& hp = processes[i];
        m_processTable->setItem(i, 0, new QTableWidgetItem(QString::number(hp.processId)));
        m_processTable->setItem(i, 1, new QTableWidgetItem(hp.processName));
        m_processTable->setItem(i, 2, new QTableWidgetItem(QString("%1 -> %2").arg(hp.targetPort, hp.redirectPort)));
        QTableWidgetItem* statusItem = new QTableWidgetItem(hp.isActive ? "Active" : "Inactive");
        statusItem->setForeground(hp.isActive ? QColor(Qt::darkGreen) : QColor(Qt::red));
        m_processTable->setItem(i, 3, statusItem);
    }

    m_processTable->resizeColumnsToContents();
}
