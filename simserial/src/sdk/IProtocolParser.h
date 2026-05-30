#ifndef IPROTOCOLPARSER_H
#define IPROTOCOLPARSER_H

#include "IPlugin.h"
#include <QByteArray>
#include <QString>
#include <QList>

struct ProtocolField {
    QString name;
    QString value;
    QString description;
    int offset;
    int length;
};

class ParsedResult {
public:
    bool valid = false;
    QString protocolName;
    QString summary;
    QList<ProtocolField> fields;
    QByteArray rawData;
};

class IProtocolParser : public IPlugin
{
public:
    virtual ~IProtocolParser() = default;

    virtual QString protocolName() const = 0;

    virtual bool canParse(const QByteArray& data) = 0;

    virtual ParsedResult parse(const QByteArray& data) = 0;

    virtual QByteArray build(const QList<ProtocolField>& fields) = 0;
};

#define IProtocolParser_IID "com.simserial.IProtocolParser/1.0"
Q_DECLARE_INTERFACE(IProtocolParser, IProtocolParser_IID)

#endif // IPROTOCOLPARSER_H
