#include "PortMonitorWidget.h"
#include "SerialPortEnumerator.h"
#include "DataRouter.h"
#include "Logger.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGroupBox>
#include <QLabel>
#include <QHeaderView>
#include <QMessageBox>
#include <QTableWidgetItem>
#include <QFileDialog>
#include <QDateTime>

PortMonitorWidget::PortMonitorWidget(QWidget* parent)
    : QWidget(parent)
{
    createUi();
    setupConnections();
    refreshPorts();
}

void PortMonitorWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* ctrlGroup = new QGroupBox("Control", this);
    QHBoxLayout* ctrlLayout = new QHBoxLayout(ctrlGroup);

    ctrlLayout->addWidget(new QLabel("Port:"));
    m_portCombo = new QComboBox(this);
    ctrlLayout->addWidget(m_portCombo);
    ctrlLayout->addSpacing(10);

    m_startBtn = new QPushButton("Start Monitor", this);
    m_stopBtn = new QPushButton("Stop Monitor", this);
    m_clearBtn = new QPushButton("Clear", this);
    m_saveBtn = new QPushButton("Save Log", this);
    ctrlLayout->addWidget(m_startBtn);
    ctrlLayout->addWidget(m_stopBtn);
    ctrlLayout->addWidget(m_clearBtn);
    ctrlLayout->addWidget(m_saveBtn);
    ctrlLayout->addStretch();

    mainLayout->addWidget(ctrlGroup);

    QGroupBox* filterGroup = new QGroupBox("Display Options", this);
    QHBoxLayout* filterLayout = new QHBoxLayout(filterGroup);
    m_showTxCheck = new QCheckBox("Show TX", this);
    m_showTxCheck->setChecked(true);
    m_showRxCheck = new QCheckBox("Show RX", this);
    m_showRxCheck->setChecked(true);
    m_hexCheck = new QCheckBox("Hex Display", this);
    m_timestampCheck = new QCheckBox("Timestamp", this);
    m_timestampCheck->setChecked(true);
    filterLayout->addWidget(m_showTxCheck);
    filterLayout->addWidget(m_showRxCheck);
    filterLayout->addWidget(m_hexCheck);
    filterLayout->addWidget(m_timestampCheck);
    filterLayout->addWidget(new QLabel("Buffer:"));
    m_bufferSizeSpin = new QSpinBox(this);
    m_bufferSizeSpin->setRange(1000, 100000);
    m_bufferSizeSpin->setValue(10000);
    filterLayout->addWidget(m_bufferSizeSpin);
    filterLayout->addStretch();
    mainLayout->addWidget(filterGroup);

    m_logView = new QPlainTextEdit(this);
    m_logView->setReadOnly(true);
    m_logView->setMaximumBlockCount(m_bufferSizeSpin->value());
    m_logView->setFont(QFont("Consolas", 9));
    mainLayout->addWidget(m_logView, 1);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);
}

void PortMonitorWidget::setupConnections()
{
    connect(m_startBtn, &QPushButton::clicked, this, &PortMonitorWidget::onStartMonitor);
    connect(m_stopBtn, &QPushButton::clicked, this, &PortMonitorWidget::onStopMonitor);
    connect(m_clearBtn, &QPushButton::clicked, this, &PortMonitorWidget::onClear);
    connect(m_saveBtn, &QPushButton::clicked, this, &PortMonitorWidget::onSaveLog);
    connect(m_portCombo, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &PortMonitorWidget::onPortChanged);
    connect(m_bufferSizeSpin, QOverload<int>::of(&QSpinBox::valueChanged),
            this, [this](int v) { m_logView->setMaximumBlockCount(v); });
    connect(Logger::instance(), &Logger::newDataLogged, this,
            [this](const QByteArray& data, const QString& portName, bool isTx) {
                updateLog(portName, data, isTx);
            });
}

void PortMonitorWidget::refreshPorts()
{
    QString current = m_portCombo->currentText();
    m_portCombo->clear();

    QList<PortInfo> ports = SerialPortEnumerator::instance()->listAllPorts();
    for (const PortInfo& info : ports) {
        QString label = info.portName;
        if (info.isVirtual) label += " (Virtual)";
        m_portCombo->addItem(label, info.portName);
    }

    if (!current.isEmpty()) {
        int idx = m_portCombo->findData(current);
        if (idx >= 0) m_portCombo->setCurrentIndex(idx);
    }
}

void PortMonitorWidget::onStartMonitor()
{
    QString port = m_portCombo->currentData().toString();
    if (port.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please select a port");
        return;
    }

    m_logView->clear();
    m_statusLabel->setText(QString("Monitoring %1...").arg(port));
    m_startBtn->setEnabled(false);
    m_stopBtn->setEnabled(true);
}

void PortMonitorWidget::onStopMonitor()
{
    m_statusLabel->setText("Monitoring stopped");
    m_startBtn->setEnabled(true);
    m_stopBtn->setEnabled(false);
}

void PortMonitorWidget::onClear()
{
    m_logView->clear();
    m_statusLabel->setText("Log cleared");
}

void PortMonitorWidget::onSaveLog()
{
    QString fileName = QFileDialog::getSaveFileName(this, "Save Log",
        QString("serial_log_%1.txt").arg(QDateTime::currentDateTime().toString("yyyyMMdd_hhmmss")),
        "Text Files (*.txt);;Log Files (*.log);;All Files (*)");

    if (!fileName.isEmpty()) {
        QFile file(fileName);
        if (file.open(QIODevice::WriteOnly | QIODevice::Text)) {
            QTextStream out(&file);
            out << m_logView->toPlainText();
            m_statusLabel->setText(QString("Log saved to %1").arg(fileName));
        } else {
            QMessageBox::critical(this, "Error", "Failed to save log file");
        }
    }
}

void PortMonitorWidget::onPortChanged(int index)
{
    Q_UNUSED(index);
    m_logView->clear();
}

void PortMonitorWidget::updateLog(const QString& portName, const QByteArray& data, bool isTx)
{
    QString selectedPort = m_portCombo->currentData().toString();
    if (!selectedPort.isEmpty() && portName != selectedPort) {
        return;
    }

    if (isTx && !m_showTxCheck->isChecked()) return;
    if (!isTx && !m_showRxCheck->isChecked()) return;

    QString line;
    if (m_timestampCheck->isChecked()) {
        line += QString("[%1] ").arg(QDateTime::currentDateTime().toString("HH:mm:ss.zzz"));
    }
    line += QString("[%1] [%2] ").arg(portName, isTx ? "TX" : "RX");

    if (m_hexCheck->isChecked()) {
        QString hex;
        for (int i = 0; i < data.size(); ++i) {
            hex += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
        }
        line += hex.trimmed();
    } else {
        line += QString::fromUtf8(data);
    }

    m_logView->appendPlainText(line);
}
