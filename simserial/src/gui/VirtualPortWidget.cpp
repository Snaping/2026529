#include "VirtualPortWidget.h"
#include "VirtualPortManager.h"
#include "DataRouter.h"
#include "Logger.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGridLayout>
#include <QGroupBox>
#include <QLabel>
#include <QHeaderView>
#include <QMessageBox>
#include <QTableWidgetItem>
#include <QComboBox>
#include <QPushButton>
#include <QTableWidget>
#include <QLineEdit>

VirtualPortWidget::VirtualPortWidget(QWidget* parent)
    : QWidget(parent)
{
    createUi();
    setupConnections();
    updateTable();
}

void VirtualPortWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* backendGroup = new QGroupBox("Backend Configuration", this);
    QHBoxLayout* backendLayout = new QHBoxLayout(backendGroup);
    backendLayout->addWidget(new QLabel("Backend:"));
    m_backendCombo = new QComboBox(this);
    m_backendCombo->addItem("Internal Loopback", (int)VirtualPortManager::BackendType::InternalLoopback);
    m_backendCombo->addItem("com0com Driver", (int)VirtualPortManager::BackendType::Com0Com);
    m_backendCombo->addItem("Auto Detect", (int)VirtualPortManager::BackendType::AutoDetect);
    backendLayout->addWidget(m_backendCombo);
    m_autoStartCheck = new QCheckBox("Auto-start data router", this);
    m_autoStartCheck->setChecked(true);
    backendLayout->addWidget(m_autoStartCheck);
    backendLayout->addStretch();
    mainLayout->addWidget(backendGroup);

    QGroupBox* createGroup = new QGroupBox("Create Virtual Port Pair", this);
    QGridLayout* createLayout = new QGridLayout(createGroup);
    createLayout->addWidget(new QLabel("Port A:"), 0, 0);
    m_portAEdit = new QLineEdit("COM10", this);
    createLayout->addWidget(m_portAEdit, 0, 1);
    createLayout->addWidget(new QLabel("Port B:"), 0, 2);
    m_portBEdit = new QLineEdit("COM11", this);
    createLayout->addWidget(m_portBEdit, 0, 3);
    m_suggestBtn = new QPushButton("Suggest", this);
    createLayout->addWidget(m_suggestBtn, 0, 4);
    m_createBtn = new QPushButton("Create Pair", this);
    createLayout->addWidget(m_createBtn, 1, 0);
    m_removeBtn = new QPushButton("Remove Selected", this);
    createLayout->addWidget(m_removeBtn, 1, 1);
    m_removeAllBtn = new QPushButton("Remove All", this);
    createLayout->addWidget(m_removeAllBtn, 1, 2);
    m_refreshBtn = new QPushButton("Refresh", this);
    createLayout->addWidget(m_refreshBtn, 1, 3);
    mainLayout->addWidget(createGroup);

    m_pairTable = new QTableWidget(this);
    m_pairTable->setColumnCount(4);
    m_pairTable->setHorizontalHeaderLabels({"ID", "Port A", "Port B", "Status"});
    m_pairTable->horizontalHeader()->setStretchLastSection(true);
    m_pairTable->setSelectionBehavior(QAbstractItemView::SelectRows);
    m_pairTable->setSelectionMode(QAbstractItemView::SingleSelection);
    m_pairTable->setEditTriggers(QAbstractItemView::NoEditTriggers);
    mainLayout->addWidget(m_pairTable, 1);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);
}

void VirtualPortWidget::setupConnections()
{
    connect(m_backendCombo, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &VirtualPortWidget::onBackendChanged);
    connect(m_suggestBtn, &QPushButton::clicked, this, &VirtualPortWidget::onSuggestPorts);
    connect(m_createBtn, &QPushButton::clicked, this, &VirtualPortWidget::onCreatePair);
    connect(m_removeBtn, &QPushButton::clicked, this, &VirtualPortWidget::onRemovePair);
    connect(m_removeAllBtn, &QPushButton::clicked, this, &VirtualPortWidget::onRemoveAll);
    connect(m_refreshBtn, &QPushButton::clicked, this, &VirtualPortWidget::updateTable);
    connect(VirtualPortManager::instance(), &VirtualPortManager::pairCreated,
            this, &VirtualPortWidget::updateTable);
    connect(VirtualPortManager::instance(), &VirtualPortManager::pairRemoved,
            this, &VirtualPortWidget::updateTable);
}

