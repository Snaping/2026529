#ifndef VIRTUALPORTMANAGER_H
#define VIRTUALPORTMANAGER_H

#include <QObject>
#include <QList>
#include <QString>
#include <QProcess>
#include <QPair>
#include <QMap>

struct VirtualPortPair {
    QString portA;
    QString portB;
    bool isActive;
    int pairId;
};

class VirtualPortManager : public QObject
{
    Q_OBJECT

public:
    enum class BackendType {
        Com0Com,
        InternalLoopback,
        AutoDetect
    };

    static VirtualPortManager* instance();

    void setBackend(BackendType type);
    BackendType backend() const;

    bool createPair(const QString& portA, const QString& portB);
    bool removePair(const QString& portA, const QString& portB);
    bool removeAllPairs();

    QList<VirtualPortPair> listPairs() const;

    QString suggestPortName() const;

    bool isPortAvailable(const QString& portName) const;
    bool isVirtualPort(const QString& portName) const;

    QString lastError() const;

    bool checkCom0ComInstalled() const;
    QString com0ComPath() const;

signals:
    void pairCreated(const VirtualPortPair& pair);
    void pairRemoved(const VirtualPortPair& pair);
    void error(const QString& message);

private:
    explicit VirtualPortManager(QObject* parent = nullptr);
    ~VirtualPortManager() override;

    bool createPairCom0Com(const QString& portA, const QString& portB);
    bool removePairCom0Com(const QString& portA, const QString& portB);
    QList<VirtualPortPair> listPairsCom0Com() const;

    bool createPairLoopback(const QString& portA, const QString& portB);
    bool removePairLoopback(const QString& portA, const QString& portB);
    QList<VirtualPortPair> listPairsLoopback() const;

    int executeCommand(const QString& command, QString& output) const;

private:
    BackendType m_backend = BackendType::InternalLoopback;
    QString m_lastError;
    QList<VirtualPortPair> m_internalPairs;
    int m_nextPairId = 1;
    mutable QMap<QString, bool> m_virtualPortCache;
};

#endif // VIRTUALPORTMANAGER_H
