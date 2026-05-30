#include "SerialPortConfig.h"

QJsonObject SerialPortConfig::toJson() const
{
    QJsonObject json;
    json["portName"] = portName;
    json["baudRate"] = (int)baudRate;
    json["dataBits"] = (int)dataBits;
    json["parity"] = (int)parity;
    json["stopBits"] = (int)stopBits;
    json["flowControl"] = (int)flowControl;
    json["readTimeout"] = readTimeout;
    json["writeTimeout"] = writeTimeout;
    return json;
}

bool SerialPortConfig::fromJson(const QJsonObject& json)
{
    if (json.contains("portName")) portName = json["portName"].toString();
    if (json.contains("baudRate")) baudRate = json["baudRate"].toInt();
    if (json.contains("dataBits")) dataBits = (QSerialPort::DataBits)json["dataBits"].toInt();
    if (json.contains("parity")) parity = (QSerialPort::Parity)json["parity"].toInt();
    if (json.contains("stopBits")) stopBits = (QSerialPort::StopBits)json["stopBits"].toInt();
    if (json.contains("flowControl")) flowControl = (QSerialPort::FlowControl)json["flowControl"].toInt();
    if (json.contains("readTimeout")) readTimeout = json["readTimeout"].toInt();
    if (json.contains("writeTimeout")) writeTimeout = json["writeTimeout"].toInt();
    return true;
}

QString SerialPortConfig::toString() const
{
    QString parityStr;
    switch (parity) {
    case QSerialPort::NoParity: parityStr = "N"; break;
    case QSerialPort::EvenParity: parityStr = "E"; break;
    case QSerialPort::OddParity: parityStr = "O"; break;
    case QSerialPort::MarkParity: parityStr = "M"; break;
    case QSerialPort::SpaceParity: parityStr = "S"; break;
    default: parityStr = "?";
    }

    QString stopBitsStr;
    switch (stopBits) {
    case QSerialPort::OneStop: stopBitsStr = "1"; break;
    case QSerialPort::OneAndHalfStop: stopBitsStr = "1.5"; break;
    case QSerialPort::TwoStop: stopBitsStr = "2"; break;
    default: stopBitsStr = "?";
    }

    return QString("%1 @ %2 %3%4%5")
        .arg(portName)
        .arg(baudRate)
        .arg((int)dataBits)
        .arg(parityStr)
        .arg(stopBitsStr);
}
