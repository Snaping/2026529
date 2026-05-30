#ifndef VIRTUALPORTWIDGET_H
#define VIRTUALPORTWIDGET_H

#include <QWidget>

class QComboBox;
class QPushButton;
class QTableWidget;
class QLineEdit;
class QLabel;
class QGroupBox;
class QCheckBox;

class VirtualPortWidget : public QWidget
{
    Q_OBJECT

public:
    explicit VirtualPortWidget(QWidget* parent = nullptr);
    ~VirtualPortWidget() override = default;

public slots:
    void refreshPorts();

private slots:
    void onCreatePair();
    void onRemovePair();
    void onRemoveAll();
    void onSuggestPorts();
    void onBackendChanged(int index);
    void updateTable();

private:
    void createUi();
    void setupConnections();

private:
    QComboBox* m_backendCombo = nullptr;
    QLineEdit* m_portAEdit = nullptr;
    QLineEdit* m_portBEdit = nullptr;
    QPushButton* m_suggestBtn = nullptr;
    QPushButton* m_createBtn = nullptr;
    QPushButton* m_removeBtn = nullptr;
    QPushButton* m_removeAllBtn = nullptr;
    QPushButton* m_refreshBtn = nullptr;
    QTableWidget* m_pairTable = nullptr;
    QLabel* m_statusLabel = nullptr;
    QCheckBox* m_autoStartCheck = nullptr;
};

#endif // VIRTUALPORTWIDGET_H
