#ifndef LOGGINGFILTER_H
#define LOGGINGFILTER_H

#include "IDataFilter.h"
#include <QFile>
#include <QMutex>

class LoggingFilter : public QObject, public ISerialDataFilter
{
    Q_OBJECT
    Q_PLUGIN_METADATA(IID "com.simserial.ISerialDataFilter" FILE "logging_filter.json")
    Q_INTERFACES(IPlugin ISerialDataFilter)

public:
    LoggingFilter();
    ~LoggingFilter() override;

    QString name() const override { return "LoggingFilter"; }
    QString version() const override { return "1.0.0"; }
    QString description() const override { return "Logs all serial port data to file"; }
    QString author() const override { return "SimSerial Team"; }

    bool initialize(const QJsonObject& config) override;
    void shutdown() override;
    QJsonObject getConfig() const override;
    void setConfig(const QJsonObject& config) override;

    DataDirection direction() const override { return DataDirection::Both; }

    QByteArray filter(const QByteArray& data, const QString& portName,
                      DataDirection dir) override;

    bool isEnabled() const override;
    void setEnabled(bool enabled) override;

private:
    QFile m_logFile;
    QMutex m_mutex;
    bool m_enabled = true;
    bool m_logTx = true;
    bool m_logRx = true;
    bool m_logHex = false;
};

#endif // LOGGINGFILTER_H
