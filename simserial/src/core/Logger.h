#ifndef LOGGER_H
#define LOGGER_H

#include <QObject>
#include <QFile>
#include <QTextStream>
#include <QMutex>
#include <QDateTime>
#include <QByteArray>

enum class LogLevel {
    Debug,
    Info,
    Warning,
    Error,
    Data
};

struct LogEntry {
    QDateTime timestamp;
    LogLevel level;
    QString portName;
    QString message;
    QByteArray rawData;
    bool isTx;
};

class Logger : public QObject
{
    Q_OBJECT

public:
    static Logger* instance();

    void setLogFile(const QString& filePath);
    void setLogToFile(bool enable);
    void setLogToConsole(bool enable);

    void log(LogLevel level, const QString& message, const QString& portName = QString());
    void logData(const QByteArray& data, const QString& portName, bool isTx);

    QList<LogEntry> getHistory() const;
    void clearHistory();

    void setMaxHistorySize(int size);

signals:
    void newLogEntry(const LogEntry& entry);
    void newDataLogged(const QByteArray& data, const QString& portName, bool isTx);

private:
    explicit Logger(QObject* parent = nullptr);
    ~Logger() override;

    void writeToFile(const LogEntry& entry);
    QString levelToString(LogLevel level) const;

private:
    QFile m_logFile;
    QTextStream m_textStream;
    bool m_logToFile = false;
    bool m_logToConsole = true;
    QList<LogEntry> m_history;
    int m_maxHistorySize = 10000;
    mutable QMutex m_mutex;
};

#endif // LOGGER_H
