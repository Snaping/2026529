#ifndef TERMINALWIDGET_H
#define TERMINALWIDGET_H

#include <QWidget>
#include <QtSerialPort/QSerialPort>
#include <QByteArray>
#include <QTimer>

class QComboBox;
class QPushButton;
class QPlainTextEdit;
class QLineEdit;
class QSpinBox;
class QCheckBox;
class QLabel;
class QGroupBox;
class QSplitter;

class TerminalWidget : public QWidget
{
    Q_OBJECT

public:
    explicit TerminalWidget(QWidget* parent = nullptr);
    ~TerminalWidget() override;

public slots:
    void refreshPorts();

private slots:
    void onOpenClicked();
    void onCloseClicked();
    void onSendClicked();
    void onClearClicked();
    void onReadyRead();
    void onError(QSerialPort::SerialPortError error);
    void onPortChanged(int index);
    void onAutoSendToggled(bool checked);
    void onAutoSendTimer();
    void onFormatChanged();

signals:
    void dataSent(const QByteArray& data);
    void dataReceived(const QByteArray& data);

private:
    void createUi();
    void setupConnections();
    void populateBaudRates();
    void updatePortList();
    void appendData(const QByteArray& data, bool isTx);
    QString formatData(const QByteArray& data, bool isTx);
    QByteArray parseInputData(const QString& input);

private:
    QSerialPort* m_serialPort = nullptr;
    QTimer* m_autoSendTimer = nullptr;

    QComboBox* m_portCombo = nullptr;
    QComboBox* m_baudRateCombo = nullptr;
    QComboBox* m_dataBitsCombo = nullptr;
    QComboBox* m_parityCombo = nullptr;
    QComboBox* m_stopBitsCombo = nullptr;
    QComboBox* m_flowControlCombo = nullptr;

    QPushButton* m_openBtn = nullptr;
    QPushButton* m_closeBtn = nullptr;
    QPushButton* m_refreshBtn = nullptr;

    QPlainTextEdit* m_receiveEdit = nullptr;
    QLineEdit* m_sendEdit = nullptr;
    QPushButton* m_sendBtn = nullptr;
    QPushButton* m_clearBtn = nullptr;

    QCheckBox* m_autoSendCheck = nullptr;
    QSpinBox* m_autoSendInterval = nullptr;
    QComboBox* m_displayFormat = nullptr;
    QComboBox* m_sendFormat = nullptr;
    QCheckBox* m_timestampCheck = nullptr;
    QCheckBox* m_showTxCheck = nullptr;

    QLabel* m_statusLabel = nullptr;

    bool m_isHexDisplay = false;
    bool m_isHexSend = false;
};

#endif // TERMINALWIDGET_H
