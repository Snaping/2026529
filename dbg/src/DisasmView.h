#pragma once
#include <windows.h>
#include <string>
#include <vector>
#include <map>
#include "Debugger.h"

struct DisasmLine {
    DWORD64 address;
    BYTE bytes[16];
    int byteCount;
    std::wstring mnemonic;
    std::wstring operands;
    bool hasBreakpoint;
    bool isCurrent;
};

class DisasmView {
public:
    DisasmView();
    ~DisasmView();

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
    void OnLButtonDown(int x, int y);

    bool Disassemble(DWORD64 address, DisasmLine& line);
    void UpdateScrollInfo();
    int GetLineFromY(int y);
    void EnsureVisible(int line);

    HWND m_hWnd;
    Debugger* m_debugger;
    DWORD64 m_startAddress;
    DWORD64 m_currentAddress;
    std::vector<DisasmLine> m_lines;
    int m_lineHeight;
    int m_scrollPos;
    int m_maxLines;
    int m_addressWidth;
    int m_bytesWidth;
};
