#include "TerminalWidget.h"
#include "SerialPortEnumerator.h"
#include "Logger.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGridLayout>
#include <QGroupBox>
#include <QLabel>
#include <QDateTime>
#include <QMessageBox>
#include <QRegularExpression>

TerminalWidget::TerminalWidget(QWidget* parent)
    : QWidget(parent)
{
    m_serialPort = new QSerialPort(this);
    m_autoSendTimer = new QTimer(this);

    createUi();
    setupConnections();
    populateBaudRates();
    updatePortList();

    onCloseClicked();
}

TerminalWidget::~TerminalWidget()
{
    if (m_serialPort->isOpen()) {
        m_serialPort->close();
    }
}

void TerminalWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* configGroup = new QGroupBox("Serial Port Configuration", this);
    QGridLayout* configLayout = new QGridLayout(configGroup);

    configLayout->addWidget(new QLabel("Port:"), 0, 0);
    m_portCombo = new QComboBox(this);
    m_portCombo->setMinimumWidth(150);
    configLayout->addWidget(m_portCombo, 0, 1);

    configLayout->addWidget(new QLabel("Baud Rate:"), 0, 2);
    m_baudRateCombo = new QComboBox(this);
    m_baudRateCombo->setEditable(true);
    configLayout->addWidget(m_baudRateCombo, 0, 3);

    configLayout->addWidget(new QLabel("Data Bits:"), 0, 4);
    m_dataBitsCombo = new QComboBox(this);
    m_dataBitsCombo->addItem("5", QSerialPort::Data5);
    m_dataBitsCombo->addItem("6", QSerialPort::Data6);
    m_dataBitsCombo->addItem("7", QSerialPort::Data7);
    m_dataBitsCombo->addItem("8", QSerialPort::Data8);
    m_dataBitsCombo->setCurrentIndex(3);
    configLayout->addWidget(m_dataBitsCombo, 0, 5);

    configLayout->addWidget(new QLabel("Parity:"), 1, 0);
    m_parityCombo = new QComboBox(this);
    m_parityCombo->addItem("None", QSerialPort::NoParity);
    m_parityCombo->addItem("Even", QSerialPort::EvenParity);
    m_parityCombo->addItem("Odd", QSerialPort::OddParity);
    m_parityCombo->addItem("Mark", QSerialPort::MarkParity);
    m_parityCombo->addItem("Space", QSerialPort::SpaceParity);
    configLayout->addWidget(m_parityCombo, 1, 1);

    configLayout->addWidget(new QLabel("Stop Bits:"), 1, 2);
    m_stopBitsCombo = new QComboBox(this);
    m_stopBitsCombo->addItem("1", QSerialPort::OneStop);
    m_stopBitsCombo->addItem("1.5", QSerialPort::OneAndHalfStop);
    m_stopBitsCombo->addItem("2", QSerialPort::TwoStop);
    configLayout->addWidget(m_stopBitsCombo, 1, 3);

    configLayout->addWidget(new QLabel("Flow Control:"), 1, 4);
    m_flowControlCombo = new QComboBox(this);
    m_flowControlCombo->addItem("None", QSerialPort::NoFlowControl);
    m_flowControlCombo->addItem("Hardware", QSerialPort::HardwareControl);
    m_flowControlCombo->addItem("Software", QSerialPort::SoftwareControl);
    configLayout->addWidget(m_flowControlCombo, 1, 5);

    m_openBtn = new QPushButton("Open", this);
    m_closeBtn = new QPushButton("Close", this);
    m_refreshBtn = new QPushButton("Refresh", this);
    configLayout->addWidget(m_openBtn, 0, 6);
    configLayout->addWidget(m_closeBtn, 1, 6);
    configLayout->addWidget(m_refreshBtn, 0, 7);

    mainLayout->addWidget(configGroup);

    QGroupBox* displayGroup = new QGroupBox("Display Options", this);
    QHBoxLayout* displayLayout = new QHBoxLayout(displayGroup);

    displayLayout->addWidget(new QLabel("Display:"));
    m_displayFormat = new QComboBox(this);
    m_displayFormat->addItem("Text", 0);
    m_displayFormat->addItem("Hex", 1);
    m_displayFormat->addItem("Text + Hex", 2);
    displayLayout->addWidget(m_displayFormat);

    displayLayout->addWidget(new QLabel("Send:"));
    m_sendFormat = new QComboBox(this);
    m_sendFormat->addItem("Text", 0);
    m_sendFormat->addItem("Hex", 1);
    displayLayout->addWidget(m_sendFormat);

    m_timestampCheck = new QCheckBox("Show Timestamp", this);
    m_timestampCheck->setChecked(true);
    displayLayout->addWidget(m_timestampCheck);

    m_showTxCheck = new QCheckBox("Show TX", this);
    m_showTxCheck->setChecked(true);
    displayLayout->addWidget(m_showTxCheck);

    displayLayout->addStretch();
    mainLayout->addWidget(displayGroup);

    m_receiveEdit = new QPlainTextEdit(this);
    m_receiveEdit->setReadOnly(true);
    m_receiveEdit->setMaximumBlockCount(5000);
    m_receiveEdit->setFont(QFont("Consolas", 10));
    mainLayout->addWidget(m_receiveEdit, 1);

    QGroupBox* sendGroup = new QGroupBox("Send Data", this);
    QHBoxLayout* sendLayout = new QHBoxLayout(sendGroup);

    m_sendEdit = new QLineEdit(this);
    m_sendEdit->setPlaceholderText("Enter data to send...");
    sendLayout->addWidget(m_sendEdit, 1);

    m_sendBtn = new QPushButton("Send", this);
    sendLayout->addWidget(m_sendBtn);

    m_clearBtn = new QPushButton("Clear", this);
    sendLayout->addWidget(m_clearBtn);

    m_autoSendCheck = new QCheckBox("Auto Send", this);
    sendLayout->addWidget(m_autoSendCheck);

    m_autoSendInterval = new QSpinBox(this);
    m_autoSendInterval->setRange(10, 60000);
    m_autoSendInterval->setValue(1000);
    m_autoSendInterval->setSuffix(" ms");
    sendLayout->addWidget(m_autoSendInterval);

    mainLayout->addWidget(sendGroup);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);
}

