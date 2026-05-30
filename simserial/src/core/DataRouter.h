#ifndef DATAROUTER_H
#define DATAROUTER_H

#include <QObject>
#include <QList>
#include <QMap>
#include <QByteArray>
#include <QString>
#include "PortPair.h"
#include "IDataFilter.h"

struct RouteRule {
    QString id;
    QString sourcePort;
    QString targetPort;
    bool enabled;
    QList<QString> filterNames;
};

class DataRouter : public QObject
{
    Q_OBJECT

public:
    static DataRouter* instance();

    PortPair* createPortPair(const SerialPortConfig& portA, const SerialPortConfig& portB);
    bool removePortPair(const QString& pairName);
    PortPair* portPair(const QString& pairName) const;
    QList<PortPair*> portPairs() const;

    QString addRouteRule(const RouteRule& rule);
    bool removeRouteRule(const QString& ruleId);
    bool updateRouteRule(const QString& ruleId, const RouteRule& rule);
    RouteRule routeRule(const QString& ruleId) const;
    QList<RouteRule> routeRules() const;

    bool routeData(const QByteArray& data, const QString& sourcePort);

    bool start();
    void stop();
    bool isRunning() const;

    void addGlobalFilter(ISerialDataFilter* filter);
    void removeGlobalFilter(ISerialDataFilter* filter);
    QList<ISerialDataFilter*> globalFilters() const;

signals:
    void dataRouted(const QByteArray& data, const QString& sourcePort, const QString& targetPort);
    void portPairAdded(PortPair* pair);
    void portPairRemoved(PortPair* pair);
    void routeAdded(const RouteRule& rule);
    void routeRemoved(const RouteRule& rule);
    void error(const QString& message);

private:
    explicit DataRouter(QObject* parent = nullptr);
    ~DataRouter() override;

    QByteArray applyFilters(const QByteArray& data, const QString& portName,
                           DataDirection dir, const QList<QString>& filterNames);

private slots:
    void onDataReceived(const QByteArray& data, const QString& fromPort, const QString& toPort);

private:
    QMap<QString, PortPair*> m_portPairs;
    QMap<QString, RouteRule> m_routeRules;
    QList<ISerialDataFilter*> m_globalFilters;
    bool m_isRunning = false;
    int m_nextRuleId = 1;
};

#endif // DATAROUTER_H
