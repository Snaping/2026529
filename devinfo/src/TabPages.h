#pragma once

#include <windows.h>
#include <commctrl.h>
#include "HardwareInfo.h"
#include "PerformanceRating.h"

class TabPages {
public:
    static void CreateTabPages(HWND hParent);
    static void UpdateSystemPage(HWND hParent, const HardwareInfo& info);
    static void UpdateCPUPage(HWND hParent, const HardwareInfo& info);
    static void UpdateMemoryPage(HWND hParent, const HardwareInfo& info);
    static void UpdateDiskPage(HWND hParent, const HardwareInfo& info);
    static void UpdateMotherboardPage(HWND hParent, const HardwareInfo& info);
    static void UpdateGPUPage(HWND hParent, const HardwareInfo& info);
    static void UpdateNetworkPage(HWND hParent, const HardwareInfo& info);
    static void UpdatePerformancePage(HWND hParent, const HardwareInfo& info, const PerformanceScores& scores);
    static void ResizeTabPage(HWND hParent, int width, int height);

    static const int TAB_COUNT = 8;
    static const int IDC_SYSTEM_PAGE = 3000;
    static const int IDC_CPU_PAGE = 3001;
    static const int IDC_MEMORY_PAGE = 3002;
    static const int IDC_DISK_PAGE = 3003;
    static const int IDC_MOTHERBOARD_PAGE = 3004;
    static const int IDC_GPU_PAGE = 3005;
    static const int IDC_NETWORK_PAGE = 3006;
    static const int IDC_PERFORMANCE_PAGE = 3007;

private:
    static void AddInfoRow(HWND hDlg, int& yPos, const wchar_t* label, const wchar_t* value);
    static void AddSeparator(HWND hDlg, int& yPos);
};
