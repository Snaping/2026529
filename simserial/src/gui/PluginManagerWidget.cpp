#include "PluginManagerWidget.h"
#include "PluginManager.h"
#include "IPlugin.h"
#include "IDataFilter.h"
#include "IProtocolParser.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGroupBox>
#include <QLabel>
#include <QHeaderView>
#include <QMessageBox>
#include <QTableWidgetItem>
#include <QFileDialog>
#include <QJsonObject>
#include <QJsonDocument>

PluginManagerWidget::PluginManagerWidget(QWidget* parent)
    : QWidget(parent)
{
    createUi();
    setupConnections();
    refreshPlugins();
}

void PluginManagerWidget::createUi()
{
    QVBoxLayout* mainLayout = new QVBoxLayout(this);

    QGroupBox* loadGroup = new QGroupBox("Load Plugin", this);
    QHBoxLayout* loadLayout = new QHBoxLayout(loadGroup);
    loadLayout->addWidget(new QLabel("Plugin Path:"));
    m_pluginPathEdit = new QLineEdit(this);
    m_pluginPathEdit->setPlaceholderText("Select plugin DLL file...");
    loadLayout->addWidget(m_pluginPathEdit);
    m_loadBtn = new QPushButton("Browse...", this);
    loadLayout->addWidget(m_loadBtn);
    m_defaultBtn = new QPushButton("Load Built-in", this);
    loadLayout->addWidget(m_defaultBtn);
    m_autoLoadCheck = new QCheckBox("Auto-load on startup", this);
    m_autoLoadCheck->setChecked(true);
    loadLayout->addWidget(m_autoLoadCheck);
    mainLayout->addWidget(loadGroup);

    QHBoxLayout* btnLayout = new QHBoxLayout();
    m_unloadBtn = new QPushButton("Unload Selected", this);
    m_configureBtn = new QPushButton("Configure", this);
    m_refreshBtn = new QPushButton("Refresh", this);
    btnLayout->addWidget(m_unloadBtn);
    btnLayout->addWidget(m_configureBtn);
    btnLayout->addStretch();
    btnLayout->addWidget(m_refreshBtn);
    mainLayout->addLayout(btnLayout);

    m_pluginTable = new QTableWidget(this);
    m_pluginTable->setColumnCount(5);
    m_pluginTable->setHorizontalHeaderLabels({"Name", "Version", "Type", "Loaded", "Path"});
    m_pluginTable->horizontalHeader()->setStretchLastSection(true);
    m_pluginTable->setSelectionBehavior(QAbstractItemView::SelectRows);
    m_pluginTable->setSelectionMode(QAbstractItemView::SingleSelection);
    m_pluginTable->setEditTriggers(QAbstractItemView::NoEditTriggers);
    mainLayout->addWidget(m_pluginTable, 1);

    m_pluginInfo = new QTextEdit(this);
    m_pluginInfo->setReadOnly(true);
    m_pluginInfo->setMaximumHeight(100);
    mainLayout->addWidget(m_pluginInfo);

    m_statusLabel = new QLabel("Ready", this);
    mainLayout->addWidget(m_statusLabel);
}

void PluginManagerWidget::setupConnections()
{
    connect(m_loadBtn, &QPushButton::clicked, this, &PluginManagerWidget::onLoadPlugin);
    connect(m_unloadBtn, &QPushButton::clicked, this, &PluginManagerWidget::onUnloadPlugin);
    connect(m_defaultBtn, &QPushButton::clicked, this, &PluginManagerWidget::onLoadDefault);
    connect(m_configureBtn, &QPushButton::clicked, this, &PluginManagerWidget::onConfigurePlugin);
    connect(m_refreshBtn, &QPushButton::clicked, this, &PluginManagerWidget::refreshPlugins);
    connect(m_pluginTable, &QTableWidget::itemSelectionChanged, [this]() {
        int row = m_pluginTable->currentRow();
        if (row >= 0) {
            QString name = m_pluginTable->item(row, 0)->text();
            IPlugin* plugin = PluginManager::instance()->plugin(name);
            if (plugin) {
                QJsonObject info;
                info["name"] = plugin->name();
                info["version"] = plugin->version();
                info["description"] = plugin->description();
                info["author"] = plugin->author();
                m_pluginInfo->setText(QJsonDocument(info).toJson(QJsonDocument::Indented));
            }
        }
    });
}

