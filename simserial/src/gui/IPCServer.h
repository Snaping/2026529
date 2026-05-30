#ifndef IPCSERVER_H
#define IPCSERVER_H

#include <QObject>
#include <QTcpServer>
#include <QTcpSocket>
#include <QMap>
#include <QByteArray>
#include <windows.h>

struct IPCMessage2 {
    enum class Type {
        Data,
        Log,
        Config,
        Command,
        Heartbeat
    };

    Type type;
    DWORD processId = 0;
    QString portName;
    QByteArray data;
    bool isTx = false;
    QString message;
};

class IPCServer : public QObject
{
    Q_OBJECT

public:
    static IPCServer* instance();

    bool start(quint16 port = 55555);
    void stop();
    bool isRunning() const;

    quint16 serverPort() const;

    QList<QTcpSocket*> clients() const;

    void sendCommandToAll(const QString& command, const QByteArray& data = QByteArray());
    void sendCommandToProcess(DWORD processId, const QString& command, const QByteArray& data = QByteArray());

signals:
    void clientConnected(DWORD processId);
    void clientDisconnected(DWORD processId);
    void dataReceived(const QByteArray& data, const QString& portName, bool isTx, DWORD processId);
    void logReceived(const QString& message, const QString& portName, DWORD processId);
    void commandReceived(const QString& command, const QByteArray& data, DWORD processId);

private slots:
    void onNewConnection();
    void onDisconnected();
    void onReadyRead();
    void onError(QAbstractSocket::SocketError error);

private:
    explicit IPCServer(QObject* parent = nullptr);
    ~IPCServer() override;

    bool parseMessage(const QByteArray& data, IPCMessage2& msg, QByteArray& remaining);
    QByteArray serializeMessage(const IPCMessage2& msg);

private:
    QTcpServer* m_server = nullptr;
    QMap<QTcpSocket*, DWORD> m_clients;
    QMap<QTcpSocket*, QByteArray> m_readBuffers;
    quint16 m_port = 55555;
    bool m_running = false;
};

#endif // IPCSERVER_H
