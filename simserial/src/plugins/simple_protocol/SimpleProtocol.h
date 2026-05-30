#ifndef SIMPLEPROTOCOL_H
#define SIMPLEPROTOCOL_H

#include "IProtocolParser.h"
#include <QByteArray>
#include <QMutex>

class SimpleProtocol : public QObject, public IProtocolParser
{
    Q_OBJECT
    Q_PLUGIN_METADATA(IID "com.simserial.IProtocolParser" FILE "simple_protocol.json")
    Q_INTERFACES(IPlugin IProtocolParser)

public:
    SimpleProtocol();
    ~SimpleProtocol() override;

    QString name() const override { return "SimpleProtocol"; }
    QString version() const override { return "1.0.0"; }
    QString description() const override { return "Simple frame-based protocol parser"; }
    QString author() const override { return "SimSerial Team"; }

    bool initialize(const QJsonObject& config) override;
    void shutdown() override;
    QJsonObject getConfig() const override;
    void setConfig(const QJsonObject& config) override;

    QString protocolName() const override { return "SimpleFrame"; }

    bool canParse(const QByteArray& data) override;
    ParsedResult parse(const QByteArray& data) override;
    QByteArray build(const QList<ProtocolField>& fields) override;

private:
    quint8 m_header = 0xAA;
    quint8 m_footer = 0x55;
    int m_maxFrameSize = 1024;
    QByteArray m_buffer;
    mutable QMutex m_mutex;
};

#endif // SIMPLEPROTOCOL_H
