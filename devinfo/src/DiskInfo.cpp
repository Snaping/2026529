#include "HardwareInfo.h"

void HardwareInfo::CollectDiskInfo() {
    m_info.disks.clear();

    auto diskResults = m_wmi.Query(L"Win32_DiskDrive", {
        L"Model", L"Manufacturer", L"InterfaceType", L"MediaType",
        L"Size", L"Partitions", L"TotalCylinders", L"TotalHeads",
        L"SectorsPerTrack", L"BytesPerSector", L"SerialNumber",
        L"FirmwareRevision", L"Capabilities", L"Status", L"StatusInfo"
    });

    for (auto& disk : diskResults) {
        DiskInfoData diskInfo;
        diskInfo.model = WMIQuery::GetString(disk, L"Model");
        diskInfo.manufacturer = WMIQuery::GetString(disk, L"Manufacturer");
        diskInfo.interfaceType = WMIQuery::GetString(disk, L"InterfaceType");
        diskInfo.mediaType = WMIQuery::GetString(disk, L"MediaType");
        diskInfo.totalSizeGB = WMIQuery::GetUInt64(disk, L"Size") / (1024ULL * 1024ULL * 1024ULL);
        diskInfo.freeSpaceGB = 0;
        diskInfo.partitions = static_cast<unsigned int>(WMIQuery::GetInt64(disk, L"Partitions"));
        diskInfo.cylinders = static_cast<unsigned int>(WMIQuery::GetInt64(disk, L"TotalCylinders"));
        diskInfo.heads = static_cast<unsigned int>(WMIQuery::GetInt64(disk, L"TotalHeads"));
        diskInfo.sectorsPerTrack = static_cast<unsigned int>(WMIQuery::GetInt64(disk, L"SectorsPerTrack"));
        diskInfo.bytesPerSector = WMIQuery::GetUInt64(disk, L"BytesPerSector");
        diskInfo.serialNumber = WMIQuery::GetString(disk, L"SerialNumber");
        diskInfo.firmwareRevision = WMIQuery::GetString(disk, L"FirmwareRevision");
        diskInfo.status = WMIQuery::GetString(disk, L"Status");
        diskInfo.sMARTEnabled = false;
        diskInfo.sMARTStatus = L"Unknown";
        diskInfo.sMARTHealthPercent = 0;
        diskInfo.isSSD = false;

        std::wstring mediaTypeLower = diskInfo.mediaType;
        for (auto& c : mediaTypeLower) c = std::tolower(c);
        if (mediaTypeLower.find(L"ssd") != std::wstring::npos ||
            mediaTypeLower.find(L"solid state") != std::wstring::npos) {
            diskInfo.isSSD = true;
        }

        if (diskInfo.model.empty() && diskInfo.interfaceType.empty()) {
            continue;
        }

        m_info.disks.push_back(diskInfo);
    }

    auto logicalDisks = m_wmi.Query(L"Win32_LogicalDisk", {
        L"DeviceID", L"FreeSpace", L"Size", L"DriveType"
    });

    for (auto& ld : logicalDisks) {
        unsigned int driveType = static_cast<unsigned int>(WMIQuery::GetInt64(ld, L"DriveType"));
        if (driveType == 3) {
            unsigned long long freeSpace = WMIQuery::GetUInt64(ld, L"FreeSpace");
            unsigned long long size = WMIQuery::GetUInt64(ld, L"Size");
            for (auto& disk : m_info.disks) {
                if (size >= disk.totalSizeGB * 1024ULL * 1024ULL * 1024ULL * 0.9 &&
                    size <= disk.totalSizeGB * 1024ULL * 1024ULL * 1024ULL * 1.1) {
                    disk.freeSpaceGB += freeSpace / (1024ULL * 1024ULL * 1024ULL);
                }
            }
        }
    }
}
