#include "IPCServer.h"
#include "Logger.h"
#include <QDataStream>
#include <QHostAddress>
#include <QDebug>

IPCServer* IPCServer::instance()
{
    static IPCServer instance;
    return &instance;
}

IPCServer::IPCServer(QObject* parent)
    : QObject(parent)
{
    m_server = new QTcpServer(this);
    connect(m_server, &QTcpServer::newConnection, this, &IPCServer::onNewConnection);
}

IPCServer::~IPCServer()
{
    stop();
}

bool IPCServer::start(quint16 port)
{
    if (m_running) {
        return true;
    }

    m_port = port;
    if (!m_server->listen(QHostAddress::LocalHost, port)) {
        Logger::instance()->log(LogLevel::Error,
            QString("Failed to start IPC server on port %1: %2").arg(port).arg(m_server->errorString()));
        return false;
    }

    m_running = true;
    Logger::instance()->log(LogLevel::Info,
        QString("IPC server started on port %1").arg(port));
    return true;
}

void IPCServer::stop()
{
    if (!m_running) {
        return;
    }

    for (QTcpSocket* socket : m_clients.keys()) {
        socket->disconnectFromHost();
        socket->close();
    }
    m_clients.clear();
    m_readBuffers.clear();

    m_server->close();
    m_running = false;

    Logger::instance()->log(LogLevel::Info, "IPC server stopped");
}

bool IPCServer::isRunning() const
{
    return m_running;
}

quint16 IPCServer::serverPort() const
{
    return m_port;
}

QList<QTcpSocket*> IPCServer::clients() const
{
    return m_clients.keys();
}

void IPCServer::sendCommandToAll(const QString& command, const QByteArray& data)
{
    IPCMessage2 msg;
    msg.type = IPCMessage2::Type::Command;
    msg.processId = GetCurrentProcessId();
    msg.message = command;
    msg.data = data;

    QByteArray serialized = serializeMessage(msg);
    for (QTcpSocket* socket : m_clients.keys()) {
        socket->write(serialized);
        socket->flush();
    }
}

void IPCServer::sendCommandToProcess(DWORD processId, const QString& command, const QByteArray& data)
{
    IPCMessage2 msg;
    msg.type = IPCMessage2::Type::Command;
    msg.processId = processId;
    msg.message = command;
    msg.data = data;

    QByteArray serialized = serializeMessage(msg);
    for (auto it = m_clients.begin(); it != m_clients.end(); ++it) {
        if (it.value() == processId) {
            it.key()->write(serialized);
            it.key()->flush();
            break;
        }
    }
}

void IPCServer::onNewConnection()
{
    while (m_server->hasPendingConnections()) {
        QTcpSocket* socket = m_server->nextPendingConnection();
        DWORD pid = 0;

        m_clients[socket] = pid;
        m_readBuffers[socket] = QByteArray();

        connect(socket, &QTcpSocket::disconnected, this, &IPCServer::onDisconnected);
        connect(socket, &QTcpSocket::readyRead, this, &IPCServer::onReadyRead);
        connect(socket, QOverload<QAbstractSocket::SocketError>::of(&QAbstractSocket::error), this, &IPCServer::onError);

        Logger::instance()->log(LogLevel::Info,
            QString("IPC client connected: %1").arg(socket->peerAddress().toString()));
    }
}

void IPCServer::onDisconnected()
{
    QTcpSocket* socket = qobject_cast<QTcpSocket*>(sender());
    if (!socket) return;

    DWORD pid = m_clients.value(socket, 0);
    if (pid != 0) {
        emit clientDisconnected(pid);
        Logger::instance()->log(LogLevel::Info,
            QString("IPC client disconnected: PID %1").arg(pid));
    }

    m_clients.remove(socket);
    m_readBuffers.remove(socket);
    socket->deleteLater();
}

