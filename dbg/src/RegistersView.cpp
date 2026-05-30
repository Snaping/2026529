#include "RegistersView.h"
#include <sstream>
#include <iomanip>

#define REGISTERS_CLASS_NAME L"RegistersView"

RegistersView* g_pCurrentRegistersView = nullptr;

RegistersView::RegistersView()
    : m_hWnd(nullptr)
    , m_debugger(nullptr)
    , m_lineHeight(20)
    , m_nameWidth(80)
    , m_valueWidth(180) {
}

RegistersView::~RegistersView() {
}

bool RegistersView::RegisterClass(HINSTANCE hInstance) {
    WNDCLASSEXW wcex = { sizeof(wcex) };
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WindowProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = REGISTERS_CLASS_NAME;

    return RegisterClassExW(&wcex) != 0;
}

HWND RegistersView::Create(HWND hParent, DWORD dwId, HINSTANCE hInstance) {
    m_hWnd = CreateWindowExW(
        WS_EX_CLIENTEDGE,
        REGISTERS_CLASS_NAME,
        nullptr,
        WS_CHILD | WS_VISIBLE,
        0, 0, 0, 0,
        hParent, (HMENU)dwId, hInstance, this
    );
    return m_hWnd;
}

void RegistersView::SetDebugger(Debugger* debugger) {
    m_debugger = debugger;
    UpdateRegisters();
}

void RegistersView::Refresh() {
    UpdateRegisters();
    if (m_hWnd) {
        InvalidateRect(m_hWnd, nullptr, TRUE);
    }
}

void RegistersView::UpdateRegisters() {
    m_registers.clear();

    if (!m_debugger || !m_debugger->GetProcessHandle()) {
        const wchar_t* regNames[] = {
            L"RAX", L"RBX", L"RCX", L"RDX",
            L"RSI", L"RDI", L"RBP", L"RSP",
            L"R8",  L"R9",  L"R10", L"R11",
            L"R12", L"R13", L"R14", L"R15",
            L"RIP", L"EFL"
        };

        for (int i = 0; i < 18; i++) {
            RegisterInfo info;
            info.name = regNames[i];
            info.value = 0;
            info.line = i;
            m_registers.push_back(info);
        }
        return;
    }

    CONTEXT ctx;
    if (!m_debugger->GetRegisters(ctx)) {
        return;
    }

    RegisterInfo info;

    info.name = L"RAX"; info.value = ctx.Rax; info.line = 0; m_registers.push_back(info);
    info.name = L"RBX"; info.value = ctx.Rbx; info.line = 1; m_registers.push_back(info);
    info.name = L"RCX"; info.value = ctx.Rcx; info.line = 2; m_registers.push_back(info);
    info.name = L"RDX"; info.value = ctx.Rdx; info.line = 3; m_registers.push_back(info);
    info.name = L"RSI"; info.value = ctx.Rsi; info.line = 4; m_registers.push_back(info);
    info.name = L"RDI"; info.value = ctx.Rdi; info.line = 5; m_registers.push_back(info);
    info.name = L"RBP"; info.value = ctx.Rbp; info.line = 6; m_registers.push_back(info);
    info.name = L"RSP"; info.value = ctx.Rsp; info.line = 7; m_registers.push_back(info);
    info.name = L"R8";  info.value = ctx.R8;  info.line = 8;  m_registers.push_back(info);
    info.name = L"R9";  info.value = ctx.R9;  info.line = 9;  m_registers.push_back(info);
    info.name = L"R10"; info.value = ctx.R10; info.line = 10; m_registers.push_back(info);
    info.name = L"R11"; info.value = ctx.R11; info.line = 11; m_registers.push_back(info);
    info.name = L"R12"; info.value = ctx.R12; info.line = 12; m_registers.push_back(info);
    info.name = L"R13"; info.value = ctx.R13; info.line = 13; m_registers.push_back(info);
    info.name = L"R14"; info.value = ctx.R14; info.line = 14; m_registers.push_back(info);
    info.name = L"R15"; info.value = ctx.R15; info.line = 15; m_registers.push_back(info);
    info.name = L"RIP"; info.value = ctx.Rip; info.line = 16; m_registers.push_back(info);
    info.name = L"EFL"; info.value = ctx.EFlags; info.line = 17; m_registers.push_back(info);
}

