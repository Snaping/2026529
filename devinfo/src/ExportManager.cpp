#include "ExportManager.h"
#include <sstream>
#include <codecvt>
#include <locale>

bool ExportManager::Export(const AllHardwareInfo& info, const std::wstring& filePath, ExportFormat format) {
    switch (format) {
        case ExportFormat::TXT:
            return ExportTXT(info, filePath);
        case ExportFormat::JSON:
            return ExportJSON(info, filePath);
        case ExportFormat::XML:
            return ExportXML(info, filePath);
        default:
            return false;
    }
}

std::string ExportManager::WStringToUTF8(const std::wstring& wstr) {
    std::wstring_convert<std::codecvt_utf8<wchar_t>> converter;
    return converter.to_bytes(wstr);
}

std::string ExportManager::EscapeJSON(const std::wstring& wstr) {
    std::string str = WStringToUTF8(wstr);
    std::string result;
    for (char c : str) {
        switch (c) {
            case '"': result += "\\\""; break;
            case '\\': result += "\\\\"; break;
            case '\b': result += "\\b"; break;
            case '\f': result += "\\f"; break;
            case '\n': result += "\\n"; break;
            case '\r': result += "\\r"; break;
            case '\t': result += "\\t"; break;
            default:
                if (static_cast<unsigned char>(c) < 0x20) {
                    char buf[8];
                    snprintf(buf, sizeof(buf), "\\u%04x", c);
                    result += buf;
                } else {
                    result += c;
                }
                break;
        }
    }
    return result;
}

std::wstring ExportManager::EscapeXML(const std::wstring& str) {
    std::wstring result;
    for (wchar_t c : str) {
        switch (c) {
            case '<': result += L"&lt;"; break;
            case '>': result += L"&gt;"; break;
            case '&': result += L"&amp;"; break;
            case '"': result += L"&quot;"; break;
            case '\'': result += L"&apos;"; break;
            default: result += c; break;
        }
    }
    return result;
}

