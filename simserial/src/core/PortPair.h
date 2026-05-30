#ifndef PORTPAIR_H
#define PORTPAIR_H

#include <QObject>
#include <QtSerialPort/QSerialPort>
#include <QTimer>
#include "SerialPortConfig.h"
#include "IDataFilter.h"

class PortPair : public QObject
{
    Q_OBJECT

public:
    explicit PortPair(QObject* parent = nullptr);
    ~PortPair() override;

    void setPortA(const SerialPortConfig& config);
    void setPortB(const SerialPortConfig& config);

    SerialPortConfig portAConfig() const;
    SerialPortConfig portBConfig() const;

    bool open();
    void close();
    bool isOpen() const;

    QString pairName() const;
    void setPairName(const QString& name);

    void addFilter(ISerialDataFilter* filter);
    void removeFilter(ISerialDataFilter* filter);
    QList<ISerialDataFilter*> filters() const;

    bool sendToA(const QByteArray& data);
    bool sendToB(const QByteArray& data);

signals:
    void dataReceived(const QByteArray& data, const QString& fromPort, const QString& toPort);
    void portError(const QString& portName, const QString& error);
    void pairOpened();
    void pairClosed();

private slots:
    void onPortAReadyRead();
    void onPortBReadyRead();
    void onPortAError(QSerialPort::SerialPortError error);
    void onPortBError(QSerialPort::SerialPortError error);

private:
    QByteArray applyFilters(const QByteArray& data, const QString& portName, DataDirection dir);

private:
    QSerialPort* m_portA = nullptr;
    QSerialPort* m_portB = nullptr;
    SerialPortConfig m_configA;
    SerialPortConfig m_configB;
    QString m_pairName;
    QList<ISerialDataFilter*> m_filters;
    bool m_isOpen = false;
};

#endif // PORTPAIR_H