void IPCServer::onReadyRead()
{
    QTcpSocket* socket = qobject_cast<QTcpSocket*>(sender());
    if (!socket) return;

    m_readBuffers[socket].append(socket->readAll());

    IPCMessage2 msg;
    QByteArray remaining;
    while (parseMessage(m_readBuffers[socket], msg, remaining)) {
        m_readBuffers[socket] = remaining;

        if (m_clients[socket] == 0 && msg.processId != 0) {
            m_clients[socket] = msg.processId;
            emit clientConnected(msg.processId);
            Logger::instance()->log(LogLevel::Info,
                QString("IPC client registered: PID %1").arg(msg.processId));
        }

        switch (msg.type) {
        case IPCMessage2::Type::Data:
            emit dataReceived(msg.data, msg.portName, msg.isTx, msg.processId);
            Logger::instance()->logData(msg.data, msg.portName, msg.isTx);
            break;
        case IPCMessage2::Type::Log:
            emit logReceived(msg.message, msg.portName, msg.processId);
            Logger::instance()->log(LogLevel::Info, msg.message, msg.portName);
            break;
        case IPCMessage2::Type::Command:
            emit commandReceived(msg.message, msg.data, msg.processId);
            break;
        case IPCMessage2::Type::Heartbeat:
            break;
        case IPCMessage2::Type::Config:
            break;
        }
    }
}

void IPCServer::onError(QAbstractSocket::SocketError error)
{
    Q_UNUSED(error);
    QTcpSocket* socket = qobject_cast<QTcpSocket*>(sender());
    if (!socket) return;

    Logger::instance()->log(LogLevel::Warning,
        QString("IPC socket error: %1").arg(socket->errorString()));
}

bool IPCServer::parseMessage(const QByteArray& data, IPCMessage2& msg, QByteArray& remaining)
{
    if (data.size() < 8) return false;

    quint32 magic;
    quint32 length;
    QDataStream stream(data);
    stream.setByteOrder(QDataStream::LittleEndian);

    stream >> magic;
    if (magic != 0x53494D53) {
        remaining = data.mid(1);
        return false;
    }

    stream >> length;
    if ((quint32)data.size() < length + 8) {
        remaining = data;
        return false;
    }

    QByteArray payload = data.mid(8, length);
    QDataStream payloadStream(payload);
    payloadStream.setByteOrder(QDataStream::LittleEndian);

    quint32 type;
    payloadStream >> type;
    msg.type = (IPCMessage2::Type)type;

    payloadStream >> msg.processId;

    quint16 portNameLen;
    payloadStream >> portNameLen;
    QByteArray portNameBytes;
    portNameBytes.resize(portNameLen * 2);
    payloadStream.readRawData(portNameBytes.data(), portNameLen * 2);
    msg.portName = QString::fromUtf16((ushort*)portNameBytes.data(), portNameLen);

    payloadStream >> msg.isTx;

    quint32 dataLen;
    payloadStream >> dataLen;
    msg.data.resize(dataLen);
    payloadStream.readRawData(msg.data.data(), dataLen);

    quint16 msgLen;
    payloadStream >> msgLen;
    QByteArray msgBytes;
    msgBytes.resize(msgLen * 2);
    payloadStream.readRawData(msgBytes.data(), msgLen * 2);
    msg.message = QString::fromUtf16((ushort*)msgBytes.data(), msgLen);

    remaining = data.mid(8 + length);
    return true;
}

QByteArray IPCServer::serializeMessage(const IPCMessage2& msg)
{
    QByteArray payload;
    QDataStream payloadStream(&payload, QIODevice::WriteOnly);
    payloadStream.setByteOrder(QDataStream::LittleEndian);

    payloadStream << (quint32)msg.type;
    payloadStream << msg.processId;

    QString portName = msg.portName.isNull() ? "" : msg.portName;
    payloadStream << (quint16)portName.length();
    payloadStream.writeRawData((const char*)portName.utf16(), portName.length() * 2);

    payloadStream << msg.isTx;

    payloadStream << (quint32)msg.data.size();
    payloadStream.writeRawData(msg.data.constData(), msg.data.size());

    QString message = msg.message.isNull() ? "" : msg.message;
    payloadStream << (quint16)message.length();
    payloadStream.writeRawData((const char*)message.utf16(), message.length() * 2);

    QByteArray result;
    QDataStream stream(&result, QIODevice::WriteOnly);
    stream.setByteOrder(QDataStream::LittleEndian);
    stream << (quint32)0x53494D53;
    stream << (quint32)payload.size();
    result.append(payload);

    return result;
}
