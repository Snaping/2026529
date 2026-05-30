#include "Logger.h"
#include <QDebug>
#include <QMutexLocker>

Logger* Logger::instance()
{
    static Logger instance;
    return &instance;
}

Logger::Logger(QObject* parent)
    : QObject(parent)
{
}

Logger::~Logger()
{
    if (m_logFile.isOpen()) {
        m_logFile.close();
    }
}

void Logger::setLogFile(const QString& filePath)
{
    QMutexLocker locker(&m_mutex);
    if (m_logFile.isOpen()) {
        m_logFile.close();
    }
    m_logFile.setFileName(filePath);
    if (m_logToFile) {
        m_logFile.open(QIODevice::Append | QIODevice::Text);
        m_textStream.setDevice(&m_logFile);
    }
}

void Logger::setLogToFile(bool enable)
{
    QMutexLocker locker(&m_mutex);
    m_logToFile = enable;
    if (enable && !m_logFile.fileName().isEmpty() && !m_logFile.isOpen()) {
        m_logFile.open(QIODevice::Append | QIODevice::Text);
        m_textStream.setDevice(&m_logFile);
    } else if (!enable && m_logFile.isOpen()) {
        m_logFile.close();
    }
}

void Logger::setLogToConsole(bool enable)
{
    QMutexLocker locker(&m_mutex);
    m_logToConsole = enable;
}

void Logger::log(LogLevel level, const QString& message, const QString& portName)
{
    LogEntry entry;
    entry.timestamp = QDateTime::currentDateTime();
    entry.level = level;
    entry.portName = portName;
    entry.message = message;
    entry.isTx = false;

    {
        QMutexLocker locker(&m_mutex);
        if (m_history.size() >= m_maxHistorySize) {
            m_history.removeFirst();
        }
        m_history.append(entry);

        if (m_logToConsole) {
            QString consoleMsg = QString("[%1] [%2] %3 %4")
                .arg(entry.timestamp.toString("yyyy-MM-dd hh:mm:ss.zzz"))
                .arg(levelToString(level))
                .arg(portName.isEmpty() ? "" : QString("{%1}").arg(portName))
                .arg(message);

            switch (level) {
            case LogLevel::Debug: qDebug().noquote() << consoleMsg; break;
            case LogLevel::Info: qInfo().noquote() << consoleMsg; break;
            case LogLevel::Warning: qWarning().noquote() << consoleMsg; break;
            case LogLevel::Error: qCritical().noquote() << consoleMsg; break;
            case LogLevel::Data: qDebug().noquote() << consoleMsg; break;
            }
        }

        if (m_logToFile && m_logFile.isOpen()) {
            writeToFile(entry);
        }
    }

    emit newLogEntry(entry);
}

void Logger::logData(const QByteArray& data, const QString& portName, bool isTx)
{
    LogEntry entry;
    entry.timestamp = QDateTime::currentDateTime();
    entry.level = LogLevel::Data;
    entry.portName = portName;
    entry.rawData = data;
    entry.isTx = isTx;

    QString hexStr;
    for (int i = 0; i < data.size(); ++i) {
        hexStr += QString("%1 ").arg((quint8)data[i], 2, 16, QChar('0'));
    }
    entry.message = QString("%1: %2").arg(isTx ? "TX" : "RX", hexStr.trimmed());

    {
        QMutexLocker locker(&m_mutex);
        if (m_history.size() >= m_maxHistorySize) {
            m_history.removeFirst();
        }
        m_history.append(entry);

        if (m_logToConsole) {
            QString consoleMsg = QString("[%1] [DATA] {%2} %3")
                .arg(entry.timestamp.toString("yyyy-MM-dd hh:mm:ss.zzz"))
                .arg(portName)
                .arg(entry.message);
            qDebug().noquote() << consoleMsg;
        }

        if (m_logToFile && m_logFile.isOpen()) {
            writeToFile(entry);
        }
    }

    emit newLogEntry(entry);
    emit newDataLogged(data, portName, isTx);
}

QList<LogEntry> Logger::getHistory() const
{
    QMutexLocker locker(&m_mutex);
    return m_history;
}

void Logger::clearHistory()
{
    QMutexLocker locker(&m_mutex);
    m_history.clear();
}

void Logger::setMaxHistorySize(int size)
{
    QMutexLocker locker(&m_mutex);
    m_maxHistorySize = size;
    while (m_history.size() > m_maxHistorySize) {
        m_history.removeFirst();
    }
}

void Logger::writeToFile(const LogEntry& entry)
{
    QString line = QString("[%1] [%2] %3 %4\n")
        .arg(entry.timestamp.toString("yyyy-MM-dd hh:mm:ss.zzz"))
        .arg(levelToString(entry.level))
        .arg(entry.portName.isEmpty() ? "" : QString("{%1}").arg(entry.portName))
        .arg(entry.message);
    m_textStream << line;
    m_textStream.flush();
}

QString Logger::levelToString(LogLevel level) const
{
    switch (level) {
    case LogLevel::Debug: return "DEBUG";
    case LogLevel::Info: return "INFO";
    case LogLevel::Warning: return "WARN";
    case LogLevel::Error: return "ERROR";
    case LogLevel::Data: return "DATA";
    default: return "UNKNOWN";
    }
}
