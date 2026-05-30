#ifndef SERIALPORTCONFIG_H
#define SERIALPORTCONFIG_H

#include <QtSerialPort/QSerialPort>
#include <QString>
#include <QJsonObject>

struct SerialPortConfig {
    QString portName;
    qint32 baudRate = 9600;
    QSerialPort::DataBits dataBits = QSerialPort::Data8;
    QSerialPort::Parity parity = QSerialPort::NoParity;
    QSerialPort::StopBits stopBits = QSerialPort::OneStop;
    QSerialPort::FlowControl flowControl = QSerialPort::NoFlowControl;

    int readTimeout = 1000;
    int writeTimeout = 1000;

    QJsonObject toJson() const;
    bool fromJson(const QJsonObject& json);

    QString toString() const;
};

#endif // SERIALPORTCONFIG_H
