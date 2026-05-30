#include "HardwareInfo.h"
#include <sstream>
#include <iomanip>

void HardwareInfo::CollectGPUInfo() {
    m_info.gpus.clear();

    auto gpuResults = m_wmi.Query(L"Win32_VideoController", {
        L"Name", L"AdapterCompatibility", L"Caption", L"AdapterRAM",
        L"DriverVersion", L"DriverDate", L"VideoProcessor",
        L"VideoArchitecture", L"VideoMemoryType",
        L"CurrentHorizontalResolution", L"CurrentVerticalResolution",
        L"CurrentBitsPerPixel", L"CurrentRefreshRate",
        L"MaxRefreshRate", L"MinRefreshRate", L"AdapterDACType",
        L"PNPDeviceID", L"Status",
        L"DeviceID", L"InstalledDisplayDrivers"
    });

    for (size_t i = 0; i < gpuResults.size(); ++i) {
        auto& gpu = gpuResults[i];
        GPUInfoData gpuInfo;
        gpuInfo.name = WMIQuery::GetString(gpu, L"Name");
        gpuInfo.manufacturer = WMIQuery::GetString(gpu, L"AdapterCompatibility");
        gpuInfo.caption = WMIQuery::GetString(gpu, L"Caption");
        gpuInfo.adapterRAMBytes = WMIQuery::GetUInt64(gpu, L"AdapterRAM");
        gpuInfo.adapterRAMGB = gpuInfo.adapterRAMBytes / (1024ULL * 1024ULL * 1024ULL);
        gpuInfo.driverVersion = WMIQuery::GetString(gpu, L"DriverVersion");

        std::wstring driverDate = WMIQuery::GetString(gpu, L"DriverDate");
        if (driverDate.length() >= 8) {
            std::wostringstream oss;
            oss << driverDate.substr(0, 4) << L"-"
                << driverDate.substr(4, 2) << L"-"
                << driverDate.substr(6, 2);
            gpuInfo.driverDate = oss.str();
        } else {
            gpuInfo.driverDate = driverDate;
        }

        gpuInfo.videoProcessor = WMIQuery::GetString(gpu, L"VideoProcessor");

        unsigned short arch = static_cast<unsigned short>(WMIQuery::GetInt64(gpu, L"VideoArchitecture"));
        switch (arch) {
            case 1: gpuInfo.videoArchitecture = L"Other"; break;
            case 2: gpuInfo.videoArchitecture = L"Unknown"; break;
            case 3: gpuInfo.videoArchitecture = L"CGA"; break;
            case 4: gpuInfo.videoArchitecture = L"EGA"; break;
            case 5: gpuInfo.videoArchitecture = L"VGA"; break;
            case 6: gpuInfo.videoArchitecture = L"SVGA"; break;
            case 7: gpuInfo.videoArchitecture = L"MDA"; break;
            case 8: gpuInfo.videoArchitecture = L"HGC"; break;
            case 9: gpuInfo.videoArchitecture = L"MCGA"; break;
            case 10: gpuInfo.videoArchitecture = L"8514A"; break;
            case 11: gpuInfo.videoArchitecture = L"XGA"; break;
            case 12: gpuInfo.videoArchitecture = L"Linear Frame Buffer"; break;
            case 160: gpuInfo.videoArchitecture = L"PC-98"; break;
            default: gpuInfo.videoArchitecture = L"Unknown"; break;
        }

        unsigned short memType = static_cast<unsigned short>(WMIQuery::GetInt64(gpu, L"VideoMemoryType"));
        switch (memType) {
            case 1: gpuInfo.videoMemoryType = L"Other"; break;
            case 2: gpuInfo.videoMemoryType = L"Unknown"; break;
            case 3: gpuInfo.videoMemoryType = L"DRAM"; break;
            case 4: gpuInfo.videoMemoryType = L"VRAM"; break;
            case 5: gpuInfo.videoMemoryType = L"SRAM"; break;
            case 6: gpuInfo.videoMemoryType = L"WRAM"; break;
            case 7: gpuInfo.videoMemoryType = L"EDO RAM"; break;
            case 8: gpuInfo.videoMemoryType = L"Burst Synchronous DRAM"; break;
            case 9: gpuInfo.videoMemoryType = L"Pipelined Burst SRAM"; break;
            case 10: gpuInfo.videoMemoryType = L"CDRAM"; break;
            case 11: gpuInfo.videoMemoryType = L"3DRAM"; break;
            case 12: gpuInfo.videoMemoryType = L"SDRAM"; break;
            case 13: gpuInfo.videoMemoryType = L"SGRAM"; break;
            default: gpuInfo.videoMemoryType = L"Unknown"; break;
        }

        gpuInfo.currentHorizontalResolution = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"CurrentHorizontalResolution"));
        gpuInfo.currentVerticalResolution = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"CurrentVerticalResolution"));
        gpuInfo.currentBitsPerPixel = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"CurrentBitsPerPixel"));
        gpuInfo.currentRefreshRate = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"CurrentRefreshRate"));
        gpuInfo.maxRefreshRate = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"MaxRefreshRate"));
        gpuInfo.minRefreshRate = static_cast<unsigned int>(WMIQuery::GetInt64(gpu, L"MinRefreshRate"));
        gpuInfo.adapterDACType = WMIQuery::GetString(gpu, L"AdapterDACType");
        gpuInfo.dedicatedVideoMemoryMB = gpuInfo.adapterRAMBytes / (1024ULL * 1024ULL);
        gpuInfo.sharedSystemMemoryMB = 0;
        gpuInfo.pnpDeviceId = WMIQuery::GetString(gpu, L"PNPDeviceID");
        gpuInfo.status = WMIQuery::GetString(gpu, L"Status");
        std::wstring deviceId = WMIQuery::GetString(gpu, L"DeviceID");
        gpuInfo.isPrimary = (deviceId.find(L"VideoController1") != std::wstring::npos || i == 0);

        m_info.gpus.push_back(gpuInfo);
    }
}
