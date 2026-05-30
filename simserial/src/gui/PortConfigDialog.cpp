#include "PortConfigDialog.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGridLayout>
#include <QGroupBox>
#include <QLabel>
#include <QDialogButtonBox>

PortConfigDialog::PortConfigDialog(QWidget* parent)
    : QDialog(parent)
{
    createUi();
    setupConnections();
    setWindowTitle("Port Configuration");
    resize(400, 350);
}

void PortConfigDialog::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* basicGroup = new QGroupBox("Basic Settings", this);
    QGridLayout* basicLayout = new QGridLayout(basicGroup);

    basicLayout->addWidget(new QLabel("Baud Rate:"), 0, 0);
    m_baudRateCombo = new QComboBox(this);
    m_baudRateCombo->addItem("9600", 9600);
    m_baudRateCombo->addItem("19200", 19200);
    m_baudRateCombo->addItem("38400", 38400);
    m_baudRateCombo->addItem("57600", 57600);
    m_baudRateCombo->addItem("115200", 115200);
    m_baudRateCombo->addItem("230400", 230400);
    m_baudRateCombo->addItem("460800", 460800);
    m_baudRateCombo->addItem("921600", 921600);
    m_baudRateCombo->setEditable(true);
    m_baudRateCombo->setCurrentIndex(4);
    basicLayout->addWidget(m_baudRateCombo, 0, 1);

    basicLayout->addWidget(new QLabel("Data Bits:"), 1, 0);
    m_dataBitsCombo = new QComboBox(this);
    m_dataBitsCombo->addItem("5", 5);
    m_dataBitsCombo->addItem("6", 6);
    m_dataBitsCombo->addItem("7", 7);
    m_dataBitsCombo->addItem("8", 8);
    m_dataBitsCombo->setCurrentIndex(3);
    basicLayout->addWidget(m_dataBitsCombo, 1, 1);

    basicLayout->addWidget(new QLabel("Parity:"), 2, 0);
    m_parityCombo = new QComboBox(this);
    m_parityCombo->addItem("None", 0);
    m_parityCombo->addItem("Odd", 1);
    m_parityCombo->addItem("Even", 2);
    m_parityCombo->addItem("Mark", 3);
    m_parityCombo->addItem("Space", 4);
    m_parityCombo->setCurrentIndex(0);
    basicLayout->addWidget(m_parityCombo, 2, 1);

    basicLayout->addWidget(new QLabel("Stop Bits:"), 3, 0);
    m_stopBitsCombo = new QComboBox(this);
    m_stopBitsCombo->addItem("1", 1);
    m_stopBitsCombo->addItem("1.5", 3);
    m_stopBitsCombo->addItem("2", 2);
    m_stopBitsCombo->setCurrentIndex(0);
    basicLayout->addWidget(m_stopBitsCombo, 3, 1);

    basicLayout->addWidget(new QLabel("Flow Control:"), 4, 0);
    m_flowControlCombo = new QComboBox(this);
    m_flowControlCombo->addItem("None", 0);
    m_flowControlCombo->addItem("Hardware (RTS/CTS)", 1);
    m_flowControlCombo->addItem("Software (XON/XOFF)", 2);
    m_flowControlCombo->setCurrentIndex(0);
    basicLayout->addWidget(m_flowControlCombo, 4, 1);

    mainLayout->addWidget(basicGroup);

    QGroupBox* timeoutGroup = new QGroupBox("Timeout Settings", this);
    QGridLayout* timeoutLayout = new QGridLayout(timeoutGroup);
    timeoutLayout->addWidget(new QLabel("Read Timeout (ms):"), 0, 0);
    m_readTimeoutSpin = new QSpinBox(this);
    m_readTimeoutSpin->setRange(0, 60000);
    m_readTimeoutSpin->setValue(1000);
    timeoutLayout->addWidget(m_readTimeoutSpin, 0, 1);
    timeoutLayout->addWidget(new QLabel("Write Timeout (ms):"), 1, 0);
    m_writeTimeoutSpin = new QSpinBox(this);
    m_writeTimeoutSpin->setRange(0, 60000);
    m_writeTimeoutSpin->setValue(1000);
    timeoutLayout->addWidget(m_writeTimeoutSpin, 1, 1);
    mainLayout->addWidget(timeoutGroup);

    m_buttonBox = new QDialogButtonBox(QDialogButtonBox::Ok | QDialogButtonBox::Cancel, this);
    mainLayout->addWidget(m_buttonBox);
}

void PortConfigDialog::setupConnections()
{
    connect(m_buttonBox, &QDialogButtonBox::accepted, this, &QDialog::accept);
    connect(m_buttonBox, &QDialogButtonBox::rejected, this, &QDialog::reject);
}

void PortConfigDialog::setConfig(const SerialPortConfig& config)
{
    int idx = m_baudRateCombo->findData(config.baudRate);
    if (idx >= 0) m_baudRateCombo->setCurrentIndex(idx);
    else m_baudRateCombo->setCurrentText(QString::number(config.baudRate));

    idx = m_dataBitsCombo->findData(config.dataBits);
    if (idx >= 0) m_dataBitsCombo->setCurrentIndex(idx);

    idx = m_parityCombo->findData((int)config.parity);
    if (idx >= 0) m_parityCombo->setCurrentIndex(idx);

    idx = m_stopBitsCombo->findData((int)config.stopBits);
    if (idx >= 0) m_stopBitsCombo->setCurrentIndex(idx);

    idx = m_flowControlCombo->findData((int)config.flowControl);
    if (idx >= 0) m_flowControlCombo->setCurrentIndex(idx);

    m_readTimeoutSpin->setValue(config.readTimeout);
    m_writeTimeoutSpin->setValue(config.writeTimeout);
}

SerialPortConfig PortConfigDialog::config() const
{
    SerialPortConfig cfg;
    cfg.baudRate = m_baudRateCombo->currentText().toInt();
    cfg.dataBits = m_dataBitsCombo->currentData().toInt();
    cfg.parity = (SerialPortConfig::Parity)m_parityCombo->currentData().toInt();
    cfg.stopBits = (SerialPortConfig::StopBits)m_stopBitsCombo->currentData().toInt();
    cfg.flowControl = (SerialPortConfig::FlowControl)m_flowControlCombo->currentData().toInt();
    cfg.readTimeout = m_readTimeoutSpin->value();
    cfg.writeTimeout = m_writeTimeoutSpin->value();
    return cfg;
}
