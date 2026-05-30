#ifndef PORTCONFIGDIALOG_H
#define PORTCONFIGDIALOG_H

#include <QDialog>
#include "SerialPortConfig.h"

class QComboBox;
class QSpinBox;
class QDialogButtonBox;
class QGroupBox;

class PortConfigDialog : public QDialog
{
    Q_OBJECT

public:
    explicit PortConfigDialog(QWidget* parent = nullptr);
    ~PortConfigDialog() override = default;

    void setConfig(const SerialPortConfig& config);
    SerialPortConfig config() const;

private:
    void createUi();
    void setupConnections();

private:
    QComboBox* m_baudRateCombo = nullptr;
    QComboBox* m_dataBitsCombo = nullptr;
    QComboBox* m_parityCombo = nullptr;
    QComboBox* m_stopBitsCombo = nullptr;
    QComboBox* m_flowControlCombo = nullptr;
    QSpinBox* m_readTimeoutSpin = nullptr;
    QSpinBox* m_writeTimeoutSpin = nullptr;
    QDialogButtonBox* m_buttonBox = nullptr;
};

#endif // PORTCONFIGDIALOG_H
