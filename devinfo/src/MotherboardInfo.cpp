#include "HardwareInfo.h"
#include <sstream>
#include <iomanip>

void HardwareInfo::CollectMotherboardInfo() {
    auto baseboardResults = m_wmi.Query(L"Win32_BaseBoard", {
        L"Manufacturer", L"Product", L"Version", L"SerialNumber",
        L"Description", L"Name"
    });

    if (!baseboardResults.empty()) {
        auto& bb = baseboardResults[0];
        m_info.motherboard.manufacturer = WMIQuery::GetString(bb, L"Manufacturer");
        m_info.motherboard.product = WMIQuery::GetString(bb, L"Product");
        m_info.motherboard.version = WMIQuery::GetString(bb, L"Version");
        m_info.motherboard.serialNumber = WMIQuery::GetString(bb, L"SerialNumber");
    }

    auto biosResults = m_wmi.Query(L"Win32_BIOS", {
        L"Manufacturer", L"Version", L"ReleaseDate",
        L"SMBIOSBIOSVersion", L"Description", L"Name"
    });

    if (!biosResults.empty()) {
        auto& bios = biosResults[0];
        m_info.motherboard.biosManufacturer = WMIQuery::GetString(bios, L"Manufacturer");
        m_info.motherboard.biosVersion = WMIQuery::GetString(bios, L"Version");

        std::wstring releaseDate = WMIQuery::GetString(bios, L"ReleaseDate");
        if (releaseDate.length() >= 14) {
            std::wostringstream oss;
            oss << releaseDate.substr(0, 4) << L"-"
                << releaseDate.substr(4, 2) << L"-"
                << releaseDate.substr(6, 2);
            m_info.motherboard.biosReleaseDate = oss.str();
        }

        m_info.motherboard.biosSMBIOSVersion = WMIQuery::GetString(bios, L"SMBIOSBIOSVersion");
        m_info.motherboard.biosDescription = WMIQuery::GetString(bios, L"Description");
    }

    m_info.motherboard.biosVirtualizationEnabled = false;
    m_info.motherboard.chipset = L"--";
}