void PluginManagerWidget::refreshPlugins()
{
    QStringList plugins = PluginManager::instance()->loadedPlugins();
    m_pluginTable->setRowCount(plugins.size());

    for (int i = 0; i < plugins.size(); ++i) {
        IPlugin* plugin = PluginManager::instance()->plugin(plugins[i]);
        if (plugin) {
            m_pluginTable->setItem(i, 0, new QTableWidgetItem(plugin->name()));
            m_pluginTable->setItem(i, 1, new QTableWidgetItem(plugin->version()));
            QString type;
            if (dynamic_cast<ISerialDataFilter*>(plugin)) type = "Data Filter";
            else if (dynamic_cast<IProtocolParser*>(plugin)) type = "Protocol Parser";
            else type = "Generic";
            m_pluginTable->setItem(i, 2, new QTableWidgetItem(type));
            QTableWidgetItem* loadedItem = new QTableWidgetItem("Yes");
            loadedItem->setForeground(QColor(Qt::darkGreen));
            m_pluginTable->setItem(i, 3, loadedItem);
            m_pluginTable->setItem(i, 4, new QTableWidgetItem(PluginManager::instance()->pluginPath(plugins[i])));
        }
    }

    m_pluginTable->resizeColumnsToContents();
    m_statusLabel->setText(QString("%1 plugins loaded").arg(plugins.size()));
}

void PluginManagerWidget::onLoadPlugin()
{
    QString fileName = QFileDialog::getOpenFileName(this, "Load Plugin",
        QApplication::applicationDirPath() + "/plugins",
        "Plugin Files (*.dll);;All Files (*)");

    if (!fileName.isEmpty()) {
        m_pluginPathEdit->setText(fileName);
        if (PluginManager::instance()->loadPlugin(fileName)) {
            m_statusLabel->setText(QString("Loaded: %1").arg(fileName));
            refreshPlugins();
        } else {
            QMessageBox::critical(this, "Error",
                QString("Failed to load plugin: %1").arg(PluginManager::instance()->lastError()));
        }
    }
}

void PluginManagerWidget::onUnloadPlugin()
{
    int row = m_pluginTable->currentRow();
    if (row < 0) {
        QMessageBox::information(this, "Info", "Please select a plugin to unload");
        return;
    }

    QString name = m_pluginTable->item(row, 0)->text();
    if (PluginManager::instance()->unloadPlugin(name)) {
        m_statusLabel->setText(QString("Unloaded: %1").arg(name));
        refreshPlugins();
    } else {
        QMessageBox::critical(this, "Error", "Failed to unload plugin");
    }
}

void PluginManagerWidget::onLoadDefault()
{
    QString pluginDir = QApplication::applicationDirPath() + "/plugins";
    int count = PluginManager::instance()->loadAllPlugins(pluginDir);
    m_statusLabel->setText(QString("Loaded %1 built-in plugins").arg(count));
    refreshPlugins();
}

void PluginManagerWidget::onConfigurePlugin()
{
    int row = m_pluginTable->currentRow();
    if (row < 0) {
        QMessageBox::information(this, "Info", "Please select a plugin to configure");
        return;
    }

    QString name = m_pluginTable->item(row, 0)->text();
    IPlugin* plugin = PluginManager::instance()->plugin(name);
    if (plugin) {
        QMessageBox::information(this, "Configure",
            QString("Config dialog for '%1' would appear here").arg(name));
    } else {
        QMessageBox::information(this, "Info", "Plugin not found");
    }
}
