#include "VirtualPortManager.h"
#include "Logger.h"
#include <QStandardPaths>
#include <QDir>
#include <QDebug>
#include <QRegularExpression>

VirtualPortManager* VirtualPortManager::instance()
{
    static VirtualPortManager instance;
    return &instance;
}

VirtualPortManager::VirtualPortManager(QObject* parent)
    : QObject(parent)
{
}

VirtualPortManager::~VirtualPortManager()
{
    removeAllPairs();
}

void VirtualPortManager::setBackend(BackendType type)
{
    m_backend = type;
    if (m_backend == BackendType::AutoDetect) {
        m_backend = checkCom0ComInstalled() ? BackendType::Com0Com : BackendType::InternalLoopback;
    }
    Logger::instance()->log(LogLevel::Info,
        QString("Virtual port backend set to: %1")
            .arg(m_backend == BackendType::Com0Com ? "com0com" : "InternalLoopback"));
}

VirtualPortManager::BackendType VirtualPortManager::backend() const
{
    return m_backend;
}

bool VirtualPortManager::createPair(const QString& portA, const QString& portB)
{
    m_lastError.clear();

    if (portA.isEmpty() || portB.isEmpty()) {
        m_lastError = "Port names cannot be empty";
        emit error(m_lastError);
        return false;
    }

    if (portA.toUpper() == portB.toUpper()) {
        m_lastError = "Port A and Port B cannot be the same";
        emit error(m_lastError);
        return false;
    }

    if (!isPortAvailable(portA)) {
        m_lastError = QString("Port %1 is already in use").arg(portA);
        emit error(m_lastError);
        return false;
    }

    if (!isPortAvailable(portB)) {
        m_lastError = QString("Port %1 is already in use").arg(portB);
        emit error(m_lastError);
        return false;
    }

    bool result = false;
    switch (m_backend) {
    case BackendType::Com0Com:
        result = createPairCom0Com(portA, portB);
        break;
    case BackendType::InternalLoopback:
    case BackendType::AutoDetect:
    default:
        result = createPairLoopback(portA, portB);
        break;
    }

    if (result) {
        VirtualPortPair pair;
        pair.portA = portA;
        pair.portB = portB;
        pair.isActive = true;
        pair.pairId = m_nextPairId++;
        emit pairCreated(pair);

        Logger::instance()->log(LogLevel::Info,
            QString("Virtual port pair created: %1 <-> %2").arg(portA, portB));
    }

    return result;
}

bool VirtualPortManager::removePair(const QString& portA, const QString& portB)
{
    m_lastError.clear();
    bool result = false;

    switch (m_backend) {
    case BackendType::Com0Com:
        result = removePairCom0Com(portA, portB);
        break;
    case BackendType::InternalLoopback:
    case BackendType::AutoDetect:
    default:
        result = removePairLoopback(portA, portB);
        break;
    }

    if (result) {
        VirtualPortPair pair;
        pair.portA = portA;
        pair.portB = portB;
        pair.isActive = false;
        emit pairRemoved(pair);

        Logger::instance()->log(LogLevel::Info,
            QString("Virtual port pair removed: %1 <-> %2").arg(portA, portB));
    }

    return result;
}

bool VirtualPortManager::removeAllPairs()
{
    QList<VirtualPortPair> pairs = listPairs();
    bool allRemoved = true;

    for (const VirtualPortPair& pair : pairs) {
        if (!removePair(pair.portA, pair.portB)) {
            allRemoved = false;
        }
    }

    return allRemoved;
}

QList<VirtualPortPair> VirtualPortManager::listPairs() const
{
    switch (m_backend) {
    case BackendType::Com0Com:
        return listPairsCom0Com();
    case BackendType::InternalLoopback:
    case BackendType::AutoDetect:
    default:
        return listPairsLoopback();
    }
}

