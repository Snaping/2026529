#include "DataRouter.h"
#include "Logger.h"
#include "PluginManager.h"
#include <QUuid>
#include <QDebug>

DataRouter* DataRouter::instance()
{
    static DataRouter instance;
    return &instance;
}

DataRouter::DataRouter(QObject* parent)
    : QObject(parent)
{
}

DataRouter::~DataRouter()
{
    stop();
    qDeleteAll(m_portPairs);
    m_portPairs.clear();
}

PortPair* DataRouter::createPortPair(const SerialPortConfig& portA, const SerialPortConfig& portB)
{
    QString pairName = QString("%1<->%2").arg(portA.portName, portB.portName);
    if (m_portPairs.contains(pairName)) {
        return m_portPairs[pairName];
    }

    PortPair* pair = new PortPair(this);
    pair->setPortA(portA);
    pair->setPortB(portB);
    pair->setPairName(pairName);

    connect(pair, &PortPair::dataReceived, this, &DataRouter::onDataReceived);

    m_portPairs[pairName] = pair;
    emit portPairAdded(pair);

    Logger::instance()->log(LogLevel::Info,
        QString("Port pair created: %1").arg(pairName));

    return pair;
}

bool DataRouter::removePortPair(const QString& pairName)
{
    if (!m_portPairs.contains(pairName)) {
        return false;
    }

    PortPair* pair = m_portPairs.take(pairName);
    emit portPairRemoved(pair);

    Logger::instance()->log(LogLevel::Info,
        QString("Port pair removed: %1").arg(pairName));

    pair->close();
    delete pair;
    return true;
}

PortPair* DataRouter::portPair(const QString& pairName) const
{
    return m_portPairs.value(pairName, nullptr);
}

QList<PortPair*> DataRouter::portPairs() const
{
    return m_portPairs.values();
}

QString DataRouter::addRouteRule(const RouteRule& rule)
{
    QString ruleId = rule.id.isEmpty() ? QString("rule_%1").arg(m_nextRuleId++) : rule.id;

    RouteRule newRule = rule;
    newRule.id = ruleId;

    m_routeRules[ruleId] = newRule;
    emit routeAdded(newRule);

    Logger::instance()->log(LogLevel::Info,
        QString("Route rule added: %1 (%2 -> %3)")
            .arg(ruleId, newRule.sourcePort, newRule.targetPort));

    return ruleId;
}

bool DataRouter::removeRouteRule(const QString& ruleId)
{
    if (!m_routeRules.contains(ruleId)) {
        return false;
    }

    RouteRule rule = m_routeRules.take(ruleId);
    emit routeRemoved(rule);

    Logger::instance()->log(LogLevel::Info,
        QString("Route rule removed: %1").arg(ruleId));

    return true;
}

bool DataRouter::updateRouteRule(const QString& ruleId, const RouteRule& rule)
{
    if (!m_routeRules.contains(ruleId)) {
        return false;
    }

    RouteRule newRule = rule;
    newRule.id = ruleId;
    m_routeRules[ruleId] = newRule;

    Logger::instance()->log(LogLevel::Info,
        QString("Route rule updated: %1 (%2 -> %3)")
            .arg(ruleId, newRule.sourcePort, newRule.targetPort));

    return true;
}

RouteRule DataRouter::routeRule(const QString& ruleId) const
{
    return m_routeRules.value(ruleId, RouteRule());
}

QList<RouteRule> DataRouter::routeRules() const
{
    return m_routeRules.values();
}

bool DataRouter::routeData(const QByteArray& data, const QString& sourcePort)
{
    if (!m_isRunning) {
        return false;
    }

    bool routed = false;

    for (const RouteRule& rule : m_routeRules) {
        if (!rule.enabled) continue;
        if (rule.sourcePort.compare(sourcePort, Qt::CaseInsensitive) != 0) continue;

        QByteArray filteredData = applyFilters(data, sourcePort, DataDirection::TX, rule.filterNames);

        QString targetPort = rule.targetPort;
        bool foundPair = false;

        for (PortPair* pair : m_portPairs) {
            if (pair->portAConfig().portName.compare(targetPort, Qt::CaseInsensitive) == 0) {
                pair->sendToA(filteredData);
                emit dataRouted(filteredData, sourcePort, targetPort);
                foundPair = true;
                break;
            }
            if (pair->portBConfig().portName.compare(targetPort, Qt::CaseInsensitive) == 0) {
                pair->sendToB(filteredData);
                emit dataRouted(filteredData, sourcePort, targetPort);
                foundPair = true;
                break;
            }
        }

        if (foundPair) {
            routed = true;
        }
    }

    return routed;
}

bool DataRouter::start()
{
    if (m_isRunning) {
        return true;
    }

    for (PortPair* pair : m_portPairs) {
        pair->open();
    }

    m_isRunning = true;
    Logger::instance()->log(LogLevel::Info, "Data router started");
    return true;
}

void DataRouter::stop()
{
    if (!m_isRunning) {
        return;
    }

    for (PortPair* pair : m_portPairs) {
        pair->close();
    }

    m_isRunning = false;
    Logger::instance()->log(LogLevel::Info, "Data router stopped");
}

bool DataRouter::isRunning() const
{
    return m_isRunning;
}

void DataRouter::addGlobalFilter(ISerialDataFilter* filter)
{
    if (!m_globalFilters.contains(filter)) {
        m_globalFilters.append(filter);
        Logger::instance()->log(LogLevel::Info,
            QString("Global filter added: %1").arg(filter->name()));
    }
}

void DataRouter::removeGlobalFilter(ISerialDataFilter* filter)
{
    m_globalFilters.removeAll(filter);
    Logger::instance()->log(LogLevel::Info,
        QString("Global filter removed: %1").arg(filter->name()));
}

QList<ISerialDataFilter*> DataRouter::globalFilters() const
{
    return m_globalFilters;
}

void DataRouter::onDataReceived(const QByteArray& data, const QString& fromPort, const QString& toPort)
{
    Q_UNUSED(toPort);

    if (!m_isRunning) return;

    for (const RouteRule& rule : m_routeRules) {
        if (!rule.enabled) continue;
        if (rule.sourcePort.compare(fromPort, Qt::CaseInsensitive) != 0) continue;
        if (rule.targetPort.compare(toPort, Qt::CaseInsensitive) == 0) continue;

        QByteArray filteredData = applyFilters(data, fromPort, DataDirection::RX, rule.filterNames);
        routeData(filteredData, fromPort);
    }
}

QByteArray DataRouter::applyFilters(const QByteArray& data, const QString& portName,
                                     DataDirection dir, const QList<QString>& filterNames)
{
    QByteArray result = data;

    PluginManager* pm = PluginManager::instance();
    QList<ISerialDataFilter*> allFilters = pm->dataFilters();

    for (ISerialDataFilter* filter : m_globalFilters) {
        if (filter->isEnabled() &&
            (filter->direction() == DataDirection::Both || filter->direction() == dir)) {
            result = filter->filter(result, portName, dir);
        }
    }

    for (ISerialDataFilter* filter : allFilters) {
        if (filterNames.contains(filter->name()) && filter->isEnabled() &&
            (filter->direction() == DataDirection::Both || filter->direction() == dir)) {
            result = filter->filter(result, portName, dir);
        }
    }

    return result;
}