bool ExportManager::ExportTXT(const AllHardwareInfo& info, const std::wstring& filePath) {
    std::wofstream file(filePath);
    if (!file.is_open()) return false;

    file.imbue(std::locale(std::locale(), new std::codecvt_utf8<wchar_t>));

    file << L"========================================" << std::endl;
    file << L"     Hardware Information Report" << std::endl;
    file << L"========================================" << std::endl << std::endl;

    file << L"--- System Information ---" << std::endl;
    file << L"OS Name: " << info.system.osName << std::endl;
    file << L"OS Version: " << info.system.osVersion << std::endl;
    file << L"OS Manufacturer: " << info.system.osManufacturer << std::endl;
    file << L"OS Architecture: " << info.system.osArchitecture << std::endl;
    file << L"Computer Name: " << info.system.computerName << std::endl;
    file << L"Manufacturer: " << info.system.manufacturer << std::endl;
    file << L"Model: " << info.system.model << std::endl;
    file << L"System Type: " << info.system.systemType << std::endl;
    file << L"Total Physical Memory: " << HardwareInfo::FormatBytes(info.system.totalPhysicalMemory) << std::endl;
    file << L"Free Physical Memory: " << HardwareInfo::FormatBytes(info.system.freePhysicalMemory) << std::endl;
    file << L"Last Boot Time: " << info.system.lastBootUpTime << std::endl;
    file << L"Install Date: " << info.system.installDate << std::endl << std::endl;

    file << L"--- CPU Information ---" << std::endl;
    for (size_t i = 0; i < info.cpus.size(); ++i) {
        auto& cpu = info.cpus[i];
        file << L"CPU #" << (i + 1) << ":" << std::endl;
        file << L"  Name: " << cpu.name << std::endl;
        file << L"  Manufacturer: " << cpu.manufacturer << std::endl;
        file << L"  Architecture: " << cpu.architecture << std::endl;
        file << L"  Cores: " << cpu.cores << std::endl;
        file << L"  Logical Processors: " << cpu.logicalProcessors << std::endl;
        file << L"  Max Clock Speed: " << cpu.maxClockSpeedMHz << L" MHz" << std::endl;
        file << L"  Current Clock Speed: " << cpu.currentClockSpeedMHz << L" MHz" << std::endl;
        file << L"  Load: " << cpu.loadPercentage << L"%" << std::endl;
        file << L"  L2 Cache: " << cpu.l2CacheSizeKB << L" KB" << std::endl;
        file << L"  L3 Cache: " << cpu.l3CacheSizeKB << L" KB" << std::endl;
        file << L"  Socket: " << cpu.socket << std::endl;
        file << std::endl;
    }

    file << L"--- Memory Information ---" << std::endl;
    file << L"Total Capacity: " << info.memory.totalCapacityGB << L" GB" << std::endl;
    file << L"Used Slots: " << info.memory.usedSlots << L" / " << info.memory.totalSlots << std::endl;
    for (size_t i = 0; i < info.memory.modules.size(); ++i) {
        auto& mod = info.memory.modules[i];
        file << L"Module #" << (i + 1) << ":" << std::endl;
        file << L"  Slot: " << mod.deviceLocator << std::endl;
        file << L"  Manufacturer: " << mod.manufacturer << std::endl;
        file << L"  Part Number: " << mod.partNumber << std::endl;
        file << L"  Capacity: " << mod.capacityGB << L" GB" << std::endl;
        file << L"  Speed: " << mod.speedMHz << L" MHz" << std::endl;
        file << L"  Type: " << mod.memoryType << std::endl;
        file << L"  Form Factor: " << mod.formFactor << std::endl;
        file << std::endl;
    }

    file << L"--- Disk Information ---" << std::endl;
    for (size_t i = 0; i < info.disks.size(); ++i) {
        auto& disk = info.disks[i];
        file << L"Disk #" << (i + 1) << ":" << std::endl;
        file << L"  Model: " << disk.model << std::endl;
        file << L"  Interface: " << disk.interfaceType << std::endl;
        file << L"  Total Size: " << disk.totalSizeGB << L" GB" << std::endl;
        file << L"  Free Space: " << disk.freeSpaceGB << L" GB" << std::endl;
        file << L"  Type: " << (disk.isSSD ? L"SSD" : L"HDD") << std::endl;
        file << L"  Serial: " << disk.serialNumber << std::endl;
        file << L"  Firmware: " << disk.firmwareRevision << std::endl;
        file << L"  Status: " << disk.status << std::endl;
        file << std::endl;
    }

    file << L"--- Motherboard Information ---" << std::endl;
    file << L"Manufacturer: " << info.motherboard.manufacturer << std::endl;
    file << L"Product: " << info.motherboard.product << std::endl;
    file << L"Version: " << info.motherboard.version << std::endl;
    file << L"Serial Number: " << info.motherboard.serialNumber << std::endl;
    file << L"BIOS Manufacturer: " << info.motherboard.biosManufacturer << std::endl;
    file << L"BIOS Version: " << info.motherboard.biosVersion << std::endl;
    file << L"BIOS Release Date: " << info.motherboard.biosReleaseDate << std::endl;
    file << std::endl;

    file << L"--- GPU Information ---" << std::endl;
    for (size_t i = 0; i < info.gpus.size(); ++i) {
        auto& gpu = info.gpus[i];
        file << L"GPU #" << (i + 1) << (gpu.isPrimary ? L" (Primary)" : L"") << ":" << std::endl;
        file << L"  Name: " << gpu.name << std::endl;
        file << L"  Manufacturer: " << gpu.manufacturer << std::endl;
        file << L"  Video Memory: " << gpu.adapterRAMGB << L" GB" << std::endl;
        file << L"  Driver Version: " << gpu.driverVersion << std::endl;
        file << L"  Driver Date: " << gpu.driverDate << std::endl;
        file << L"  Video Processor: " << gpu.videoProcessor << std::endl;
        file << L"  Current Resolution: " << gpu.currentHorizontalResolution << L"x" << gpu.currentVerticalResolution << std::endl;
        file << L"  Current Refresh Rate: " << gpu.currentRefreshRate << L" Hz" << std::endl;
        file << L"  Status: " << gpu.status << std::endl;
        file << std::endl;
    }

    file << L"--- Network Information ---" << std::endl;
    for (size_t i = 0; i < info.network.adapters.size(); ++i) {
        auto& nic = info.network.adapters[i];
        file << L"Adapter #" << (i + 1) << ":" << std::endl;
        file << L"  Name: " << nic.name << std::endl;
        file << L"  Description: " << nic.description << std::endl;
        file << L"  Manufacturer: " << nic.manufacturer << std::endl;
        file << L"  MAC Address: " << nic.macAddress << std::endl;
        file << L"  IP Address: " << nic.ipAddress << std::endl;
        file << L"  Speed: " << nic.speedMbps << L" Mbps" << std::endl;
        file << L"  Status: " << nic.connectionStatus << std::endl;
        file << std::endl;
    }

    file.close();
    return true;
}

