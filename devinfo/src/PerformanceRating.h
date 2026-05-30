#pragma once

#include "HardwareInfo.h"
#include <string>

struct PerformanceScores {
    double cpuScore;
    double gpuScore;
    double memoryScore;
    double diskScore;
    double totalScore;
    std::wstring grade;
    std::wstring description;

    int cpuPercent;
    int gpuPercent;
    int memoryPercent;
    int diskPercent;
};

class PerformanceRating {
public:
    static PerformanceScores Calculate(const AllHardwareInfo& info);

private:
    static double CalculateCPUScore(const CPUInfoData& cpu);
    static double CalculateGPUScore(const GPUInfoData& gpu);
    static double CalculateMemoryScore(const MemoryInfoData& memory);
    static double CalculateDiskScore(const std::vector<DiskInfoData>& disks);
    static std::wstring GetGrade(double score);
    static std::wstring GetDescription(double score);
};
