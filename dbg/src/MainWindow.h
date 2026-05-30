#pragma once
#include <windows.h>
#include <windowsx.h>
#include <string>
#include "Debugger.h"

class DisasmView;
class MemoryView;
class RegistersView;

#define ID_FILE_LAUNCH 1001
#define ID_FILE_ATTACH 1002
#define ID_FILE_EXIT 1003
#define ID_DEBUG_RUN 1004
#define ID_DEBUG_STEPINTO 1005
#define ID_DEBUG_STEPOVER 1006
#define ID_DEBUG_BREAKPOINT 1007
#define ID_VIEW_MEMORY 1008
#define ID_VIEW_REGISTERS 1009
#define ID_VIEW_DISASM 1010

#define IDC_DISASM_VIEW 2001
#define IDC_MEMORY_VIEW 2002
#define IDC_REGISTERS_VIEW 2003
#define IDC_TOOLBAR 2004
#define IDC_STATUS 2005
#define IDC_ADDRESS_EDIT 2006
#define IDC_GOTO_BUTTON 2007

#define WM_DEBUG_EVENT (WM_USER + 100)
#define WM_DEBUG_PAUSED (WM_USER + 101)
#define WM_DEBUG_RESUMED (WM_USER + 102)
#define WM_DEBUG_EXIT (WM_USER + 103)

class MainWindow {
public:
    MainWindow();
    ~MainWindow();

    bool Create(HINSTANCE hInstance);
    int Run();

    static LRESULT CALLBACK WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam);

private:
    bool RegisterClass(HINSTANCE hInstance);
    bool CreateWindows();
    void UpdateLayout();
    void UpdateStatus();

    void OnLaunchProcess();
    void OnAttachProcess();
    void OnRun();
    void OnStepInto();
    void OnStepOver();
    void OnToggleBreakpoint();
    void OnDebugPaused();
    void OnDebugResumed();
    void OnDebugExit();
    void OnGotoAddress();

    void UpdateAllViews();

    HWND m_hWnd;
    HWND m_hToolBar;
    HWND m_hStatusBar;
    HWND m_hDisasmView;
    HWND m_hMemoryView;
    HWND m_hRegistersView;
    HWND m_hAddressEdit;
    HWND m_hGotoButton;

    DisasmView* m_pDisasmView;
    MemoryView* m_pMemoryView;
    RegistersView* m_pRegistersView;

    HINSTANCE m_hInstance;
    Debugger m_debugger;
    DWORD64 m_currentViewAddress;
    bool m_fShowMemory;
    bool m_fShowRegisters;
};