QString VirtualPortManager::suggestPortName() const
{
    int num = 1;
    while (true) {
        QString name = QString("COM%1").arg(num);
        if (isPortAvailable(name)) {
            return name;
        }
        num++;
        if (num > 255) break;
    }
    return QString();
}

bool VirtualPortManager::isPortAvailable(const QString& portName) const
{
    if (isVirtualPort(portName)) {
        return false;
    }

    QList<VirtualPortPair> pairs = listPairs();
    for (const VirtualPortPair& pair : pairs) {
        if (pair.portA.compare(portName, Qt::CaseInsensitive) == 0 ||
            pair.portB.compare(portName, Qt::CaseInsensitive) == 0) {
            return false;
        }
    }
    return true;
}

bool VirtualPortManager::isVirtualPort(const QString& portName) const
{
    if (m_virtualPortCache.contains(portName)) {
        return m_virtualPortCache[portName];
    }

    bool isVirtual = false;
    if (m_backend == BackendType::Com0Com) {
        QList<VirtualPortPair> pairs = listPairsCom0Com();
        for (const VirtualPortPair& pair : pairs) {
            if (pair.portA.compare(portName, Qt::CaseInsensitive) == 0 ||
                pair.portB.compare(portName, Qt::CaseInsensitive) == 0) {
                isVirtual = true;
                break;
            }
        }
    } else {
        for (const VirtualPortPair& pair : m_internalPairs) {
            if (pair.portA.compare(portName, Qt::CaseInsensitive) == 0 ||
                pair.portB.compare(portName, Qt::CaseInsensitive) == 0) {
                isVirtual = true;
                break;
            }
        }
    }

    m_virtualPortCache[portName] = isVirtual;
    return isVirtual;
}

QString VirtualPortManager::lastError() const
{
    return m_lastError;
}

bool VirtualPortManager::checkCom0ComInstalled() const
{
    QStringList possiblePaths;
    possiblePaths << "C:\\Program Files\\com0com\\setupc.exe"
                  << "C:\\Program Files (x86)\\com0com\\setupc.exe"
                  << "C:\\Windows\\System32\\setupc.exe";

    for (const QString& path : possiblePaths) {
        if (QFile::exists(path)) {
            return true;
        }
    }

    QString output;
    int result = executeCommand("where setupc.exe", output);
    return result == 0 && !output.trimmed().isEmpty();
}

QString VirtualPortManager::com0ComPath() const
{
    QStringList possiblePaths;
    possiblePaths << "C:\\Program Files\\com0com\\setupc.exe"
                  << "C:\\Program Files (x86)\\com0com\\setupc.exe"
                  << "C:\\Windows\\System32\\setupc.exe";

    for (const QString& path : possiblePaths) {
        if (QFile::exists(path)) {
            return path;
        }
    }

    QString output;
    int result = executeCommand("where setupc.exe", output);
    if (result == 0 && !output.trimmed().isEmpty()) {
        return output.trimmed().split('\n').first().trimmed();
    }

    return QString();
}

bool VirtualPortManager::createPairCom0Com(const QString& portA, const QString& portB)
{
    QString toolPath = com0ComPath();
    if (toolPath.isEmpty()) {
        m_lastError = "com0com not found. Please install com0com driver.";
        emit error(m_lastError);
        return false;
    }

    QString command = QString("\"%1\" install PortName=%2 PortName=%3")
        .arg(toolPath, portA, portB);

    QString output;
    int result = executeCommand(command, output);

    if (result != 0) {
        m_lastError = QString("Failed to create pair: %1").arg(output);
        emit error(m_lastError);
        return false;
    }

    m_virtualPortCache.clear();
    return true;
}