void TerminalWidget::setupConnections()
{
    connect(m_openBtn, &QPushButton::clicked, this, &TerminalWidget::onOpenClicked);
    connect(m_closeBtn, &QPushButton::clicked, this, &TerminalWidget::onCloseClicked);
    connect(m_refreshBtn, &QPushButton::clicked, this, &TerminalWidget::refreshPorts);
    connect(m_sendBtn, &QPushButton::clicked, this, &TerminalWidget::onSendClicked);
    connect(m_clearBtn, &QPushButton::clicked, this, &TerminalWidget::onClearClicked);
    connect(m_sendEdit, &QLineEdit::returnPressed, this, &TerminalWidget::onSendClicked);
    connect(m_serialPort, &QSerialPort::readyRead, this, &TerminalWidget::onReadyRead);
    connect(m_serialPort, &QSerialPort::errorOccurred, this, &TerminalWidget::onError);
    connect(m_portCombo, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &TerminalWidget::onPortChanged);
    connect(m_autoSendCheck, &QCheckBox::toggled, this, &TerminalWidget::onAutoSendToggled);
    connect(m_autoSendTimer, &QTimer::timeout, this, &TerminalWidget::onAutoSendTimer);
    connect(m_displayFormat, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &TerminalWidget::onFormatChanged);
    connect(m_sendFormat, QOverload<int>::of(&QComboBox::currentIndexChanged),
            this, &TerminalWidget::onFormatChanged);
}

void TerminalWidget::populateBaudRates()
{
    QList<qint32> rates = {
        110, 300, 600, 1200, 2400, 4800, 9600, 14400, 19200,
        38400, 56000, 57600, 115200, 128000, 230400, 256000,
        460800, 921600
    };

    for (qint32 rate : rates) {
        m_baudRateCombo->addItem(QString::number(rate), rate);
    }
    m_baudRateCombo->setCurrentIndex(8);
}

