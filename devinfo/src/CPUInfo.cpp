#include "HardwareInfo.h"
#include <algorithm>
#include <sstream>
#include <iomanip>

static std::wstring GetArchitectureName(short architecture) {
    switch (architecture) {
        case 0: return L"x86";
        case 1: return L"MIPS";
        case 2: return L"Alpha";
        case 3: return L"PowerPC";
        case 5: return L"ARM";
        case 6: return L"ia64";
        case 9: return L"x64";
        default: return L"Unknown";
    }
}

static std::wstring GetFamilyName(int family) {
    if (family >= 1 && family <= 29) {
        std::wostringstream oss;
        oss << L"Intel " << family;
        return oss.str();
    }
    switch (family) {
        case 1: return L"Other";
        case 2: return L"Unknown";
        case 3: return L"8086";
        case 4: return L"80286";
        case 5: return L"80386";
        case 6: return L"80486";
        case 7: return L"Pentium";
        case 8: return L"Pentium Pro";
        case 9: return L"Pentium II";
        case 10: return L"Pentium III";
        case 11: return L"Pentium Xeon";
        case 12: return L"Celeron";
        case 13: return L"Pentium M";
        case 14: return L"Core";
        case 15: return L"Core 2 Duo";
        case 17: return L"Core i3";
        case 18: return L"Core i5";
        case 19: return L"Core i7";
        case 24: return L"AMD Athlon";
        case 25: return L"AMD Duron";
        case 26: return L"AMD Athlon 64";
        case 27: return L"AMD Opteron";
        case 28: return L"AMD Sempron";
        case 29: return L"AMD Turion";
        case 30: return L"AMD Phenom";
        case 31: return L"AMD Ryzen";
        default: return L"Unknown";
    }
}

void HardwareInfo::CollectCPUInfo() {
    m_info.cpus.clear();

    auto processorResults = m_wmi.Query(L"Win32_Processor", {
        L"Name", L"Manufacturer", L"Caption", L"Description",
        L"Architecture", L"Family", L"NumberOfCores", L"NumberOfLogicalProcessors",
        L"MaxClockSpeed", L"CurrentClockSpeed", L"LoadPercentage",
        L"L2CacheSize", L"L3CacheSize", L"SocketDesignation",
        L"Stepping", L"ProcessorId", L"NumberOfEnabledCore",
        L"ThreadCount"
    });

    for (auto& proc : processorResults) {
        CPUInfoData cpu;
        cpu.name = WMIQuery::GetString(proc, L"Name");
        cpu.manufacturer = WMIQuery::GetString(proc, L"Manufacturer");
        cpu.caption = WMIQuery::GetString(proc, L"Caption");
        cpu.description = WMIQuery::GetString(proc, L"Description");
        cpu.architecture = GetArchitectureName(static_cast<short>(WMIQuery::GetInt64(proc, L"Architecture")));
        cpu.family = GetFamilyName(static_cast<int>(WMIQuery::GetInt64(proc, L"Family")));
        cpu.cores = static_cast<unsigned int>(WMIQuery::GetInt64(proc, L"NumberOfCores"));
        cpu.logicalProcessors = static_cast<unsigned int>(WMIQuery::GetInt64(proc, L"NumberOfLogicalProcessors"));
        unsigned int threadCount = static_cast<unsigned int>(WMIQuery::GetInt64(proc, L"ThreadCount"));
        if (threadCount > 0 && cpu.cores > 0) {
            cpu.threadsPerCore = threadCount / cpu.cores;
        } else if (cpu.cores > 0) {
            cpu.threadsPerCore = cpu.logicalProcessors / cpu.cores;
        }
        cpu.maxClockSpeedMHz = WMIQuery::GetDouble(proc, L"MaxClockSpeed");
        cpu.currentClockSpeedMHz = WMIQuery::GetDouble(proc, L"CurrentClockSpeed");
        cpu.loadPercentage = WMIQuery::GetDouble(proc, L"LoadPercentage");
        cpu.l2CacheSizeKB = WMIQuery::GetUInt64(proc, L"L2CacheSize");
        cpu.l3CacheSizeKB = WMIQuery::GetUInt64(proc, L"L3CacheSize");
        cpu.socket = WMIQuery::GetString(proc, L"SocketDesignation");
        cpu.stepping = WMIQuery::GetString(proc, L"Stepping");
        cpu.processorId = WMIQuery::GetString(proc, L"ProcessorId");
        cpu.is64Bit = (cpu.architecture == L"x64" || cpu.architecture == L"ia64");
        m_info.cpus.push_back(cpu);
    }
}