bool VirtualPortManager::removePairCom0Com(const QString& portA, const QString& portB)
{
    Q_UNUSED(portA);
    Q_UNUSED(portB);

    QString toolPath = com0ComPath();
    if (toolPath.isEmpty()) {
        m_lastError = "com0com not found";
        emit error(m_lastError);
        return false;
    }

    QList<VirtualPortPair> pairs = listPairsCom0Com();
    for (const VirtualPortPair& pair : pairs) {
        if ((pair.portA.compare(portA, Qt::CaseInsensitive) == 0 &&
             pair.portB.compare(portB, Qt::CaseInsensitive) == 0) ||
            (pair.portA.compare(portB, Qt::CaseInsensitive) == 0 &&
             pair.portB.compare(portA, Qt::CaseInsensitive) == 0)) {

            QString command = QString("\"%1\" remove %2")
                .arg(toolPath).arg(pair.pairId);

            QString output;
            int result = executeCommand(command, output);

            if (result != 0) {
                m_lastError = QString("Failed to remove pair: %1").arg(output);
                emit error(m_lastError);
                return false;
            }

            m_virtualPortCache.clear();
            return true;
        }
    }

    m_lastError = "Pair not found";
    return false;
}

QList<VirtualPortPair> VirtualPortManager::listPairsCom0Com() const
{
    QList<VirtualPortPair> pairs;

    QString toolPath = com0ComPath();
    if (toolPath.isEmpty()) {
        return pairs;
    }

    QString command = QString("\"%1\" list").arg(toolPath);
    QString output;
    executeCommand(command, output);

    QRegularExpression regex("(\\d+)\\s+-\\s+(\\S+)\\s+(\\S+)");
    QRegularExpressionMatchIterator it = regex.globalMatch(output);

    while (it.hasNext()) {
        QRegularExpressionMatch match = it.next();
        VirtualPortPair pair;
        pair.pairId = match.captured(1).toInt();
        pair.portA = match.captured(2);
        pair.portB = match.captured(3);
        pair.isActive = true;
        pairs.append(pair);
    }

    return pairs;
}

bool VirtualPortManager::createPairLoopback(const QString& portA, const QString& portB)
{
    for (const VirtualPortPair& p : m_internalPairs) {
        if (p.portA.compare(portA, Qt::CaseInsensitive) == 0 ||
            p.portB.compare(portA, Qt::CaseInsensitive) == 0 ||
            p.portA.compare(portB, Qt::CaseInsensitive) == 0 ||
            p.portB.compare(portB, Qt::CaseInsensitive) == 0) {
            m_lastError = "One or both ports are already in use";
            emit error(m_lastError);
            return false;
        }
    }

    VirtualPortPair pair;
    pair.portA = portA;
    pair.portB = portB;
    pair.isActive = true;
    pair.pairId = m_nextPairId++;
    m_internalPairs.append(pair);

    m_virtualPortCache.clear();
    return true;
}

bool VirtualPortManager::removePairLoopback(const QString& portA, const QString& portB)
{
    for (int i = 0; i < m_internalPairs.size(); ++i) {
        const VirtualPortPair& pair = m_internalPairs[i];
        if ((pair.portA.compare(portA, Qt::CaseInsensitive) == 0 &&
             pair.portB.compare(portB, Qt::CaseInsensitive) == 0) ||
            (pair.portA.compare(portB, Qt::CaseInsensitive) == 0 &&
             pair.portB.compare(portA, Qt::CaseInsensitive) == 0)) {

            m_internalPairs.removeAt(i);
            m_virtualPortCache.clear();
            return true;
        }
    }

    m_lastError = "Pair not found";
    return false;
}

QList<VirtualPortPair> VirtualPortManager::listPairsLoopback() const
{
    return m_internalPairs;
}

int VirtualPortManager::executeCommand(const QString& command, QString& output) const
{
    QProcess process;
    process.start("cmd.exe", QStringList() << "/c" << command);
    process.waitForFinished(10000);

    output = process.readAllStandardOutput();
    QString errorOutput = process.readAllStandardError();

    if (!errorOutput.isEmpty()) {
        output += "\n" + errorOutput;
    }

    return process.exitCode();
}
