#ifndef IDATAFILTER_H
#define IDATAFILTER_H

#include "IPlugin.h"
#include <QByteArray>

enum class DataDirection {
    TX,
    RX,
    Both
};

class ISerialDataFilter : public IPlugin
{
public:
    virtual ~ISerialDataFilter() = default;

    virtual DataDirection direction() const = 0;

    virtual QByteArray filter(const QByteArray& data, const QString& portName,
                              DataDirection dir) = 0;

    virtual bool isEnabled() const = 0;
    virtual void setEnabled(bool enabled) = 0;
};

#define ISerialDataFilter_IID "com.simserial.ISerialDataFilter/1.0"
Q_DECLARE_INTERFACE(ISerialDataFilter, ISerialDataFilter_IID)

#endif // IDATAFILTER_H
