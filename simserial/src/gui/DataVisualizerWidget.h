#ifndef DATAVISUALIZERWIDGET_H
#define DATAVISUALIZERWIDGET_H

#include <QWidget>

class QLabel;
class QComboBox;
class QPushButton;
class QSpinBox;
class QCheckBox;
class QTimer;
class QPlainTextEdit;

class DataVisualizerWidget : public QWidget
{
    Q_OBJECT

public:
    explicit DataVisualizerWidget(QWidget* parent = nullptr);
    ~DataVisualizerWidget() override;

public slots:
    void refreshPorts();
    void clearLog();

private slots:
    void onStart();
    void onStop();
    void onClear();
    void onUpdateTimer();
    void onDataReceived(const QString& portName, const QByteArray& data, bool isTx);

private:
    void createUi();
    void setupConnections();
    void updateStatistics();

private:
    QComboBox* m_portCombo = nullptr;
    QComboBox* m_displayMode = nullptr;
    QPushButton* m_startBtn = nullptr;
    QPushButton* m_stopBtn = nullptr;
    QPushButton* m_clearBtn = nullptr;
    QLabel* m_statusLabel = nullptr;
    QCheckBox* m_rxCheck = nullptr;
    QCheckBox* m_txCheck = nullptr;
    QSpinBox* m_maxPointsSpin = nullptr;
    QTimer* m_updateTimer = nullptr;
    QPlainTextEdit* m_logView = nullptr;

    QLabel* m_rxCountLabel = nullptr;
    QLabel* m_txCountLabel = nullptr;
    QLabel* m_rxRateLabel = nullptr;
    QLabel* m_txRateLabel = nullptr;
    QLabel* m_totalLabel = nullptr;

    QVector<double> m_rxData;
    QVector<double> m_txData;
    QVector<double> m_timeData;
    qint64 m_totalRx = 0;
    qint64 m_totalTx = 0;
    qint64 m_windowRx = 0;
    qint64 m_windowTx = 0;
    bool m_isRunning = false;
    qint64 m_startTime = 0;
    qint64 m_lastUpdateTime = 0;
};

#endif // DATAVISUALIZERWIDGET_H
