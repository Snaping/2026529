#include "SerialPortEnumerator.h"
#include "VirtualPortManager.h"
#include <QDebug>

SerialPortEnumerator* SerialPortEnumerator::instance()
{
    static SerialPortEnumerator instance;
    return &instance;
}

SerialPortEnumerator::SerialPortEnumerator(QObject* parent)
    : QObject(parent)
{
    m_refreshTimer = new QTimer(this);
    connect(m_refreshTimer, &QTimer::timeout, this, &SerialPortEnumerator::onTimer);
    refreshPorts();
}

SerialPortEnumerator::~SerialPortEnumerator()
{
}

QList<PortInfo> SerialPortEnumerator::listAllPorts() const
{
    return m_cachedPorts;
}

QList<PortInfo> SerialPortEnumerator::listAvailablePorts() const
{
    QList<PortInfo> result;
    for (const PortInfo& info : m_cachedPorts) {
        if (info.isAvailable) {
            result.append(info);
        }
    }
    return result;
}

QList<PortInfo> SerialPortEnumerator::listVirtualPorts() const
{
    QList<PortInfo> result;
    for (const PortInfo& info : m_cachedPorts) {
        if (info.isVirtual) {
            result.append(info);
        }
    }
    return result;
}

QList<PortInfo> SerialPortEnumerator::listPhysicalPorts() const
{
    QList<PortInfo> result;
    for (const PortInfo& info : m_cachedPorts) {
        if (!info.isVirtual) {
            result.append(info);
        }
    }
    return result;
}

PortInfo SerialPortEnumerator::portInfo(const QString& portName) const
{
    for (const PortInfo& info : m_cachedPorts) {
        if (info.portName.compare(portName, Qt::CaseInsensitive) == 0) {
            return info;
        }
    }
    PortInfo empty;
    empty.portName = portName;
    empty.isAvailable = false;
    return empty;
}

void SerialPortEnumerator::setAutoRefresh(bool enable)
{
    m_autoRefresh = enable;
    if (enable) {
        m_refreshTimer->start(m_refreshInterval);
    } else {
        m_refreshTimer->stop();
    }
}

bool SerialPortEnumerator::isAutoRefresh() const
{
    return m_autoRefresh;
}

void SerialPortEnumerator::setRefreshInterval(int ms)
{
    m_refreshInterval = ms;
    if (m_refreshTimer->isActive()) {
        m_refreshTimer->start(m_refreshInterval);
    }
}

bool SerialPortEnumerator::isPortAvailable(const QString& portName) const
{
    for (const PortInfo& info : m_cachedPorts) {
        if (info.portName.compare(portName, Qt::CaseInsensitive) == 0) {
            return info.isAvailable;
        }
    }
    return false;
}

void SerialPortEnumerator::refreshPorts()
{
    QList<PortInfo> newPorts = fetchCurrentPorts();

    QSet<QString> oldNames;
    for (const PortInfo& p : m_cachedPorts) {
        oldNames.insert(p.portName.toUpper());
    }

    QSet<QString> newNames;
    for (const PortInfo& p : newPorts) {
        newNames.insert(p.portName.toUpper());
    }

    for (const PortInfo& p : newPorts) {
        if (!oldNames.contains(p.portName.toUpper())) {
            emit portAdded(p);
        }
    }

    for (const PortInfo& p : m_cachedPorts) {
        if (!newNames.contains(p.portName.toUpper())) {
            emit portRemoved(p);
        }
    }

    if (oldNames != newNames) {
        m_cachedPorts = newPorts;
        emit portsChanged();
    } else {
        m_cachedPorts = newPorts;
    }
}

QList<PortInfo> SerialPortEnumerator::fetchCurrentPorts() const
{
    QList<PortInfo> result;
    VirtualPortManager* vpm = VirtualPortManager::instance();

    QList<VirtualPortPair> virtualPairs = vpm->listPairs();
    QSet<QString> virtualPortNames;
    for (const VirtualPortPair& pair : virtualPairs) {
        virtualPortNames.insert(pair.portA.toUpper());
        virtualPortNames.insert(pair.portB.toUpper());
    }

    QList<QSerialPortInfo> serialPorts = QSerialPortInfo::availablePorts();
    for (const QSerialPortInfo& sp : serialPorts) {
        PortInfo info;
        info.portName = sp.portName();
        info.description = sp.description();
        info.manufacturer = sp.manufacturer();
        info.serialNumber = sp.serialNumber();
        info.vendorId = sp.vendorIdentifier();
        info.productId = sp.productIdentifier();
        info.isVirtual = virtualPortNames.contains(info.portName.toUpper()) ||
                         vpm->isVirtualPort(info.portName);
        info.isAvailable = !sp.isBusy();
        result.append(info);
    }

    for (const VirtualPortPair& pair : virtualPairs) {
        bool foundA = false;
        bool foundB = false;
        for (const PortInfo& p : result) {
            if (p.portName.compare(pair.portA, Qt::CaseInsensitive) == 0) foundA = true;
            if (p.portName.compare(pair.portB, Qt::CaseInsensitive) == 0) foundB = true;
        }

        if (!foundA) {
            PortInfo info;
            info.portName = pair.portA;
            info.description = "SimSerial Virtual Port";
            info.manufacturer = "SimSerial";
            info.isVirtual = true;
            info.isAvailable = true;
            result.append(info);
        }

        if (!foundB) {
            PortInfo info;
            info.portName = pair.portB;
            info.description = "SimSerial Virtual Port";
            info.manufacturer = "SimSerial";
            info.isVirtual = true;
            info.isAvailable = true;
            result.append(info);
        }
    }

    std::sort(result.begin(), result.end(), [](const PortInfo& a, const PortInfo& b) {
        return a.portName.localeAwareCompare(b.portName) < 0;
    });

    return result;
}

void SerialPortEnumerator::onTimer()
{
    refreshPorts();
}