void VirtualPortWidget::refreshPorts()
{
    updateTable();
}

void VirtualPortWidget::onCreatePair()
{
    QString portA = m_portAEdit->text().trimmed().toUpper();
    QString portB = m_portBEdit->text().trimmed().toUpper();

    if (portA.isEmpty() || portB.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please enter both port names");
        return;
    }

    if (portA == portB) {
        QMessageBox::warning(this, "Error", "Port A and Port B cannot be the same");
        return;
    }

    if (!VirtualPortManager::instance()->createPair(portA, portB)) {
        QMessageBox::critical(this, "Error",
            QString("Failed to create pair: %1").arg(VirtualPortManager::instance()->lastError()));
        m_statusLabel->setText("Failed to create pair");
        return;
    }

    if (m_autoStartCheck->isChecked()) {
        DataRouter::instance()->start();
    }

    m_statusLabel->setText(QString("Created: %1 <-> %2").arg(portA, portB));
    updateTable();
}

void VirtualPortWidget::onRemovePair()
{
    int row = m_pairTable->currentRow();
    if (row < 0) {
        QMessageBox::information(this, "Info", "Please select a pair to remove");
        return;
    }

    QString portA = m_pairTable->item(row, 1)->text();
    QString portB = m_pairTable->item(row, 2)->text();

    if (!VirtualPortManager::instance()->removePair(portA, portB)) {
        QMessageBox::critical(this, "Error",
            QString("Failed to remove pair: %1").arg(VirtualPortManager::instance()->lastError()));
        return;
    }

    m_statusLabel->setText(QString("Removed: %1 <-> %2").arg(portA, portB));
    updateTable();
}

void VirtualPortWidget::onRemoveAll()
{
    if (QMessageBox::question(this, "Confirm", "Remove all virtual port pairs?")
        != QMessageBox::Yes) {
        return;
    }

    VirtualPortManager::instance()->removeAllPairs();
    m_statusLabel->setText("All pairs removed");
    updateTable();
}

void VirtualPortWidget::onSuggestPorts()
{
    QString portA = VirtualPortManager::instance()->suggestPortName();
    QString portB;
    int num = portA.midRef(3).toInt() + 1;
    portB = QString("COM%1").arg(num);

    m_portAEdit->setText(portA);
    m_portBEdit->setText(portB);
    m_statusLabel->setText(QString("Suggested: %1, %2").arg(portA, portB));
}

void VirtualPortWidget::onBackendChanged(int index)
{
    VirtualPortManager::BackendType type =
        (VirtualPortManager::BackendType)m_backendCombo->itemData(index).toInt();
    VirtualPortManager::instance()->setBackend(type);

    QString backendName;
    switch (type) {
    case VirtualPortManager::BackendType::Com0Com: backendName = "com0com"; break;
    case VirtualPortManager::BackendType::InternalLoopback: backendName = "Internal Loopback"; break;
    case VirtualPortManager::BackendType::AutoDetect: backendName = "Auto Detect"; break;
    }

    if (type == VirtualPortManager::BackendType::Com0Com &&
        !VirtualPortManager::instance()->checkCom0ComInstalled()) {
        QMessageBox::warning(this, "Warning",
            "com0com driver not detected. Please install it first.");
    }

    m_statusLabel->setText(QString("Backend changed to: %1").arg(backendName));
    updateTable();
}

void VirtualPortWidget::updateTable()
{
    QList<VirtualPortPair> pairs = VirtualPortManager::instance()->listPairs();
    m_pairTable->setRowCount(pairs.size());

    for (int i = 0; i < pairs.size(); ++i) {
        const VirtualPortPair& pair = pairs[i];
        m_pairTable->setItem(i, 0, new QTableWidgetItem(QString::number(pair.pairId)));
        m_pairTable->setItem(i, 1, new QTableWidgetItem(pair.portA));
        m_pairTable->setItem(i, 2, new QTableWidgetItem(pair.portB));
        QTableWidgetItem* statusItem = new QTableWidgetItem(pair.isActive ? "Active" : "Inactive");
        statusItem->setForeground(pair.isActive ? QColor(Qt::darkGreen) : QColor(Qt::red));
        m_pairTable->setItem(i, 3, statusItem);
    }

    m_pairTable->resizeColumnsToContents();
}
