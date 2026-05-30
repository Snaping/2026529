#include "PortPair.h"
#include "Logger.h"
#include <QDebug>

PortPair::PortPair(QObject* parent)
    : QObject(parent)
{
    m_portA = new QSerialPort(this);
    m_portB = new QSerialPort(this);

    connect(m_portA, &QSerialPort::readyRead, this, &PortPair::onPortAReadyRead);
    connect(m_portB, &QSerialPort::readyRead, this, &PortPair::onPortBReadyRead);
    connect(m_portA, &QSerialPort::errorOccurred, this, &PortPair::onPortAError);
    connect(m_portB, &QSerialPort::errorOccurred, this, &PortPair::onPortBError);
}

PortPair::~PortPair()
{
    close();
}

void PortPair::setPortA(const SerialPortConfig& config)
{
    m_configA = config;
}

void PortPair::setPortB(const SerialPortConfig& config)
{
    m_configB = config;
}

SerialPortConfig PortPair::portAConfig() const
{
    return m_configA;
}

SerialPortConfig PortPair::portBConfig() const
{
    return m_configB;
}

bool PortPair::open()
{
    if (m_isOpen) return true;

    m_portA->setPortName(m_configA.portName);
    m_portA->setBaudRate(m_configA.baudRate);
    m_portA->setDataBits(m_configA.dataBits);
    m_portA->setParity(m_configA.parity);
    m_portA->setStopBits(m_configA.stopBits);
    m_portA->setFlowControl(m_configA.flowControl);

    m_portB->setPortName(m_configB.portName);
    m_portB->setBaudRate(m_configB.baudRate);
    m_portB->setDataBits(m_configB.dataBits);
    m_portB->setParity(m_configB.parity);
    m_portB->setStopBits(m_configB.stopBits);
    m_portB->setFlowControl(m_configB.flowControl);

    bool aOk = m_portA->open(QIODevice::ReadWrite);
    bool bOk = m_portB->open(QIODevice::ReadWrite);

    if (!aOk) {
        Logger::instance()->log(LogLevel::Error,
            QString("Failed to open port A %1: %2").arg(m_configA.portName, m_portA->errorString()),
            m_pairName);
    }
    if (!bOk) {
        Logger::instance()->log(LogLevel::Error,
            QString("Failed to open port B %1: %2").arg(m_configB.portName, m_portB->errorString()),
            m_pairName);
    }

    m_isOpen = aOk && bOk;

    if (m_isOpen) {
        Logger::instance()->log(LogLevel::Info,
            QString("Port pair opened: %1 <-> %2").arg(m_configA.portName, m_configB.portName),
            m_pairName);
        emit pairOpened();
    } else {
        if (aOk) m_portA->close();
        if (bOk) m_portB->close();
    }

    return m_isOpen;
}

void PortPair::close()
{
    if (!m_isOpen) return;

    m_portA->close();
    m_portB->close();
    m_isOpen = false;

    Logger::instance()->log(LogLevel::Info,
        QString("Port pair closed: %1 <-> %2").arg(m_configA.portName, m_configB.portName),
        m_pairName);
    emit pairClosed();
}

bool PortPair::isOpen() const
{
    return m_isOpen;
}

QString PortPair::pairName() const
{
    return m_pairName;
}

void PortPair::setPairName(const QString& name)
{
    m_pairName = name;
}

void PortPair::addFilter(ISerialDataFilter* filter)
{
    if (!m_filters.contains(filter)) {
        m_filters.append(filter);
    }
}

void PortPair::removeFilter(ISerialDataFilter* filter)
{
    m_filters.removeAll(filter);
}

QList<ISerialDataFilter*> PortPair::filters() const
{
    return m_filters;
}

bool PortPair::sendToA(const QByteArray& data)
{
    if (!m_isOpen) return false;
    QByteArray filtered = applyFilters(data, m_configA.portName, DataDirection::TX);
    qint64 written = m_portA->write(filtered);
    if (written > 0) {
        m_portA->flush();
        Logger::instance()->logData(data, m_configA.portName, true);
    }
    return written == filtered.size();
}

bool PortPair::sendToB(const QByteArray& data)
{
    if (!m_isOpen) return false;
    QByteArray filtered = applyFilters(data, m_configB.portName, DataDirection::TX);
    qint64 written = m_portB->write(filtered);
    if (written > 0) {
        m_portB->flush();
        Logger::instance()->logData(data, m_configB.portName, true);
    }
    return written == filtered.size();
}

void PortPair::onPortAReadyRead()
{
    QByteArray data = m_portA->readAll();
    Logger::instance()->logData(data, m_configA.portName, false);

    QByteArray filtered = applyFilters(data, m_configA.portName, DataDirection::RX);
    emit dataReceived(filtered, m_configA.portName, m_configB.portName);

    if (m_portB->isOpen()) {
        m_portB->write(filtered);
        m_portB->flush();
    }
}

void PortPair::onPortBReadyRead()
{
    QByteArray data = m_portB->readAll();
    Logger::instance()->logData(data, m_configB.portName, false);

    QByteArray filtered = applyFilters(data, m_configB.portName, DataDirection::RX);
    emit dataReceived(filtered, m_configB.portName, m_configA.portName);

    if (m_portA->isOpen()) {
        m_portA->write(filtered);
        m_portA->flush();
    }
}

void PortPair::onPortAError(QSerialPort::SerialPortError error)
{
    if (error != QSerialPort::NoError) {
        QString errStr = m_portA->errorString();
        Logger::instance()->log(LogLevel::Error,
            QString("Port A error: %1").arg(errStr),
            m_configA.portName);
        emit portError(m_configA.portName, errStr);
    }
}

void PortPair::onPortBError(QSerialPort::SerialPortError error)
{
    if (error != QSerialPort::NoError) {
        QString errStr = m_portB->errorString();
        Logger::instance()->log(LogLevel::Error,
            QString("Port B error: %1").arg(errStr),
            m_configB.portName);
        emit portError(m_configB.portName, errStr);
    }
}

QByteArray PortPair::applyFilters(const QByteArray& data, const QString& portName, DataDirection dir)
{
    QByteArray result = data;
    for (ISerialDataFilter* filter : m_filters) {
        if (filter->isEnabled() &&
            (filter->direction() == DataDirection::Both || filter->direction() == dir)) {
            result = filter->filter(result, portName, dir);
        }
    }
    return result;
}
