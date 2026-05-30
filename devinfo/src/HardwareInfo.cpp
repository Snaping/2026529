#include "HardwareInfo.h"
#include <sstream>
#include <iomanip>

HardwareInfo::HardwareInfo()
    : m_initialized(false)
{
}

HardwareInfo::~HardwareInfo() {
}

bool HardwareInfo::Initialize() {
    if (!m_wmi.Initialize()) {
        return false;
    }
    m_initialized = true;
    RefreshAll();
    return true;
}

void HardwareInfo::RefreshAll() {
    if (!m_initialized) return;
    CollectSystemInfo();
    CollectCPUInfo();
    CollectMemoryInfo();
    CollectDiskInfo();
    CollectMotherboardInfo();
    CollectGPUInfo();
    CollectNetworkInfo();
}

std::wstring HardwareInfo::FormatBytesGB(unsigned long long bytes) {
    double gb = static_cast<double>(bytes) / (1024.0 * 1024.0 * 1024.0);
    std::wostringstream oss;
    oss << std::fixed << std::setprecision(2) << gb << L" GB";
    return oss.str();
}

std::wstring HardwareInfo::FormatBytesMB(unsigned long long bytes) {
    double mb = static_cast<double>(bytes) / (1024.0 * 1024.0);
    std::wostringstream oss;
    oss << std::fixed << std::setprecision(2) << mb << L" MB";
    return oss.str();
}

std::wstring HardwareInfo::FormatBytes(unsigned long long bytes) {
    if (bytes >= 1024ULL * 1024ULL * 1024ULL * 1024ULL) {
        double tb = static_cast<double>(bytes) / (1024.0 * 1024.0 * 1024.0 * 1024.0);
        std::wostringstream oss;
        oss << std::fixed << std::setprecision(2) << tb << L" TB";
        return oss.str();
    }
    else if (bytes >= 1024ULL * 1024ULL * 1024ULL) {
        return FormatBytesGB(bytes);
    }
    else if (bytes >= 1024ULL * 1024ULL) {
        return FormatBytesMB(bytes);
    }
    else if (bytes >= 1024ULL) {
        double kb = static_cast<double>(bytes) / 1024.0;
        std::wostringstream oss;
        oss << std::fixed << std::setprecision(2) << kb << L" KB";
        return oss.str();
    }
    else {
        std::wostringstream oss;
        oss << bytes << L" B";
        return oss.str();
    }
}