void TerminalWidget::updatePortList()
{
    QString currentPort = m_portCombo->currentText();
    m_portCombo->clear();

    QList<PortInfo> ports = SerialPortEnumerator::instance()->listAvailablePorts();
    for (const PortInfo& info : ports) {
        QString label = QString("%1").arg(info.portName);
        if (!info.description.isEmpty()) {
            label += QString(" - %1").arg(info.description);
        }
        if (info.isVirtual) {
            label += " [Virtual]";
        }
        m_portCombo->addItem(label, info.portName);
    }

    if (!currentPort.isEmpty()) {
        int idx = m_portCombo->findData(currentPort);
        if (idx >= 0) {
            m_portCombo->setCurrentIndex(idx);
        }
    }
}

void TerminalWidget::refreshPorts()
{
    updatePortList();
    m_statusLabel->setText("Ports refreshed");
}

void TerminalWidget::onOpenClicked()
{
    if (m_serialPort->isOpen()) {
        return;
    }

    QString portName = m_portCombo->currentData().toString();
    if (portName.isEmpty()) {
        QMessageBox::warning(this, "Error", "Please select a port");
        return;
    }

    m_serialPort->setPortName(portName);
    m_serialPort->setBaudRate(m_baudRateCombo->currentData().toInt());
    m_serialPort->setDataBits((QSerialPort::DataBits)m_dataBitsCombo->currentData().toInt());
    m_serialPort->setParity((QSerialPort::Parity)m_parityCombo->currentData().toInt());
    m_serialPort->setStopBits((QSerialPort::StopBits)m_stopBitsCombo->currentData().toInt());
    m_serialPort->setFlowControl((QSerialPort::FlowControl)m_flowControlCombo->currentData().toInt());

    if (m_serialPort->open(QIODevice::ReadWrite)) {
        m_openBtn->setEnabled(false);
        m_closeBtn->setEnabled(true);
        m_portCombo->setEnabled(false);
        m_baudRateCombo->setEnabled(false);
        m_dataBitsCombo->setEnabled(false);
        m_parityCombo->setEnabled(false);
        m_stopBitsCombo->setEnabled(false);
        m_flowControlCombo->setEnabled(false);

        QString configStr = QString("%1 @ %2 %3%4%5")
            .arg(portName)
            .arg(m_serialPort->baudRate())
            .arg(m_serialPort->dataBits())
            .arg(m_serialPort->parity() == QSerialPort::NoParity ? 'N' :
                 m_serialPort->parity() == QSerialPort::EvenParity ? 'E' : 'O')
            .arg(m_serialPort->stopBits() == QSerialPort::OneStop ? '1' : '2');

        m_statusLabel->setText(QString("Connected: %1").arg(configStr));
        appendData(QString("[OPEN] %1").arg(configStr).toUtf8(), true);

        Logger::instance()->log(LogLevel::Info,
            QString("Terminal opened: %1").arg(configStr), portName);
    } else {
        QMessageBox::critical(this, "Error",
            QString("Failed to open port: %1").arg(m_serialPort->errorString()));
        m_statusLabel->setText("Failed to open port");
    }
}

void TerminalWidget::onCloseClicked()
{
    if (m_serialPort->isOpen()) {
        QString portName = m_serialPort->portName();
        appendData(QString("[CLOSE] %1").arg(portName).toUtf8(), true);
        m_serialPort->close();

        Logger::instance()->log(LogLevel::Info,
            QString("Terminal closed: %1").arg(portName), portName);
    }

    m_autoSendTimer->stop();
    m_autoSendCheck->setChecked(false);

    m_openBtn->setEnabled(true);
    m_closeBtn->setEnabled(false);
    m_portCombo->setEnabled(true);
    m_baudRateCombo->setEnabled(true);
    m_dataBitsCombo->setEnabled(true);
    m_parityCombo->setEnabled(true);
    m_stopBitsCombo->setEnabled(true);
    m_flowControlCombo->setEnabled(true);

    m_statusLabel->setText("Disconnected");
}

void TerminalWidget::onSendClicked()
{
    if (!m_serialPort->isOpen()) {
        QMessageBox::warning(this, "Error", "Please open a port first");
        return;
    }

    QString input = m_sendEdit->text();
    if (input.isEmpty()) {
        return;
    }

    QByteArray data = parseInputData(input);
    qint64 written = m_serialPort->write(data);
    m_serialPort->flush();

    if (written > 0) {
        appendData(data, true);
        emit dataSent(data);
        Logger::instance()->logData(data, m_serialPort->portName(), true);
        m_sendEdit->clear();
    } else {
        m_statusLabel->setText("Failed to send data");
    }
}

