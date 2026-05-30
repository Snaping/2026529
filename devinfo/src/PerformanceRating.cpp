#include "PerformanceRating.h"
#include <sstream>
#include <iomanip>
#include <algorithm>

PerformanceScores PerformanceRating::Calculate(const AllHardwareInfo& info) {
    PerformanceScores scores = {0};

    if (!info.cpus.empty()) {
        scores.cpuScore = CalculateCPUScore(info.cpus[0]);
    }

    if (!info.gpus.empty()) {
        scores.gpuScore = CalculateGPUScore(info.gpus[0]);
    }

    scores.memoryScore = CalculateMemoryScore(info.memory);
    scores.diskScore = CalculateDiskScore(info.disks);

    scores.totalScore = scores.cpuScore * 0.35 + scores.gpuScore * 0.45 +
                        scores.memoryScore * 0.12 + scores.diskScore * 0.08;

    scores.cpuPercent = std::min(100, static_cast<int>(scores.cpuScore));
    scores.gpuPercent = std::min(100, static_cast<int>(scores.gpuScore));
    scores.memoryPercent = std::min(100, static_cast<int>(scores.memoryScore));
    scores.diskPercent = std::min(100, static_cast<int>(scores.diskScore));

    scores.grade = GetGrade(scores.totalScore);
    scores.description = GetDescription(scores.totalScore);

    return scores;
}

double PerformanceRating::CalculateCPUScore(const CPUInfoData& cpu) {
    double score = 0;

    double baseFrequency = cpu.maxClockSpeedMHz;
    if (baseFrequency < 1000) baseFrequency = 1000;

    int cores = cpu.cores;
    if (cores < 1) cores = 1;

    int threads = cpu.logicalProcessors;
    if (threads < cores) threads = cores;

    double coreScore = cores * 8.0;
    double threadScore = (threads - cores) * 2.5;
    double freqScore = (baseFrequency / 100.0);

    double cacheScore = 0;
    if (cpu.l3CacheSizeKB > 0) {
        cacheScore = std::min(15.0, cpu.l3CacheSizeKB / 1024.0 * 1.2);
    }
    if (cpu.l2CacheSizeKB > 0) {
        cacheScore += std::min(8.0, cpu.l2CacheSizeKB / 1024.0 * 0.8);
    }

    score = coreScore + threadScore + freqScore + cacheScore;

    double factor = 1.0;
    if (cpu.architecture == L"x64") factor = 1.1;

    score *= factor;

    return std::min(100.0, score);
}

double PerformanceRating::CalculateGPUScore(const GPUInfoData& gpu) {
    double score = 0;

    double vramGB = static_cast<double>(gpu.adapterRAMBytes) / (1024.0 * 1024.0 * 1024.0);
    if (vramGB < 1.0) vramGB = 1.0;

    double vramScore = std::min(40.0, vramGB * 5.0);

    std::wstring lowerName = gpu.name;
    for (auto& c : lowerName) c = std::tolower(c);

    double perfFactor = 1.0;

    if (lowerName.find(L"rtx 4090") != std::wstring::npos) perfFactor = 10.0;
    else if (lowerName.find(L"rtx 4080") != std::wstring::npos) perfFactor = 9.0;
    else if (lowerName.find(L"rtx 4070") != std::wstring::npos) perfFactor = 7.5;
    else if (lowerName.find(L"rtx 3090") != std::wstring::npos) perfFactor = 8.0;
    else if (lowerName.find(L"rtx 3080") != std::wstring::npos) perfFactor = 7.0;
    else if (lowerName.find(L"rtx 3070") != std::wstring::npos) perfFactor = 6.0;
    else if (lowerName.find(L"rtx 3060") != std::wstring::npos) perfFactor = 5.0;
    else if (lowerName.find(L"rtx 2080") != std::wstring::npos) perfFactor = 5.5;
    else if (lowerName.find(L"rtx 2070") != std::wstring::npos) perfFactor = 4.8;
    else if (lowerName.find(L"rtx 2060") != std::wstring::npos) perfFactor = 4.2;
    else if (lowerName.find(L"gtx 1080") != std::wstring::npos) perfFactor = 4.5;
    else if (lowerName.find(L"gtx 1070") != std::wstring::npos) perfFactor = 3.8;
    else if (lowerName.find(L"gtx 1060") != std::wstring::npos) perfFactor = 3.2;
    else if (lowerName.find(L"gtx 1660") != std::wstring::npos) perfFactor = 3.5;
    else if (lowerName.find(L"rx 7900") != std::wstring::npos) perfFactor = 8.5;
    else if (lowerName.find(L"rx 7800") != std::wstring::npos) perfFactor = 7.0;
    else if (lowerName.find(L"rx 6900") != std::wstring::npos) perfFactor = 6.5;
    else if (lowerName.find(L"rx 6800") != std::wstring::npos) perfFactor = 5.8;
    else if (lowerName.find(L"rx 6700") != std::wstring::npos) perfFactor = 5.0;
    else if (lowerName.find(L"rx 6600") != std::wstring::npos) perfFactor = 4.2;
    else if (lowerName.find(L"rx 5700") != std::wstring::npos) perfFactor = 4.0;
    else if (lowerName.find(L"rx 580") != std::wstring::npos) perfFactor = 2.8;
    else if (lowerName.find(L"vega") != std::wstring::npos) perfFactor = 3.5;
    else if (lowerName.find(L"nvidia") != std::wstring::npos) perfFactor = 3.0;
    else if (lowerName.find(L"amd") != std::wstring::npos) perfFactor = 2.8;
    else if (lowerName.find(L"intel") != std::wstring::npos) perfFactor = 2.0;
    else perfFactor = 2.0;

    double resolutionScore = 0;
    if (gpu.currentHorizontalResolution >= 3840) resolutionScore = 10;
    else if (gpu.currentHorizontalResolution >= 2560) resolutionScore = 8;
    else if (gpu.currentHorizontalResolution >= 1920) resolutionScore = 6;
    else if (gpu.currentHorizontalResolution >= 1280) resolutionScore = 4;
    else resolutionScore = 2;

    double refreshScore = 0;
    if (gpu.currentRefreshRate >= 144) refreshScore = 8;
    else if (gpu.currentRefreshRate >= 120) refreshScore = 6;
    else if (gpu.currentRefreshRate >= 60) refreshScore = 4;
    else refreshScore = 2;

    score = vramScore * 0.4 + perfFactor * 5.0 * 0.4 + (resolutionScore + refreshScore) * 0.2;

    return std::min(100.0, score * 1.1);
}

