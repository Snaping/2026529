#include "LoggingFilter.h"
#include <QDateTime>
#include <QTextStream>
#include <QDir>

LoggingFilter::LoggingFilter() = default;

LoggingFilter::~LoggingFilter()
{
    shutdown();
}

bool LoggingFilter::initialize(const QJsonObject& config)
{
    setConfig(config);

    QString logDir = QDir::currentPath() + "/logs";
    QDir().mkpath(logDir);
    QString fileName = QString("%1/serial_data_%2.log")
        .arg(logDir, QDateTime::currentDateTime().toString("yyyyMMdd_hhmmss"));

    m_logFile.setFileName(fileName);
    if (!m_logFile.open(QIODevice::WriteOnly | QIODevice::Text | QIODevice::Append)) {
        return false;
    }

    QTextStream out(&m_logFile);
    out << "=== LoggingFilter started ===" << endl;
    out << "Started at: " << QDateTime::currentDateTime().toString("yyyy-MM-dd HH:mm:ss") << endl;
    out.flush();

    return true;
}

void LoggingFilter::shutdown()
{
    if (m_logFile.isOpen()) {
        QTextStream out(&m_logFile);
        out << "=== LoggingFilter stopped ===" << endl;
        out << "Stopped at: " << QDateTime::currentDateTime().toString("yyyy-MM-dd HH:mm:ss") << endl;
        out.flush();
        m_logFile.close();
    }
}

QJsonObject LoggingFilter::getConfig() const
{
    QJsonObject config;
    config["logTx"] = m_logTx;
    config["logRx"] = m_logRx;
    config["logHex"] = m_logHex;
    return config;
}

void LoggingFilter::setConfig(const QJsonObject& config)
{
    if (config.contains("logTx")) m_logTx = config["logTx"].toBool();
    if (config.contains("logRx")) m_logRx = config["logRx"].toBool();
    if (config.contains("logHex")) m_logHex = config["logHex"].toBool();
}

QByteArray LoggingFilter::filter(const QByteArray& data, const QString& portName,
                                  DataDirection dir)
{
    if (!m_enabled) {
        return data;
    }

    if ((dir == DataDirection::TX && !m_logTx) ||
        (dir == DataDirection::RX && !m_logRx)) {
        return data;
    }

    QMutexLocker locker(&m_mutex);

    if (!m_logFile.isOpen()) {
        return data;
    }

    QTextStream out(&m_logFile);
    QString timestamp = QDateTime::currentDateTime().toString("yyyy-MM-dd HH:mm:ss.zzz");
    QString dirStr = (dir == DataDirection::TX) ? "TX" : "RX";

    out << QString("[%1] [%2] [%3] %4 bytes")
           .arg(timestamp, portName, dirStr).arg(data.size());

    if (m_logHex) {
        QString hex;
        for (int i = 0; i < data.size(); ++i) {
            hex += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
        }
        out << " | " << hex.trimmed();
    } else {
        out << " | " << QString::fromUtf8(data);
    }

    out << endl;
    out.flush();

    return data;
}

bool LoggingFilter::isEnabled() const
{
    return m_enabled;
}

void LoggingFilter::setEnabled(bool enabled)
{
    m_enabled = enabled;
}