bool ExportManager::ExportJSON(const AllHardwareInfo& info, const std::wstring& filePath) {
    std::ofstream file(filePath);
    if (!file.is_open()) return false;

    file << "{" << std::endl;
    file << "  \"system\": {" << std::endl;
    file << "    \"osName\": \"" << EscapeJSON(info.system.osName) << "\"," << std::endl;
    file << "    \"osVersion\": \"" << EscapeJSON(info.system.osVersion) << "\"," << std::endl;
    file << "    \"osManufacturer\": \"" << EscapeJSON(info.system.osManufacturer) << "\"," << std::endl;
    file << "    \"osArchitecture\": \"" << EscapeJSON(info.system.osArchitecture) << "\"," << std::endl;
    file << "    \"computerName\": \"" << EscapeJSON(info.system.computerName) << "\"," << std::endl;
    file << "    \"manufacturer\": \"" << EscapeJSON(info.system.manufacturer) << "\"," << std::endl;
    file << "    \"model\": \"" << EscapeJSON(info.system.model) << "\"," << std::endl;
    file << "    \"systemType\": \"" << EscapeJSON(info.system.systemType) << "\"," << std::endl;
    file << "    \"totalPhysicalMemory\": " << info.system.totalPhysicalMemory << "," << std::endl;
    file << "    \"freePhysicalMemory\": " << info.system.freePhysicalMemory << "," << std::endl;
    file << "    \"lastBootUpTime\": \"" << EscapeJSON(info.system.lastBootUpTime) << "\"," << std::endl;
    file << "    \"installDate\": \"" << EscapeJSON(info.system.installDate) << "\"" << std::endl;
    file << "  }," << std::endl;

    file << "  \"cpus\": [" << std::endl;
    for (size_t i = 0; i < info.cpus.size(); ++i) {
        auto& cpu = info.cpus[i];
        file << "    {" << std::endl;
        file << "      \"name\": \"" << EscapeJSON(cpu.name) << "\"," << std::endl;
        file << "      \"manufacturer\": \"" << EscapeJSON(cpu.manufacturer) << "\"," << std::endl;
        file << "      \"architecture\": \"" << EscapeJSON(cpu.architecture) << "\"," << std::endl;
        file << "      \"cores\": " << cpu.cores << "," << std::endl;
        file << "      \"logicalProcessors\": " << cpu.logicalProcessors << "," << std::endl;
        file << "      \"maxClockSpeedMHz\": " << cpu.maxClockSpeedMHz << "," << std::endl;
        file << "      \"currentClockSpeedMHz\": " << cpu.currentClockSpeedMHz << "," << std::endl;
        file << "      \"loadPercentage\": " << cpu.loadPercentage << "," << std::endl;
        file << "      \"l2CacheSizeKB\": " << cpu.l2CacheSizeKB << "," << std::endl;
        file << "      \"l3CacheSizeKB\": " << cpu.l3CacheSizeKB << "," << std::endl;
        file << "      \"socket\": \"" << EscapeJSON(cpu.socket) << "\"" << std::endl;
        file << "    }" << (i < info.cpus.size() - 1 ? "," : "") << std::endl;
    }
    file << "  ]," << std::endl;

    file << "  \"memory\": {" << std::endl;
    file << "    \"totalCapacityGB\": " << info.memory.totalCapacityGB << "," << std::endl;
    file << "    \"totalSlots\": " << info.memory.totalSlots << "," << std::endl;
    file << "    \"usedSlots\": " << info.memory.usedSlots << "," << std::endl;
    file << "    \"modules\": [" << std::endl;
    for (size_t i = 0; i < info.memory.modules.size(); ++i) {
        auto& mod = info.memory.modules[i];
        file << "      {" << std::endl;
        file << "        \"deviceLocator\": \"" << EscapeJSON(mod.deviceLocator) << "\"," << std::endl;
        file << "        \"manufacturer\": \"" << EscapeJSON(mod.manufacturer) << "\"," << std::endl;
        file << "        \"partNumber\": \"" << EscapeJSON(mod.partNumber) << "\"," << std::endl;
        file << "        \"capacityGB\": " << mod.capacityGB << "," << std::endl;
        file << "        \"speedMHz\": " << mod.speedMHz << "," << std::endl;
        file << "        \"memoryType\": \"" << EscapeJSON(mod.memoryType) << "\"," << std::endl;
        file << "        \"formFactor\": \"" << EscapeJSON(mod.formFactor) << "\"" << std::endl;
        file << "      }" << (i < info.memory.modules.size() - 1 ? "," : "") << std::endl;
    }
    file << "    ]" << std::endl;
    file << "  }," << std::endl;

    file << "  \"disks\": [" << std::endl;
    for (size_t i = 0; i < info.disks.size(); ++i) {
        auto& disk = info.disks[i];
        file << "    {" << std::endl;
        file << "      \"model\": \"" << EscapeJSON(disk.model) << "\"," << std::endl;
        file << "      \"interfaceType\": \"" << EscapeJSON(disk.interfaceType) << "\"," << std::endl;
        file << "      \"totalSizeGB\": " << disk.totalSizeGB << "," << std::endl;
        file << "      \"freeSpaceGB\": " << disk.freeSpaceGB << "," << std::endl;
        file << "      \"isSSD\": " << (disk.isSSD ? "true" : "false") << "," << std::endl;
        file << "      \"serialNumber\": \"" << EscapeJSON(disk.serialNumber) << "\"," << std::endl;
        file << "      \"status\": \"" << EscapeJSON(disk.status) << "\"" << std::endl;
        file << "    }" << (i < info.disks.size() - 1 ? "," : "") << std::endl;
    }
    file << "  ]," << std::endl;

    file << "  \"motherboard\": {" << std::endl;
    file << "    \"manufacturer\": \"" << EscapeJSON(info.motherboard.manufacturer) << "\"," << std::endl;
    file << "    \"product\": \"" << EscapeJSON(info.motherboard.product) << "\"," << std::endl;
    file << "    \"version\": \"" << EscapeJSON(info.motherboard.version) << "\"," << std::endl;
    file << "    \"serialNumber\": \"" << EscapeJSON(info.motherboard.serialNumber) << "\"," << std::endl;
    file << "    \"biosManufacturer\": \"" << EscapeJSON(info.motherboard.biosManufacturer) << "\"," << std::endl;
    file << "    \"biosVersion\": \"" << EscapeJSON(info.motherboard.biosVersion) << "\"," << std::endl;
    file << "    \"biosReleaseDate\": \"" << EscapeJSON(info.motherboard.biosReleaseDate) << "\"" << std::endl;
    file << "  }," << std::endl;

    file << "  \"gpus\": [" << std::endl;
    for (size_t i = 0; i < info.gpus.size(); ++i) {
        auto& gpu = info.gpus[i];
        file << "    {" << std::endl;
        file << "      \"name\": \"" << EscapeJSON(gpu.name) << "\"," << std::endl;
        file << "      \"manufacturer\": \"" << EscapeJSON(gpu.manufacturer) << "\"," << std::endl;
        file << "      \"adapterRAMGB\": " << gpu.adapterRAMGB << "," << std::endl;
        file << "      \"driverVersion\": \"" << EscapeJSON(gpu.driverVersion) << "\"," << std::endl;
        file << "      \"driverDate\": \"" << EscapeJSON(gpu.driverDate) << "\"," << std::endl;
        file << "      \"videoProcessor\": \"" << EscapeJSON(gpu.videoProcessor) << "\"," << std::endl;
        file << "      \"currentHorizontalResolution\": " << gpu.currentHorizontalResolution << "," << std::endl;
        file << "      \"currentVerticalResolution\": " << gpu.currentVerticalResolution << "," << std::endl;
        file << "      \"currentRefreshRate\": " << gpu.currentRefreshRate << "," << std::endl;
        file << "      \"isPrimary\": " << (gpu.isPrimary ? "true" : "false") << std::endl;
        file << "    }" << (i < info.gpus.size() - 1 ? "," : "") << std::endl;
    }
    file << "  ]," << std::endl;

    file << "  \"network\": {" << std::endl;
    file << "    \"adapters\": [" << std::endl;
    for (size_t i = 0; i < info.network.adapters.size(); ++i) {
        auto& nic = info.network.adapters[i];
        file << "      {" << std::endl;
        file << "        \"name\": \"" << EscapeJSON(nic.name) << "\"," << std::endl;
        file << "        \"description\": \"" << EscapeJSON(nic.description) << "\"," << std::endl;
        file << "        \"macAddress\": \"" << EscapeJSON(nic.macAddress) << "\"," << std::endl;
        file << "        \"ipAddress\": \"" << EscapeJSON(nic.ipAddress) << "\"," << std::endl;
        file << "        \"speedMbps\": " << nic.speedMbps << "," << std::endl;
        file << "        \"isConnected\": " << (nic.isConnected ? "true" : "false") << "," << std::endl;
        file << "        \"connectionStatus\": \"" << EscapeJSON(nic.connectionStatus) << "\"" << std::endl;
        file << "      }" << (i < info.network.adapters.size() - 1 ? "," : "") << std::endl;
    }
    file << "    ]" << std::endl;
    file << "  }" << std::endl;
    file << "}" << std::endl;

    file.close();
    return true;
}