void TerminalWidget::onClearClicked()
{
    m_receiveEdit->clear();
    m_statusLabel->setText("Display cleared");
}

void TerminalWidget::onReadyRead()
{
    QByteArray data = m_serialPort->readAll();
    appendData(data, false);
    emit dataReceived(data);
    Logger::instance()->logData(data, m_serialPort->portName(), false);
}

void TerminalWidget::onError(QSerialPort::SerialPortError error)
{
    if (error != QSerialPort::NoError) {
        QString errStr = m_serialPort->errorString();
        m_statusLabel->setText(QString("Error: %1").arg(errStr));
        appendData(QString("[ERROR] %1").arg(errStr).toUtf8(), true);
        Logger::instance()->log(LogLevel::Error, errStr, m_serialPort->portName());
    }
}

void TerminalWidget::onPortChanged(int index)
{
    Q_UNUSED(index);
}

void TerminalWidget::onAutoSendToggled(bool checked)
{
    if (checked) {
        if (!m_serialPort->isOpen()) {
            m_autoSendCheck->setChecked(false);
            QMessageBox::warning(this, "Error", "Please open a port first");
            return;
        }
        m_autoSendTimer->start(m_autoSendInterval->value());
        m_statusLabel->setText("Auto send enabled");
    } else {
        m_autoSendTimer->stop();
        m_statusLabel->setText("Auto send disabled");
    }
}

void TerminalWidget::onAutoSendTimer()
{
    if (!m_serialPort->isOpen() || m_sendEdit->text().isEmpty()) {
        return;
    }

    QByteArray data = parseInputData(m_sendEdit->text());
    qint64 written = m_serialPort->write(data);
    if (written > 0) {
        m_serialPort->flush();
        appendData(data, true);
        emit dataSent(data);
        Logger::instance()->logData(data, m_serialPort->portName(), true);
    }
}

void TerminalWidget::onFormatChanged()
{
    m_isHexDisplay = (m_displayFormat->currentIndex() == 1 || m_displayFormat->currentIndex() == 2);
    m_isHexSend = (m_sendFormat->currentIndex() == 1);
}

void TerminalWidget::appendData(const QByteArray& data, bool isTx)
{
    if (isTx && !m_showTxCheck->isChecked()) {
        return;
    }

    QString formatted = formatData(data, isTx);
    m_receiveEdit->moveCursor(QTextCursor::End);
    m_receiveEdit->insertPlainText(formatted);
    m_receiveEdit->moveCursor(QTextCursor::End);
}

QString TerminalWidget::formatData(const QByteArray& data, bool isTx)
{
    QString result;

    if (m_timestampCheck->isChecked()) {
        result += QString("[%1] ").arg(QDateTime::currentDateTime().toString("HH:mm:ss.zzz"));
    }

    result += isTx ? "[TX] " : "[RX] ";

    int format = m_displayFormat->currentIndex();
    if (format == 0) {
        result += QString::fromUtf8(data);
    } else if (format == 1) {
        QString hexStr;
        for (int i = 0; i < data.size(); ++i) {
            hexStr += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
        }
        result += hexStr.trimmed();
    } else {
        QString textStr = QString::fromUtf8(data);
        QString hexStr;
        for (int i = 0; i < data.size(); ++i) {
            hexStr += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
        }
        result += QString("%1 | %2").arg(textStr).arg(hexStr.trimmed());
    }

    result += "\n";
    return result;
}

QByteArray TerminalWidget::parseInputData(const QString& input)
{
    if (!m_isHexSend) {
        return input.toUtf8();
    }

    QByteArray result;
    QString cleaned = input;
    cleaned.remove(' ');
    cleaned.remove("0x");
    cleaned.remove("0X");

    for (int i = 0; i < cleaned.length(); i += 2) {
        if (i + 1 < cleaned.length()) {
            bool ok;
            int val = cleaned.mid(i, 2).toInt(&ok, 16);
            if (ok) {
                result.append((char)val);
            }
        }
    }

    return result;
}
