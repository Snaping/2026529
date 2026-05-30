#ifndef PORTMONITORWIDGET_H
#define PORTMONITORWIDGET_H

#include <QWidget>

class QComboBox;
class QPushButton;
class QPlainTextEdit;
class QLabel;
class QCheckBox;
class QSpinBox;

class PortMonitorWidget : public QWidget
{
    Q_OBJECT

public:
    explicit PortMonitorWidget(QWidget* parent = nullptr);
    ~PortMonitorWidget() override = default;

public slots:
    void refreshPorts();

private slots:
    void onStartMonitor();
    void onStopMonitor();
    void onClear();
    void onSaveLog();
    void onPortChanged(int index);
    void updateLog(const QString& portName, const QByteArray& data, bool isTx);

private:
    void createUi();
    void setupConnections();

private:
    QComboBox* m_portCombo = nullptr;
    QPushButton* m_startBtn = nullptr;
    QPushButton* m_stopBtn = nullptr;
    QPushButton* m_clearBtn = nullptr;
    QPushButton* m_saveBtn = nullptr;
    QPlainTextEdit* m_logView = nullptr;
    QLabel* m_statusLabel = nullptr;
    QCheckBox* m_showTxCheck = nullptr;
    QCheckBox* m_showRxCheck = nullptr;
    QCheckBox* m_hexCheck = nullptr;
    QCheckBox* m_timestampCheck = nullptr;
    QSpinBox* m_bufferSizeSpin = nullptr;
};

#endif // PORTMONITORWIDGET_H
