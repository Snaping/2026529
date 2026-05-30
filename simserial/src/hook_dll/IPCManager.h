#ifndef IPCMANAGER_H
#define IPCMANAGER_H

#include <QObject>
#include <QTcpSocket>
#include <QByteArray>
#include <QTimer>
#include <windows.h>

struct IPCMessage {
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

class IPCManager : public QObject
{
    Q_OBJECT

public:
    static IPCManager* instance();

    bool connectToHost();
    void disconnectFromHost();
    bool isConnected() const;

    void sendData(const QByteArray& data, const QString& portName, bool isTx);
    void sendLog(const QString& message, const QString& portName = QString());
    void sendCommand(const QString& command);

signals:
    void connected();
    void disconnected();
    void dataReceived(const QByteArray& data, const QString& portName, bool isTx, DWORD processId);
    void commandReceived(const QString& command, const QByteArray& data);

private slots:
    void onConnected();
    void onDisconnected();
    void onReadyRead();
    void onError(QAbstractSocket::SocketError error);
    void onHeartbeat();

private:
    explicit IPCManager(QObject* parent = nullptr);
    ~IPCManager() override;

    void sendMessage(const IPCMessage& msg);
    bool parseMessage(const QByteArray& data, IPCMessage& msg);
    QByteArray serializeMessage(const IPCMessage& msg);

private:
    QTcpSocket* m_socket = nullptr;
    QTimer* m_heartbeatTimer = nullptr;
    bool m_connected = false;
    QByteArray m_readBuffer;
};

#endif // IPCMANAGER_H
