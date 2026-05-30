#include "HardwareInfo.h"

static std::wstring GetMemoryTypeName(uint16_t type) {
    switch (type) {
        case 0: return L"Unknown";
        case 1: return L"Other";
        case 2: return L"DRAM";
        case 3: return L"Synchronous DRAM";
        case 4: return L"Cache DRAM";
        case 5: return L"EDO";
        case 6: return L"EDRAM";
        case 7: return L"VRAM";
        case 8: return L"SRAM";
        case 9: return L"RAM";
        case 10: return L"ROM";
        case 11: return L"Flash";
        case 12: return L"EEPROM";
        case 13: return L"FEPROM";
        case 14: return L"EPROM";
        case 15: return L"CDRAM";
        case 16: return L"3DRAM";
        case 17: return L"SDRAM";
        case 18: return L"SGRAM";
        case 19: return L"RDRAM";
        case 20: return L"DDR";
        case 21: return L"DDR2";
        case 22: return L"DDR2 FB-DIMM";
        case 24: return L"DDR3";
        case 25: return L"FBD2";
        case 26: return L"DDR4";
        case 27: return L"LPDDR";
        case 28: return L"LPDDR2";
        case 29: return L"LPDDR3";
        case 30: return L"LPDDR4";
        case 31: return L"Logical Non-Volatile Device";
        case 32: return L"HBM";
        case 33: return L"HBM2";
        case 34: return L"DDR5";
        default: return L"Unknown";
    }
}

static std::wstring GetFormFactorName(uint16_t formFactor) {
    switch (formFactor) {
        case 0: return L"Unknown";
        case 1: return L"Other";
        case 2: return L"SIP";
        case 3: return L"DIP";
        case 4: return L"ZIP";
        case 5: return L"SOJ";
        case 6: return L"Proprietary";
        case 7: return L"SIMM";
        case 8: return L"DIMM";
        case 9: return L"TSOP";
        case 10: return L"PGA";
        case 11: return L"RIMM";
        case 12: return L"SODIMM";
        case 13: return L"SRIMM";
        case 14: return L"FB-DIMM";
        default: return L"Unknown";
    }
}

static std::wstring GetTypeDetailName(uint16_t typeDetail) {
    if (typeDetail & 0x8000) return L"Reserved";
    if (typeDetail & 0x4000) return L"Other";
    if (typeDetail & 0x2000) return L"Unknown";
    if (typeDetail & 0x1000) return L"Fast-paged";
    if (typeDetail & 0x0800) return L"Static column";
    if (typeDetail & 0x0400) return L"Pseudo-static";
    if (typeDetail & 0x0200) return L"RAMBUS";
    if (typeDetail & 0x0100) return L"Synchronous";
    if (typeDetail & 0x0080) return L"CMOS";
    if (typeDetail & 0x0040) return L"EDO";
    if (typeDetail & 0x0020) return L"Window DRAM";
    if (typeDetail & 0x0010) return L"Cache DRAM";
    if (typeDetail & 0x0008) return L"Non-volatile";
    return L"--";
}

void HardwareInfo::CollectMemoryInfo() {
    m_info.memory.modules.clear();
    m_info.memory.totalCapacityGB = 0;
    m_info.memory.usedSlots = 0;

    auto memArrayResults = m_wmi.Query(L"Win32_PhysicalMemoryArray", {
        L"MemoryDevices"
    });

    m_info.memory.totalSlots = 0;
    if (!memArrayResults.empty()) {
        m_info.memory.totalSlots = static_cast<unsigned int>(
            WMIQuery::GetInt64(memArrayResults[0], L"MemoryDevices")
        );
    }

    auto memResults = m_wmi.Query(L"Win32_PhysicalMemory", {
        L"DeviceLocator", L"Manufacturer", L"PartNumber", L"SerialNumber",
        L"Capacity", L"Speed", L"MemoryType", L"FormFactor",
        L"TypeDetail", L"ConfiguredClockSpeed", L"DataWidth",
        L"TotalWidth", L"SMBIOSMemoryType"
    });

    for (auto& mem : memResults) {
        MemoryModuleData module;
        module.deviceLocator = WMIQuery::GetString(mem, L"DeviceLocator");
        module.manufacturer = WMIQuery::GetString(mem, L"Manufacturer");
        module.partNumber = WMIQuery::GetString(mem, L"PartNumber");
        module.serialNumber = WMIQuery::GetString(mem, L"SerialNumber");

        unsigned long long capacity = WMIQuery::GetUInt64(mem, L"Capacity");
        module.capacityGB = capacity / (1024ULL * 1024ULL * 1024ULL);
        module.speedMHz = static_cast<unsigned int>(WMIQuery::GetInt64(mem, L"Speed"));
        module.memoryType = GetMemoryTypeName(static_cast<uint16_t>(WMIQuery::GetInt64(mem, L"MemoryType")));
        module.formFactor = GetFormFactorName(static_cast<uint16_t>(WMIQuery::GetInt64(mem, L"FormFactor")));
        module.typeDetail = GetTypeDetailName(static_cast<uint16_t>(WMIQuery::GetInt64(mem, L"TypeDetail")));
        module.configuredClockSpeedMHz = static_cast<unsigned int>(WMIQuery::GetInt64(mem, L"ConfiguredClockSpeed"));
        module.dataWidth = static_cast<unsigned int>(WMIQuery::GetInt64(mem, L"DataWidth"));
        module.totalWidth = static_cast<unsigned int>(WMIQuery::GetInt64(mem, L"TotalWidth"));
        module.rank = 0;

        unsigned int smbiosType = static_cast<unsigned int>(WMIQuery::GetInt64(mem, L"SMBIOSMemoryType"));
        if (smbiosType > 0 && module.memoryType == L"Unknown") {
            module.memoryType = GetMemoryTypeName(static_cast<uint16_t>(smbiosType));
        }

        m_info.memory.modules.push_back(module);
        m_info.memory.totalCapacityGB += module.capacityGB;
        m_info.memory.usedSlots++;
    }

    if (m_info.memory.totalSlots == 0) {
        m_info.memory.totalSlots = m_info.memory.usedSlots;
    }
}
