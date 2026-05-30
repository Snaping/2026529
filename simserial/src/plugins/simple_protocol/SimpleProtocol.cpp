#include "SimpleProtocol.h"
#include <QDataStream>

SimpleProtocol::SimpleProtocol() = default;

SimpleProtocol::~SimpleProtocol() = default;

bool SimpleProtocol::initialize(const QJsonObject& config)
{
    setConfig(config);
    m_buffer.clear();
    return true;
}

void SimpleProtocol::shutdown()
{
    m_buffer.clear();
}

QJsonObject SimpleProtocol::getConfig() const
{
    QJsonObject config;
    config["header"] = m_header;
    config["footer"] = m_footer;
    config["maxFrameSize"] = m_maxFrameSize;
    return config;
}

void SimpleProtocol::setConfig(const QJsonObject& config)
{
    if (config.contains("header")) m_header = (quint8)config["header"].toInt();
    if (config.contains("footer")) m_footer = (quint8)config["footer"].toInt();
    if (config.contains("maxFrameSize")) m_maxFrameSize = config["maxFrameSize"].toInt();
}

bool SimpleProtocol::canParse(const QByteArray& data)
{
    if (data.size() < 4) return false;
    return (quint8)data[0] == m_header && (quint8)data[data.size() - 1] == m_footer;
}

ParsedResult SimpleProtocol::parse(const QByteArray& data)
{
    QMutexLocker locker(&m_mutex);

    m_buffer.append(data);

    while (m_buffer.size() >= 4) {
        int headerPos = m_buffer.indexOf((char)m_header);
        if (headerPos < 0) {
            m_buffer.clear();
            break;
        }

        if (headerPos > 0) {
            m_buffer = m_buffer.mid(headerPos);
        }

        int footerPos = m_buffer.indexOf((char)m_footer, 1);
        if (footerPos < 0) {
            if (m_buffer.size() > m_maxFrameSize) {
                m_buffer.clear();
            }
            break;
        }

        if (footerPos > m_maxFrameSize) {
            m_buffer = m_buffer.mid(1);
            continue;
        }

        QByteArray frame = m_buffer.left(footerPos + 1);
        m_buffer = m_buffer.mid(footerPos + 1);

        if (frame.size() >= 4) {
            ParsedResult result;
            result.valid = true;
            result.protocolName = "SimpleFrame";
            result.rawData = frame;

            QByteArray payload = frame.mid(1, frame.size() - 2);
            result.summary = QString("Frame: %1 bytes, payload: %2 bytes")
                .arg(frame.size()).arg(payload.size());

            ProtocolField headerField;
            headerField.name = "Header";
            headerField.value = QString("0x%1").arg(m_header, 2, 16, QChar('0'));
            headerField.description = "Frame header byte";
            headerField.offset = 0;
            headerField.length = 1;
            result.fields.append(headerField);

            ProtocolField payloadField;
            payloadField.name = "Payload";
            payloadField.value = QString::fromUtf8(payload);
            payloadField.description = "Frame payload data";
            payloadField.offset = 1;
            payloadField.length = payload.size();
            result.fields.append(payloadField);

            ProtocolField footerField;
            footerField.name = "Footer";
            footerField.value = QString("0x%1").arg(m_footer, 2, 16, QChar('0'));
            footerField.description = "Frame footer byte";
            footerField.offset = frame.size() - 1;
            footerField.length = 1;
            result.fields.append(footerField);

            return result;
        }
    }

    return ParsedResult();
}

QByteArray SimpleProtocol::build(const QList<ProtocolField>& fields)
{
    QByteArray frame;
    frame.append((char)m_header);

    for (const ProtocolField& field : fields) {
        if (field.name == "Payload") {
            frame.append(field.value.toUtf8());
        }
    }

    frame.append((char)m_footer);
    return frame;
}