void RegistersView::OnPaint(HDC hdc) {
    PAINTSTRUCT ps;
    HDC hMemDC = BeginPaint(m_hWnd, &ps);

    RECT rcClient;
    GetClientRect(m_hWnd, &rcClient);

    RECT rcMem;
    rcMem.left = 0;
    rcMem.top = 0;
    rcMem.right = rcClient.right;
    rcMem.bottom = rcClient.bottom;

    HBITMAP hMemBmp = CreateCompatibleBitmap(hMemDC, rcMem.right, rcMem.bottom);
    HBITMAP hOldBmp = (HBITMAP)SelectObject(hMemDC, hMemBmp);

    FillRect(hMemDC, &rcMem, (HBRUSH)(COLOR_WINDOW + 1));

    HFONT hFont = CreateFontW(14, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
                              DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
                              DEFAULT_QUALITY, FIXED_PITCH | FF_MODERN, L"Consolas");
    if (!hFont) {
        hFont = (HFONT)GetStockObject(DEFAULT_GUI_FONT);
    }
    HFONT hOldFont = (HFONT)SelectObject(hMemDC, hFont);

    SetTextColor(hMemDC, GetSysColor(COLOR_WINDOWTEXT));
    SetBkColor(hMemDC, GetSysColor(COLOR_WINDOW));

    int col1X = 10;
    int col2X = 80;
    int col3X = 220;

    for (auto& reg : m_registers) {
        int y = reg.line * m_lineHeight;

        if (reg.name == L"RIP") {
            RECT rcHighlight = { 0, y, rcClient.right, y + m_lineHeight };
            FillRect(hMemDC, &rcHighlight, CreateSolidBrush(RGB(200, 230, 255)));
        }

        TextOut(hMemDC, col1X, y + 2, reg.name.c_str(), (int)reg.name.length());

        std::wostringstream oss;
        oss << L"0x" << std::hex << std::setw(16) << std::setfill(L'0') << reg.value;
        TextOut(hMemDC, col2X, y + 2, oss.str().c_str(), (int)oss.str().length());

        if (reg.name == L"EFL") {
            std::wstring flags;
            if (reg.value & 0x0001) flags += L"C"; else flags += L".";
            if (reg.value & 0x0004) flags += L"P"; else flags += L".";
            if (reg.value & 0x0010) flags += L"A"; else flags += L".";
            if (reg.value & 0x0040) flags += L"Z"; else flags += L".";
            if (reg.value & 0x0080) flags += L"S"; else flags += L".";
            if (reg.value & 0x0100) flags += L"T"; else flags += L".";
            if (reg.value & 0x0200) flags += L"I"; else flags += L".";
            if (reg.value & 0x0400) flags += L"D"; else flags += L".";
            if (reg.value & 0x0800) flags += L"O"; else flags += L".";
            TextOut(hMemDC, col3X, y + 2, flags.c_str(), (int)flags.length());
        }
    }

    SelectObject(hMemDC, hOldFont);
    DeleteObject(hFont);

    BitBlt(ps.hdc, ps.rcPaint.left, ps.rcPaint.top,
           ps.rcPaint.right - ps.rcPaint.left, ps.rcPaint.bottom - ps.rcPaint.top,
           hMemDC, ps.rcPaint.left, ps.rcPaint.top, SRCCOPY);

    SelectObject(hMemDC, hOldBmp);
    DeleteObject(hMemBmp);
    EndPaint(m_hWnd, &ps);
}

void RegistersView::OnSize() {
    InvalidateRect(m_hWnd, nullptr, TRUE);
}

LRESULT CALLBACK RegistersView::WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    RegistersView* pThis = nullptr;

    if (uMsg == WM_CREATE) {
        CREATESTRUCT* pCreate = (CREATESTRUCT*)lParam;
        pThis = (RegistersView*)pCreate->lpCreateParams;
        SetWindowLongPtr(hWnd, GWLP_USERDATA, (LONG_PTR)pThis);
        pThis->m_hWnd = hWnd;
        g_pCurrentRegistersView = pThis;
        pThis->UpdateRegisters();
    } else {
        pThis = (RegistersView*)GetWindowLongPtr(hWnd, GWLP_USERDATA);
    }

    if (!pThis) {
        return DefWindowProc(hWnd, uMsg, wParam, lParam);
    }

    switch (uMsg) {
        case WM_PAINT:
            pThis->OnPaint(nullptr);
            return 0;

        case WM_SIZE:
            pThis->OnSize();
            return 0;

        case WM_ERASEBKGND:
            return 1;
    }

    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}
