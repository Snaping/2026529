#include "DataVisualizerWidget.h"
#include "SerialPortEnumerator.h"
#include "Logger.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGridLayout>
#include <QGroupBox>
#include <QLabel>
#include <QMessageBox>
#include <QDateTime>
#include <QFont>

DataVisualizerWidget::DataVisualizerWidget(QWidget* parent)
    : QWidget(parent)
{
    createUi();
    setupConnections();
    refreshPorts();
}

DataVisualizerWidget::~DataVisualizerWidget() = default;

void DataVisualizerWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* ctrlGroup = new QGroupBox("Control", this);
    QHBoxLayout* ctrlLayout = new QHBoxLayout(ctrlGroup);

    ctrlLayout->addWidget(new QLabel("Port:"));
    m_portCombo = new QComboBox(this);
    ctrlLayout->addWidget(m_portCombo);

    ctrlLayout->addSpacing(10);
    ctrlLayout->addWidget(new QLabel("Mode:"));
    m_displayMode = new QComboBox(this);
    m_displayMode->addItem("Data Log", 0);
    m_displayMode->addItem("Statistics", 1);
    ctrlLayout->addWidget(m_displayMode);

    ctrlLayout->addSpacing(10);
    m_rxCheck = new QCheckBox("RX", this);
    m_rxCheck->setChecked(true);
    m_txCheck = new QCheckBox("TX", this);
    m_txCheck->setChecked(true);
    ctrlLayout->addWidget(m_rxCheck);
    ctrlLayout->addWidget(m_txCheck);

    ctrlLayout->addSpacing(10);
    ctrlLayout->addWidget(new QLabel("Buffer:"));
    m_maxPointsSpin = new QSpinBox(this);
    m_maxPointsSpin->setRange(100, 100000);
    m_maxPointsSpin->setValue(10000);
    ctrlLayout->addWidget(m_maxPointsSpin);

    ctrlLayout->addStretch();

    m_startBtn = new QPushButton("Start", this);
    m_stopBtn = new QPushButton("Stop", this);
    m_stopBtn->setEnabled(false);
    m_clearBtn = new QPushButton("Clear", this);
    ctrlLayout->addWidget(m_startBtn);
    ctrlLayout->addWidget(m_stopBtn);
    ctrlLayout->addWidget(m_clearBtn);

    mainLayout->addWidget(ctrlGroup);

    QGroupBox* statsGroup = new QGroupBox("Statistics", this);
    QGridLayout* statsLayout = new QGridLayout(statsGroup);

    statsLayout->addWidget(new QLabel("RX Bytes:"), 0, 0);
    m_rxCountLabel = new QLabel("0", this);
    m_rxCountLabel->setStyleSheet("color: blue; font-weight: bold; font-size: 14px;");
    statsLayout->addWidget(m_rxCountLabel, 0, 1);

    statsLayout->addWidget(new QLabel("TX Bytes:"), 0, 2);
    m_txCountLabel = new QLabel("0", this);
    m_txCountLabel->setStyleSheet("color: red; font-weight: bold; font-size: 14px;");
    statsLayout->addWidget(m_txCountLabel, 0, 3);

    statsLayout->addWidget(new QLabel("RX Rate (B/s):"), 1, 0);
    m_rxRateLabel = new QLabel("0", this);
    m_rxRateLabel->setStyleSheet("color: darkBlue; font-weight: bold;");
    statsLayout->addWidget(m_rxRateLabel, 1, 1);

    statsLayout->addWidget(new QLabel("TX Rate (B/s):"), 1, 2);
    m_txRateLabel = new QLabel("0", this);
    m_txRateLabel->setStyleSheet("color: darkRed; font-weight: bold;");
    statsLayout->addWidget(m_txRateLabel, 1, 3);

    statsLayout->addWidget(new QLabel("Total:"), 2, 0);
    m_totalLabel = new QLabel("0 bytes", this);
    m_totalLabel->setStyleSheet("color: green; font-weight: bold; font-size: 14px;");
    statsLayout->addWidget(m_totalLabel, 2, 1, 1, 3);

    mainLayout->addWidget(statsGroup);

    m_logView = new QPlainTextEdit(this);
    m_logView->setReadOnly(true);
    m_logView->setMaximumBlockCount(m_maxPointsSpin->value());
    m_logView->setFont(QFont("Consolas", 9));
    mainLayout->addWidget(m_logView, 1);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);

    m_updateTimer = new QTimer(this);
    m_updateTimer->setInterval(1000);
}

