#include "HardwareInfo.h"
#include <sstream>
#include <iomanip>

static std::wstring ConvertWMITime(const std::wstring& wmiTime) {
    if (wmiTime.length() < 14) return wmiTime;
    std::wostringstream oss;
    oss << wmiTime.substr(0, 4) << L"-"
        << wmiTime.substr(4, 2) << L"-"
        << wmiTime.substr(6, 2) << L" "
        << wmiTime.substr(8, 2) << L":"
        << wmiTime.substr(10, 2) << L":"
        << wmiTime.substr(12, 2);
    return oss.str();
}

void HardwareInfo::CollectSystemInfo() {
    auto osResults = m_wmi.Query(L"Win32_OperatingSystem", {
        L"Name", L"Version", L"Manufacturer", L"OSArchitecture",
        L"TotalVisibleMemorySize", L"FreePhysicalMemory",
        L"TotalVirtualMemorySize", L"FreeVirtualMemory",
        L"LastBootUpTime", L"InstallDate"
    });

    if (!osResults.empty()) {
        auto& os = osResults[0];
        std::wstring name = WMIQuery::GetString(os, L"Name");
        size_t pos = name.find(L'|');
        m_info.system.osName = (pos != std::wstring::npos) ? name.substr(0, pos) : name;
        m_info.system.osVersion = WMIQuery::GetString(os, L"Version");
        m_info.system.osManufacturer = WMIQuery::GetString(os, L"Manufacturer");
        m_info.system.osArchitecture = WMIQuery::GetString(os, L"OSArchitecture");
        m_info.system.totalPhysicalMemory = WMIQuery::GetUInt64(os, L"TotalVisibleMemorySize") * 1024;
        m_info.system.freePhysicalMemory = WMIQuery::GetUInt64(os, L"FreePhysicalMemory") * 1024;
        m_info.system.totalVirtualMemory = WMIQuery::GetUInt64(os, L"TotalVirtualMemorySize") * 1024;
        m_info.system.freeVirtualMemory = WMIQuery::GetUInt64(os, L"FreeVirtualMemory") * 1024;
        m_info.system.lastBootUpTime = ConvertWMITime(WMIQuery::GetString(os, L"LastBootUpTime"));
        m_info.system.installDate = ConvertWMITime(WMIQuery::GetString(os, L"InstallDate"));
    }

    auto compResults = m_wmi.Query(L"Win32_ComputerSystem", {
        L"Name", L"Manufacturer", L"Model", L"SystemType"
    });

    if (!compResults.empty()) {
        auto& comp = compResults[0];
        m_info.system.computerName = WMIQuery::GetString(comp, L"Name");
        m_info.system.manufacturer = WMIQuery::GetString(comp, L"Manufacturer");
        m_info.system.model = WMIQuery::GetString(comp, L"Model");
        m_info.system.systemType = WMIQuery::GetString(comp, L"SystemType");
    }
}
