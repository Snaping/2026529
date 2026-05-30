#pragma once

#include "HardwareInfo.h"
#include <string>
#include <fstream>

enum class ExportFormat {
    TXT,
    JSON,
    XML
};

class ExportManager {
public:
    static bool Export(const AllHardwareInfo& info, const std::wstring& filePath, ExportFormat format);

private:
    static bool ExportTXT(const AllHardwareInfo& info, const std::wstring& filePath);
    static bool ExportJSON(const AllHardwareInfo& info, const std::wstring& filePath);
    static bool ExportXML(const AllHardwareInfo& info, const std::wstring& filePath);

    static std::wstring EscapeXML(const std::wstring& str);
    static std::string EscapeJSON(const std::wstring& str);
    static std::string WStringToUTF8(const std::wstring& wstr);
};