void DataVisualizerWidget::setupConnections()
{
    connect(m_startBtn, &QPushButton::clicked, this, &DataVisualizerWidget::onStart);
    connect(m_stopBtn, &QPushButton::clicked, this, &DataVisualizerWidget::onStop);
    connect(m_clearBtn, &QPushButton::clicked, this, &DataVisualizerWidget::onClear);
    connect(m_updateTimer, &QTimer::timeout, this, &DataVisualizerWidget::onUpdateTimer);
    connect(Logger::instance(), &Logger::newDataLogged, this,
            [this](const QByteArray& data, const QString& portName, bool isTx) {
                onDataReceived(portName, data, isTx);
            });
    connect(m_maxPointsSpin, QOverload<int>::of(&QSpinBox::valueChanged),
            this, [this](int v) { m_logView->setMaximumBlockCount(v); });
}

void DataVisualizerWidget::refreshPorts()
{
    QString current = m_portCombo->currentText();
    m_portCombo->clear();

    QList<PortInfo> ports = SerialPortEnumerator::instance()->listAllPorts();
    for (const PortInfo& info : ports) {
        m_portCombo->addItem(info.portName);
    }

    if (!current.isEmpty()) {
        int idx = m_portCombo->findText(current);
        if (idx >= 0) m_portCombo->setCurrentIndex(idx);
    }
}

void DataVisualizerWidget::clearLog()
{
    onClear();
}

void DataVisualizerWidget::onStart()
{
    QString port = m_portCombo->currentText();
    if (port.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please select a port");
        return;
    }

    onClear();
    m_isRunning = true;
    m_startTime = QDateTime::currentMSecsSinceEpoch();
    m_lastUpdateTime = m_startTime;
    m_updateTimer->start();
    m_startBtn->setEnabled(false);
    m_stopBtn->setEnabled(true);
    m_statusLabel->setText(QString("Visualizing %1...").arg(port));
}

void DataVisualizerWidget::onStop()
{
    m_isRunning = false;
    m_updateTimer->stop();
    m_startBtn->setEnabled(true);
    m_stopBtn->setEnabled(false);
    m_statusLabel->setText("Stopped");
}

void DataVisualizerWidget::onClear()
{
    m_rxData.clear();
    m_txData.clear();
    m_timeData.clear();
    m_totalRx = 0;
    m_totalTx = 0;
    m_windowRx = 0;
    m_windowTx = 0;
    m_logView->clear();
    updateStatistics();
    m_statusLabel->setText("Cleared");
}

void DataVisualizerWidget::onDataReceived(const QString& portName, const QByteArray& data, bool isTx)
{
    if (!m_isRunning) return;
    if (m_portCombo->currentText() != portName) return;

    if (isTx && !m_txCheck->isChecked()) return;
    if (!isTx && !m_rxCheck->isChecked()) return;

    if (!isTx) {
        m_totalRx += data.size();
        m_windowRx += data.size();
    } else {
        m_totalTx += data.size();
        m_windowTx += data.size();
    }

    QString line;
    line += QString("[%1] ").arg(QDateTime::currentDateTime().toString("HH:mm:ss.zzz"));
    line += QString("[%1] [%2] %3 bytes").arg(portName, isTx ? "TX" : "RX").arg(data.size());

    if (m_displayMode->currentIndex() == 0) {
        QString hex;
        for (int i = 0; i < data.size() && i < 32; ++i) {
            hex += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
        }
        if (data.size() > 32) hex += "...";
        line += " | " + hex.trimmed();
    }

    m_logView->appendPlainText(line);
}

void DataVisualizerWidget::onUpdateTimer()
{
    updateStatistics();
}

void DataVisualizerWidget::updateStatistics()
{
    m_rxCountLabel->setText(QString("%1").arg(m_totalRx));
    m_txCountLabel->setText(QString("%1").arg(m_totalTx));
    m_totalLabel->setText(QString("%1 bytes").arg(m_totalRx + m_totalTx));

    qint64 now = QDateTime::currentMSecsSinceEpoch();
    double elapsed = (now - m_lastUpdateTime) / 1000.0;
    if (elapsed > 0) {
        double rxRate = m_windowRx / elapsed;
        double txRate = m_windowTx / elapsed;
        m_rxRateLabel->setText(QString("%1").arg((qint64)rxRate));
        m_txRateLabel->setText(QString("%1").arg((qint64)txRate));
    }
    m_windowRx = 0;
    m_windowTx = 0;
    m_lastUpdateTime = now;
}
