#ifndef SERIALPORTENUMERATOR_H
#define SERIALPORTENUMERATOR_H

#include <QObject>
#include <QList>
#include <QString>
#include <QTimer>
#include <QtSerialPort/QSerialPortInfo>

struct PortInfo {
    QString portName;
    QString description;
    QString manufacturer;
    QString serialNumber;
    quint16 vendorId = 0;
    quint16 productId = 0;
    bool isVirtual = false;
    bool isAvailable = true;
};

class SerialPortEnumerator : public QObject
{
    Q_OBJECT

public:
    static SerialPortEnumerator* instance();

    QList<PortInfo> listAllPorts() const;
    QList<PortInfo> listAvailablePorts() const;
    QList<PortInfo> listVirtualPorts() const;
    QList<PortInfo> listPhysicalPorts() const;

    PortInfo portInfo(const QString& portName) const;

    void setAutoRefresh(bool enable);
    bool isAutoRefresh() const;
    void setRefreshInterval(int ms);

    bool isPortAvailable(const QString& portName) const;

signals:
    void portsChanged();
    void portAdded(const PortInfo& port);
    void portRemoved(const PortInfo& port);

private:
    explicit SerialPortEnumerator(QObject* parent = nullptr);
    ~SerialPortEnumerator() override;

    void refreshPorts();
    QList<PortInfo> fetchCurrentPorts() const;

private slots:
    void onTimer();

private:
    QTimer* m_refreshTimer = nullptr;
    QList<PortInfo> m_cachedPorts;
    bool m_autoRefresh = false;
    int m_refreshInterval = 2000;
};

#endif // SERIALPORTENUMERATOR_H
