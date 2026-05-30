#pragma once

#include <windows.h>
#include <commctrl.h>
#include "HardwareInfo.h"
#include "PerformanceRating.h"
#include "ExportManager.h"

class MainWindow {
public:
    MainWindow();
    ~MainWindow();

    bool Create(HINSTANCE hInstance);
    int Run();

    static LRESULT CALLBACK WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam);

private:
    bool OnCreate(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam);
    void OnSize(int width, int height);
    void OnCommand(WPARAM wParam, LPARAM lParam);
    void OnTabChanged();
    void OnExport(ExportFormat format);
    void OnRefresh();
    void UpdateInfo();

    HWND m_hWnd;
    HWND m_hTab;
    HWND m_hStatusBar;
    HINSTANCE m_hInstance;

    HardwareInfo m_hardwareInfo;
    PerformanceScores m_scores;
    int m_currentTab;
};
