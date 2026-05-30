#pragma once
#include <windows.h>
#include <string>
#include <vector>
#include "Debugger.h"

struct RegisterInfo {
    std::wstring name;
    DWORD64 value;
    int line;
};

class RegistersView {
public:
    RegistersView();
    ~RegistersView();

    static bool RegisterClass(HINSTANCE hInstance);
    HWND Create(HWND hParent, DWORD dwId, HINSTANCE hInstance);

    void SetDebugger(Debugger* debugger);
    void Refresh();

    static LRESULT CALLBACK WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam);

private:
    void OnPaint(HDC hdc);
    void OnSize();
    void UpdateRegisters();

    HWND m_hWnd;
    Debugger* m_debugger;
    std::vector<RegisterInfo> m_registers;
    int m_lineHeight;
    int m_nameWidth;
    int m_valueWidth;
};