bool ExportManager::ExportXML(const AllHardwareInfo& info, const std::wstring& filePath) {
    std::wofstream file(filePath);
    if (!file.is_open()) return false;

    file.imbue(std::locale(std::locale(), new std::codecvt_utf8<wchar_t>));

    file << L"<?xml version=\"1.0\" encoding=\"UTF-8\"?>" << std::endl;
    file << L"<HardwareInfo>" << std::endl;

    file << L"  <System>" << std::endl;
    file << L"    <OSName>" << EscapeXML(info.system.osName) << L"</OSName>" << std::endl;
    file << L"    <OSVersion>" << EscapeXML(info.system.osVersion) << L"</OSVersion>" << std::endl;
    file << L"    <OSManufacturer>" << EscapeXML(info.system.osManufacturer) << L"</OSManufacturer>" << std::endl;
    file << L"    <OSArchitecture>" << EscapeXML(info.system.osArchitecture) << L"</OSArchitecture>" << std::endl;
    file << L"    <ComputerName>" << EscapeXML(info.system.computerName) << L"</ComputerName>" << std::endl;
    file << L"    <Manufacturer>" << EscapeXML(info.system.manufacturer) << L"</Manufacturer>" << std::endl;
    file << L"    <Model>" << EscapeXML(info.system.model) << L"</Model>" << std::endl;
    file << L"    <SystemType>" << EscapeXML(info.system.systemType) << L"</SystemType>" << std::endl;
    file << L"    <TotalPhysicalMemory>" << info.system.totalPhysicalMemory << L"</TotalPhysicalMemory>" << std::endl;
    file << L"    <FreePhysicalMemory>" << info.system.freePhysicalMemory << L"</FreePhysicalMemory>" << std::endl;
    file << L"    <LastBootUpTime>" << EscapeXML(info.system.lastBootUpTime) << L"</LastBootUpTime>" << std::endl;
    file << L"    <InstallDate>" << EscapeXML(info.system.installDate) << L"</InstallDate>" << std::endl;
    file << L"  </System>" << std::endl;

    file << L"  <CPUs>" << std::endl;
    for (size_t i = 0; i < info.cpus.size(); ++i) {
        auto& cpu = info.cpus[i];
        file << L"    <CPU id=\"" << (i + 1) << L"\">" << std::endl;
        file << L"      <Name>" << EscapeXML(cpu.name) << L"</Name>" << std::endl;
        file << L"      <Manufacturer>" << EscapeXML(cpu.manufacturer) << L"</Manufacturer>" << std::endl;
        file << L"      <Architecture>" << EscapeXML(cpu.architecture) << L"</Architecture>" << std::endl;
        file << L"      <Cores>" << cpu.cores << L"</Cores>" << std::endl;
        file << L"      <LogicalProcessors>" << cpu.logicalProcessors << L"</LogicalProcessors>" << std::endl;
        file << L"      <MaxClockSpeedMHz>" << cpu.maxClockSpeedMHz << L"</MaxClockSpeedMHz>" << std::endl;
        file << L"      <CurrentClockSpeedMHz>" << cpu.currentClockSpeedMHz << L"</CurrentClockSpeedMHz>" << std::endl;
        file << L"      <LoadPercentage>" << cpu.loadPercentage << L"</LoadPercentage>" << std::endl;
        file << L"      <L2CacheSizeKB>" << cpu.l2CacheSizeKB << L"</L2CacheSizeKB>" << std::endl;
        file << L"      <L3CacheSizeKB>" << cpu.l3CacheSizeKB << L"</L3CacheSizeKB>" << std::endl;
        file << L"      <Socket>" << EscapeXML(cpu.socket) << L"</Socket>" << std::endl;
        file << L"    </CPU>" << std::endl;
    }
    file << L"  </CPUs>" << std::endl;

    file << L"  <Memory>" << std::endl;
    file << L"    <TotalCapacityGB>" << info.memory.totalCapacityGB << L"</TotalCapacityGB>" << std::endl;
    file << L"    <TotalSlots>" << info.memory.totalSlots << L"</TotalSlots>" << std::endl;
    file << L"    <UsedSlots>" << info.memory.usedSlots << L"</UsedSlots>" << std::endl;
    file << L"    <Modules>" << std::endl;
    for (size_t i = 0; i < info.memory.modules.size(); ++i) {
        auto& mod = info.memory.modules[i];
        file << L"      <Module id=\"" << (i + 1) << L"\">" << std::endl;
        file << L"        <DeviceLocator>" << EscapeXML(mod.deviceLocator) << L"</DeviceLocator>" << std::endl;
        file << L"        <Manufacturer>" << EscapeXML(mod.manufacturer) << L"</Manufacturer>" << std::endl;
        file << L"        <PartNumber>" << EscapeXML(mod.partNumber) << L"</PartNumber>" << std::endl;
        file << L"        <CapacityGB>" << mod.capacityGB << L"</CapacityGB>" << std::endl;
        file << L"        <SpeedMHz>" << mod.speedMHz << L"</SpeedMHz>" << std::endl;
        file << L"        <MemoryType>" << EscapeXML(mod.memoryType) << L"</MemoryType>" << std::endl;
        file << L"        <FormFactor>" << EscapeXML(mod.formFactor) << L"</FormFactor>" << std::endl;
        file << L"      </Module>" << std::endl;
    }
    file << L"    </Modules>" << std::endl;
    file << L"  </Memory>" << std::endl;

    file << L"  <Disks>" << std::endl;
    for (size_t i = 0; i < info.disks.size(); ++i) {
        auto& disk = info.disks[i];
        file << L"    <Disk id=\"" << (i + 1) << L"\">" << std::endl;
        file << L"      <Model>" << EscapeXML(disk.model) << L"</Model>" << std::endl;
        file << L"      <InterfaceType>" << EscapeXML(disk.interfaceType) << L"</InterfaceType>" << std::endl;
        file << L"      <TotalSizeGB>" << disk.totalSizeGB << L"</TotalSizeGB>" << std::endl;
        file << L"      <FreeSpaceGB>" << disk.freeSpaceGB << L"</FreeSpaceGB>" << std::endl;
        file << L"      <IsSSD>" << (disk.isSSD ? L"true" : L"false") << L"</IsSSD>" << std::endl;
        file << L"      <SerialNumber>" << EscapeXML(disk.serialNumber) << L"</SerialNumber>" << std::endl;
        file << L"      <Status>" << EscapeXML(disk.status) << L"</Status>" << std::endl;
        file << L"    </Disk>" << std::endl;
    }
    file << L"  </Disks>" << std::endl;

    file << L"  <Motherboard>" << std::endl;
    file << L"    <Manufacturer>" << EscapeXML(info.motherboard.manufacturer) << L"</Manufacturer>" << std::endl;
    file << L"    <Product>" << EscapeXML(info.motherboard.product) << L"</Product>" << std::endl;
    file << L"    <Version>" << EscapeXML(info.motherboard.version) << L"</Version>" << std::endl;
    file << L"    <SerialNumber>" << EscapeXML(info.motherboard.serialNumber) << L"</SerialNumber>" << std::endl;
    file << L"    <BIOSManufacturer>" << EscapeXML(info.motherboard.biosManufacturer) << L"</BIOSManufacturer>" << std::endl;
    file << L"    <BIOSVersion>" << EscapeXML(info.motherboard.biosVersion) << L"</BIOSVersion>" << std::endl;
    file << L"    <BIOSReleaseDate>" << EscapeXML(info.motherboard.biosReleaseDate) << L"</BIOSReleaseDate>" << std::endl;
    file << L"  </Motherboard>" << std::endl;

    file << L"  <GPUs>" << std::endl;
    for (size_t i = 0; i < info.gpus.size(); ++i) {
        auto& gpu = info.gpus[i];
        file << L"    <GPU id=\"" << (i + 1) << L"\" primary=\"" << (gpu.isPrimary ? L"true" : L"false") << L"\">" << std::endl;
        file << L"      <Name>" << EscapeXML(gpu.name) << L"</Name>" << std::endl;
        file << L"      <Manufacturer>" << EscapeXML(gpu.manufacturer) << L"</Manufacturer>" << std::endl;
        file << L"      <AdapterRAMGB>" << gpu.adapterRAMGB << L"</AdapterRAMGB>" << std::endl;
        file << L"      <DriverVersion>" << EscapeXML(gpu.driverVersion) << L"</DriverVersion>" << std::endl;
        file << L"      <DriverDate>" << EscapeXML(gpu.driverDate) << L"</DriverDate>" << std::endl;
        file << L"      <VideoProcessor>" << EscapeXML(gpu.videoProcessor) << L"</VideoProcessor>" << std::endl;
        file << L"      <CurrentResolution>" << gpu.currentHorizontalResolution << L"x" << gpu.currentVerticalResolution << L"</CurrentResolution>" << std::endl;
        file << L"      <CurrentRefreshRate>" << gpu.currentRefreshRate << L"</CurrentRefreshRate>" << std::endl;
        file << L"      <Status>" << EscapeXML(gpu.status) << L"</Status>" << std::endl;
        file << L"    </GPU>" << std::endl;
    }
    file << L"  </GPUs>" << std::endl;

    file << L"  <Network>" << std::endl;
    file << L"    <Adapters>" << std::endl;
    for (size_t i = 0; i < info.network.adapters.size(); ++i) {
        auto& nic = info.network.adapters[i];
        file << L"      <Adapter id=\"" << (i + 1) << L"\">" << std::endl;
        file << L"        <Name>" << EscapeXML(nic.name) << L"</Name>" << std::endl;
        file << L"        <Description>" << EscapeXML(nic.description) << L"</Description>" << std::endl;
        file << L"        <Manufacturer>" << EscapeXML(nic.manufacturer) << L"</Manufacturer>" << std::endl;
        file << L"        <MACAddress>" << EscapeXML(nic.macAddress) << L"</MACAddress>" << std::endl;
        file << L"        <IPAddress>" << EscapeXML(nic.ipAddress) << L"</IPAddress>" << std::endl;
        file << L"        <SpeedMbps>" << nic.speedMbps << L"</SpeedMbps>" << std::endl;
        file << L"        <IsConnected>" << (nic.isConnected ? L"true" : L"false") << L"</IsConnected>" << std::endl;
        file << L"        <ConnectionStatus>" << EscapeXML(nic.connectionStatus) << L"</ConnectionStatus>" << std::endl;
        file << L"      </Adapter>" << std::endl;
    }
    file << L"    </Adapters>" << std::endl;
    file << L"  </Network>" << std::endl;

    file << L"</HardwareInfo>" << std::endl;

    file.close();
    return true;
}