double PerformanceRating::CalculateMemoryScore(const MemoryInfoData& memory) {
    double score = 0;

    double totalGB = static_cast<double>(memory.totalCapacityGB);
    if (totalGB < 4) totalGB = 4;

    double capacityScore = std::min(50.0, totalGB * 2.5);

    unsigned int maxSpeed = 0;
    for (auto& mod : memory.modules) {
        if (mod.speedMHz > maxSpeed) maxSpeed = mod.speedMHz;
    }
    if (maxSpeed == 0) maxSpeed = 2133;

    double speedScore = std::min(30.0, maxSpeed / 100.0 * 1.2);

    double channelScore = 0;
    if (memory.usedSlots >= 4) channelScore = 15;
    else if (memory.usedSlots >= 2) channelScore = 10;
    else channelScore = 5;

    double typeScore = 0;
    for (auto& mod : memory.modules) {
        if (mod.memoryType == L"DDR5") typeScore = 10;
        else if (mod.memoryType == L"DDR4") typeScore = 8;
        else if (mod.memoryType == L"DDR3") typeScore = 5;
        else if (mod.memoryType == L"DDR2") typeScore = 3;
        else typeScore = 2;
        break;
    }

    score = capacityScore * 0.4 + speedScore * 0.3 + channelScore * 0.15 + typeScore * 0.15;

    return std::min(100.0, score);
}

double PerformanceRating::CalculateDiskScore(const std::vector<DiskInfoData>& disks) {
    double score = 0;

    if (disks.empty()) return 30;

    unsigned long long totalSSDSpace = 0;
    unsigned long long totalHDDSpace = 0;

    for (auto& disk : disks) {
        if (disk.isSSD) {
            totalSSDSpace += disk.totalSizeGB;
        } else {
            totalHDDSpace += disk.totalSizeGB;
        }
    }

    double ssdScore = 0;
    if (totalSSDSpace > 0) {
        ssdScore = std::min(60.0, static_cast<double>(totalSSDSpace) * 0.8);
        if (totalSSDSpace >= 512) ssdScore += 10;
        if (totalSSDSpace >= 1024) ssdScore += 10;
    }

    double hddScore = 0;
    if (totalHDDSpace > 0) {
        hddScore = std::min(30.0, static_cast<double>(totalHDDSpace) * 0.15);
    }

    double interfaceScore = 0;
    for (auto& disk : disks) {
        std::wstring lower = disk.interfaceType;
        for (auto& c : lower) c = std::tolower(c);
        if (lower.find(L"nvme") != std::wstring::npos) {
            interfaceScore = std::max(interfaceScore, 25.0);
        } else if (lower.find(L"sata") != std::wstring::npos) {
            interfaceScore = std::max(interfaceScore, 15.0);
        } else {
            interfaceScore = std::max(interfaceScore, 8.0);
        }
    }

    score = ssdScore * 0.5 + hddScore * 0.2 + interfaceScore * 0.3;

    return std::min(100.0, score);
}

std::wstring PerformanceRating::GetGrade(double score) {
    if (score >= 95) return L"S+";
    else if (score >= 90) return L"S";
    else if (score >= 85) return L"S-";
    else if (score >= 80) return L"A+";
    else if (score >= 75) return L"A";
    else if (score >= 70) return L"A-";
    else if (score >= 65) return L"B+";
    else if (score >= 60) return L"B";
    else if (score >= 55) return L"B-";
    else if (score >= 50) return L"C+";
    else if (score >= 45) return L"C";
    else if (score >= 40) return L"C-";
    else if (score >= 35) return L"D+";
    else if (score >= 30) return L"D";
    else if (score >= 25) return L"D-";
    else return L"E";
}

std::wstring PerformanceRating::GetDescription(double score) {
    if (score >= 90) return L"顶级游戏性能，可流畅运行所有3A大作4K最高画质";
    else if (score >= 80) return L"旗舰级游戏性能，4K高画质流畅体验";
    else if (score >= 70) return L"高端游戏性能，2K高画质畅玩大多数游戏";
    else if (score >= 60) return L"中高端游戏性能，1080P全高画质流畅运行";
    else if (score >= 50) return L"中端游戏性能，1080P中高画质可玩大多数游戏";
    else if (score >= 40) return L"入门游戏性能，1080P中低画质可玩";
    else if (score >= 30) return L"办公性能，可玩轻度游戏和老游戏";
    else return L"基础办公性能，不适合游戏";
}
