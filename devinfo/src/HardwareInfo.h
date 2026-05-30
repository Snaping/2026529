#pragma once

#include "WMIQuery.h"
#include <string>
#include <vector>

struct SystemInfoData {
    std::wstring osName;
    std::wstring osVersion;
    std::wstring osManufacturer;
    std::wstring osArchitecture;
    std::wstring computerName;
    std::wstring manufacturer;
    std::wstring model;
    std::wstring systemType;
    unsigned long long totalPhysicalMemory;
    unsigned long long freePhysicalMemory;
    unsigned long long totalVirtualMemory;
    unsigned long long freeVirtualMemory;
    std::wstring lastBootUpTime;
    std::wstring installDate;
};

struct CPUInfoData {
    std::wstring name;
    std::wstring manufacturer;
    std::wstring caption;
    std::wstring description;
    std::wstring architecture;
    std::wstring family;
    unsigned int cores;
    unsigned int logicalProcessors;
    unsigned int threadsPerCore;
    unsigned int socketDesignation;
    double maxClockSpeedMHz;
    double currentClockSpeedMHz;
    double loadPercentage;
    unsigned long long l2CacheSizeKB;
    unsigned long long l3CacheSizeKB;
    std::wstring socket;
    std::wstring stepping;
    std::wstring processorId;
    bool is64Bit;
};

struct MemoryModuleData {
    std::wstring deviceLocator;
    std::wstring manufacturer;
    std::wstring partNumber;
    std::wstring serialNumber;
    unsigned long long capacityGB;
    unsigned int speedMHz;
    std::wstring memoryType;
    std::wstring formFactor;
    std::wstring typeDetail;
    unsigned int configuredClockSpeedMHz;
    unsigned int dataWidth;
    unsigned int totalWidth;
    unsigned int rank;
};

struct MemoryInfoData {
    unsigned long long totalCapacityGB;
    unsigned int totalSlots;
    unsigned int usedSlots;
    std::vector<MemoryModuleData> modules;
};

struct DiskInfoData {
    std::wstring model;
    std::wstring manufacturer;
    std::wstring interfaceType;
    std::wstring mediaType;
    unsigned long long totalSizeGB;
    unsigned long long freeSpaceGB;
    unsigned int partitions;
    unsigned int cylinders;
    unsigned int heads;
    unsigned int sectorsPerTrack;
    unsigned long long bytesPerSector;
    std::wstring serialNumber;
    std::wstring firmwareRevision;
    bool sMARTEnabled;
    std::wstring sMARTStatus;
    unsigned long long sMARTHealthPercent;
    bool isSSD;
    std::wstring status;
};

struct MotherboardInfoData {
    std::wstring manufacturer;
    std::wstring product;
    std::wstring version;
    std::wstring serialNumber;
    std::wstring biosManufacturer;
    std::wstring biosVersion;
    std::wstring biosReleaseDate;
    std::wstring biosSMBIOSVersion;
    std::wstring biosDescription;
    bool biosVirtualizationEnabled;
    std::wstring chipset;
};

struct GPUInfoData {
    std::wstring name;
    std::wstring manufacturer;
    std::wstring caption;
    unsigned long long adapterRAMGB;
    unsigned long long adapterRAMBytes;
    std::wstring driverVersion;
    std::wstring driverDate;
    std::wstring videoProcessor;
    std::wstring videoArchitecture;
    std::wstring videoMemoryType;
    unsigned int currentHorizontalResolution;
    unsigned int currentVerticalResolution;
    unsigned int currentBitsPerPixel;
    unsigned int currentRefreshRate;
    unsigned int maxRefreshRate;
    unsigned int minRefreshRate;
    std::wstring adapterDACType;
    unsigned long long dedicatedVideoMemoryMB;
    unsigned long long sharedSystemMemoryMB;
    std::wstring pnpDeviceId;
    std::wstring status;
    bool isPrimary;
};

struct NetworkAdapterData {
    std::wstring name;
    std::wstring description;
    std::wstring manufacturer;
    std::wstring macAddress;
    std::wstring ipAddress;
    std::wstring subnetMask;
    std::wstring defaultGateway;
    std::wstring dnsServer;
    unsigned long long speedMbps;
    bool isConnected;
    bool isPhysicalAdapter;
    std::wstring connectionStatus;
    unsigned int mtu;
    std::wstring interfaceType;
    std::wstring serviceName;
};

struct NetworkInfoData {
    std::vector<NetworkAdapterData> adapters;
};

struct AllHardwareInfo {
    SystemInfoData system;
    std::vector<CPUInfoData> cpus;
    MemoryInfoData memory;
    std::vector<DiskInfoData> disks;
    MotherboardInfoData motherboard;
    std::vector<GPUInfoData> gpus;
    NetworkInfoData network;
};

class HardwareInfo {
public:
    HardwareInfo();
    ~HardwareInfo();

    bool Initialize();
    void RefreshAll();

    const AllHardwareInfo& GetAllInfo() const { return m_info; }
    const SystemInfoData& GetSystemInfo() const { return m_info.system; }
    const std::vector<CPUInfoData>& GetCPUInfo() const { return m_info.cpus; }
    const MemoryInfoData& GetMemoryInfo() const { return m_info.memory; }
    const std::vector<DiskInfoData>& GetDiskInfo() const { return m_info.disks; }
    const MotherboardInfoData& GetMotherboardInfo() const { return m_info.motherboard; }
    const std::vector<GPUInfoData>& GetGPUInfo() const { return m_info.gpus; }
    const NetworkInfoData& GetNetworkInfo() const { return m_info.network; }

    static std::wstring FormatBytesGB(unsigned long long bytes);
    static std::wstring FormatBytesMB(unsigned long long bytes);
    static std::wstring FormatBytes(unsigned long long bytes);

private:
    void CollectSystemInfo();
    void CollectCPUInfo();
    void CollectMemoryInfo();
    void CollectDiskInfo();
    void CollectMotherboardInfo();
    void CollectGPUInfo();
    void CollectNetworkInfo();

    WMIQuery m_wmi;
    AllHardwareInfo m_info;
    bool m_initialized;
};
