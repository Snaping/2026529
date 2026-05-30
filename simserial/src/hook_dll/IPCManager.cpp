#include "IPCManager.h"
#include "HookConfig.h"
#include <QDataStream>
#include <QHostAddress>
#include <QDebug>

IPCManager* IPCManager::instance()
{
    static IPCManager instance;
    return &instance;
}

IPCManager::IPCManager(QObject* parent)
    : QObject(parent)
{
    m_socket = new QTcpSocket(this);
    m_heartbeatTimer = new QTimer(this);

    connect(m_socket, &QTcpSocket::connected, this, &IPCManager::onConnected);
    connect(m_socket, &QTcpSocket::disconnected, this, &IPCManager::onDisconnected);
    connect(m_socket, &QTcpSocket::readyRead, this, &IPCManager::onReadyRead);
    connect(m_socket, QOverload<QAbstractSocket::SocketError>::of(&QAbstractSocket::error), this, &IPCManager::onError);
    connect(m_heartbeatTimer, &QTimer::timeout, this, &IPCManager::onHeartbeat);

    m_heartbeatTimer->setInterval(5000);
}

IPCManager::~IPCManager()
{
    disconnectFromHost();
}

bool IPCManager::connectToHost()
{
    if (m_connected) {
        return true;
    }

    HookConfig* config = HookConfig::instance();
    m_socket->connectToHost(config->ipcServerAddress(), config->ipcServerPort());

    return m_socket->waitForConnected(3000);
}

void IPCManager::disconnectFromHost()
{
    if (!m_connected) {
        return;
    }

    m_heartbeatTimer->stop();
    m_socket->disconnectFromHost();
    if (m_socket->state() != QAbstractSocket::UnconnectedState) {
        m_socket->waitForDisconnected(1000);
    }
    m_connected = false;
}

bool IPCManager::isConnected() const
{
    return m_connected && m_socket->state() == QAbstractSocket::ConnectedState;
}

void IPCManager::sendData(const QByteArray& data, const QString& portName, bool isTx)
{
    if (!m_connected) return;

    IPCMessage msg;
    msg.type = IPCMessage::Type::Data;
    msg.processId = HookConfig::instance()->currentProcessId();
    msg.portName = portName;
    msg.data = data;
    msg.isTx = isTx;

    sendMessage(msg);
}

void IPCManager::sendLog(const QString& message, const QString& portName)
{
    if (!m_connected) return;

    IPCMessage msg;
    msg.type = IPCMessage::Type::Log;
    msg.processId = HookConfig::instance()->currentProcessId();
    msg.portName = portName;
    msg.message = message;

    sendMessage(msg);
}

void IPCManager::sendCommand(const QString& command)
{
    if (!m_connected) return;

    IPCMessage msg;
    msg.type = IPCMessage::Type::Command;
    msg.processId = HookConfig::instance()->currentProcessId();
    msg.message = command;

    sendMessage(msg);
}

void IPCManager::onConnected()
{
    m_connected = true;
    m_heartbeatTimer->start();
    emit connected();
}

void IPCManager::onDisconnected()
{
    m_connected = false;
    m_heartbeatTimer->stop();
    emit disconnected();
}

void IPCManager::onReadyRead()
{
    m_readBuffer.append(m_socket->readAll());

    IPCMessage msg;
    while (parseMessage(m_readBuffer, msg)) {
        switch (msg.type) {
        case IPCMessage::Type::Data:
            emit dataReceived(msg.data, msg.portName, msg.isTx, msg.processId);
            break;
        case IPCMessage::Type::Command:
            emit commandReceived(msg.message, msg.data);
            break;
        case IPCMessage::Type::Config:
            break;
        case IPCMessage::Type::Heartbeat:
            break;
        case IPCMessage::Type::Log:
            break;
        }
    }
}

void IPCManager::onError(QAbstractSocket::SocketError error)
{
    Q_UNUSED(error);
    m_connected = false;
    m_heartbeatTimer->stop();
}

void IPCManager::onHeartbeat()
{
    if (!m_connected) return;

    IPCMessage msg;
    msg.type = IPCMessage::Type::Heartbeat;
    msg.processId = HookConfig::instance()->currentProcessId();
    sendMessage(msg);
}

void IPCManager::sendMessage(const IPCMessage& msg)
{
    if (!m_connected) return;

    QByteArray serialized = serializeMessage(msg);
    m_socket->write(serialized);
    m_socket->flush();
}

bool IPCManager::parseMessage(const QByteArray& data, IPCMessage& msg)
{
    if (data.size() < 8) return false;

    quint32 magic;
    quint32 length;
    QDataStream stream(data);
    stream.setByteOrder(QDataStream::LittleEndian);

    stream >> magic;
    if (magic != 0x53494D53) {
        return false;
    }

    stream >> length;
    if ((quint32)data.size() < length + 8) {
        return false;
    }

    QByteArray payload = data.mid(8, length);
    QDataStream payloadStream(payload);
    payloadStream.setByteOrder(QDataStream::LittleEndian);

    quint32 type;
    payloadStream >> type;
    msg.type = (IPCMessage::Type)type;

    quint32 processId;
    payloadStream >> processId;
    msg.processId = processId;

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

    m_readBuffer = data.mid(8 + length);
    return true;
}

QByteArray IPCManager::serializeMessage(const IPCMessage& msg)
{
    QByteArray payload;
    QDataStream payloadStream(&payload, QIODevice::WriteOnly);
    payloadStream.setByteOrder(QDataStream::LittleEndian);

    payloadStream << (quint32)msg.type;
    payloadStream << (quint32)msg.processId;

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
