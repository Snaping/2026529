#pragma once
#include <windows.h>
#include <string>
#include <vector>
#include "Debugger.h"

class MemoryView {
public:
    MemoryView();
    ~MemoryView();

    static bool RegisterClass(HINSTANCE hInstance);
    HWND Create(HWND hParent, DWORD dwId, HINSTANCE hInstance);

    void SetDebugger(Debugger* debugger);
    void SetAddress(DWORD64 address);
    void Refresh();

    static LRESULT CALLBACK WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam);

private:
    void OnPaint(HDC hdc);
    void OnSize();
    void OnVScroll(int nSBCode, int nPos);
    void OnKeyDown(WPARAM key);

    void UpdateScrollInfo();
    void EnsureVisible(int line);

    HWND m_hWnd;
    Debugger* m_debugger;
    DWORD64 m_startAddress;
    int m_lineHeight;
    int m_scrollPos;
    int m_bytesPerLine;
    int m_maxLines;
};
