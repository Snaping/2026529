#include "MemoryView.h"
#include <sstream>
#include <iomanip>

#define MEMORY_CLASS_NAME L"MemoryView"

MemoryView* g_pCurrentMemoryView = nullptr;

MemoryView::MemoryView()
    : m_hWnd(nullptr)
    , m_debugger(nullptr)
    , m_startAddress(0)
    , m_lineHeight(20)
    , m_scrollPos(0)
    , m_bytesPerLine(16)
    , m_maxLines(1000) {
}

MemoryView::~MemoryView() {
}

bool MemoryView::RegisterClass(HINSTANCE hInstance) {
    WNDCLASSEXW wcex = { sizeof(wcex) };
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WindowProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = MEMORY_CLASS_NAME;

    return RegisterClassExW(&wcex) != 0;
}

HWND MemoryView::Create(HWND hParent, DWORD dwId, HINSTANCE hInstance) {
    m_hWnd = CreateWindowExW(
        WS_EX_CLIENTEDGE,
        MEMORY_CLASS_NAME,
        nullptr,
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | WS_HSCROLL,
        0, 0, 0, 0,
        hParent, (HMENU)dwId, hInstance, this
    );
    return m_hWnd;
}

void MemoryView::SetDebugger(Debugger* debugger) {
    m_debugger = debugger;
}

void MemoryView::SetAddress(DWORD64 address) {
    m_startAddress = address & ~0xF;
    m_scrollPos = 0;
}

void MemoryView::Refresh() {
    if (m_hWnd) {
        InvalidateRect(m_hWnd, nullptr, TRUE);
        UpdateScrollInfo();
    }
}

void MemoryView::UpdateScrollInfo() {
    if (!m_hWnd) return;

    RECT rc;
    GetClientRect(m_hWnd, &rc);
    int visibleLines = max(1, (rc.bottom - rc.top) / m_lineHeight);

    SCROLLINFO si = { sizeof(si) };
    si.fMask = SIF_RANGE | SIF_PAGE | SIF_POS;
    si.nMin = 0;
    si.nMax = m_maxLines;
    si.nPage = visibleLines;
    si.nPos = m_scrollPos;
    SetScrollInfo(m_hWnd, SB_VERT, &si, TRUE);
}

void MemoryView::EnsureVisible(int line) {
    RECT rc;
    GetClientRect(m_hWnd, &rc);
    int visibleLines = max(1, (rc.bottom - rc.top) / m_lineHeight);

    if (line < m_scrollPos) {
        m_scrollPos = line;
    } else if (line >= m_scrollPos + visibleLines) {
        m_scrollPos = line - visibleLines + 1;
    }
    UpdateScrollInfo();
}

void MemoryView::OnPaint(HDC hdc) {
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

    int visibleLines = max(1, (rcClient.bottom - rcClient.top) / m_lineHeight);
    int startLine = m_scrollPos;
    int endLine = min(m_maxLines, startLine + visibleLines + 1);

    int addressWidth = 130;
    int hexWidth = 240;
    int asciiX = addressWidth + hexWidth + 10;

    for (int i = startLine; i < endLine; i++) {
        int y = (i - startLine) * m_lineHeight;
        DWORD64 addr = m_startAddress + i * m_bytesPerLine;

        std::wostringstream addrStr;
        addrStr << std::hex << std::setw(16) << std::setfill(L'0') << addr;
        TextOut(hMemDC, 10, y + 2, addrStr.str().c_str(), (int)addrStr.str().length());

        if (m_debugger && m_debugger->GetProcessHandle()) {
            BYTE buffer[16];
            SIZE_T bytesRead;
            std::wostringstream hexStr;
            std::wostringstream asciiStr;

            if (m_debugger->ReadMemory(addr, buffer, m_bytesPerLine, &bytesRead)) {
                for (int j = 0; j < m_bytesPerLine; j++) {
                    if (j < (int)bytesRead) {
                        hexStr << std::hex << std::setw(2) << std::setfill(L'0') << (int)buffer[j] << L" ";

                        if (buffer[j] >= 32 && buffer[j] < 127) {
                            asciiStr << (wchar_t)buffer[j];
                        } else {
                            asciiStr << L".";
                        }
                    } else {
                        hexStr << L"   ";
                        asciiStr << L" ";
                    }

                    if (j == 7) {
                        hexStr << L" ";
                    }
                }
            } else {
                for (int j = 0; j < m_bytesPerLine; j++) {
                    hexStr << L"?? ";
                    asciiStr << L"?";
                    if (j == 7) {
                        hexStr << L" ";
                    }
                }
            }

            TextOut(hMemDC, addressWidth, y + 2, hexStr.str().c_str(), (int)hexStr.str().length());
            TextOut(hMemDC, asciiX, y + 2, asciiStr.str().c_str(), (int)asciiStr.str().length());
        } else {
            std::wstring placeholder = L"?? ?? ?? ?? ?? ?? ?? ??  ?? ?? ?? ?? ?? ?? ?? ??";
            TextOut(hMemDC, addressWidth, y + 2, placeholder.c_str(), (int)placeholder.length());
            placeholder = L"................";
            TextOut(hMemDC, asciiX, y + 2, placeholder.c_str(), (int)placeholder.length());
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

void MemoryView::OnSize() {
    UpdateScrollInfo();
}

void MemoryView::OnVScroll(int nSBCode, int nPos) {
    SCROLLINFO si = { sizeof(si) };
    si.fMask = SIF_ALL;
    GetScrollInfo(m_hWnd, SB_VERT, &si);

    int oldPos = si.nPos;

    switch (nSBCode) {
        case SB_TOP:
            si.nPos = si.nMin;
            break;
        case SB_BOTTOM:
            si.nPos = si.nMax;
            break;
        case SB_LINEUP:
            si.nPos--;
            break;
        case SB_LINEDOWN:
            si.nPos++;
            break;
        case SB_PAGEUP:
            si.nPos -= (int)si.nPage;
            break;
        case SB_PAGEDOWN:
            si.nPos += (int)si.nPage;
            break;
        case SB_THUMBTRACK:
            si.nPos = nPos;
            break;
    }

    si.nPos = max(si.nMin, min(si.nPos, si.nMax - (int)si.nPage + 1));

    if (si.nPos != oldPos) {
        m_scrollPos = si.nPos;
        SetScrollInfo(m_hWnd, SB_VERT, &si, TRUE);
        InvalidateRect(m_hWnd, nullptr, TRUE);
    }
}

void MemoryView::OnKeyDown(WPARAM key) {
    switch (key) {
        case VK_UP:
            OnVScroll(SB_LINEUP, 0);
            break;
        case VK_DOWN:
            OnVScroll(SB_LINEDOWN, 0);
            break;
        case VK_PRIOR:
            OnVScroll(SB_PAGEUP, 0);
            break;
        case VK_NEXT:
            OnVScroll(SB_PAGEDOWN, 0);
            break;
        case VK_HOME:
            OnVScroll(SB_TOP, 0);
            break;
        case VK_END:
            OnVScroll(SB_BOTTOM, 0);
            break;
    }
}

LRESULT CALLBACK MemoryView::WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    MemoryView* pThis = nullptr;

    if (uMsg == WM_CREATE) {
        CREATESTRUCT* pCreate = (CREATESTRUCT*)lParam;
        pThis = (MemoryView*)pCreate->lpCreateParams;
        SetWindowLongPtr(hWnd, GWLP_USERDATA, (LONG_PTR)pThis);
        pThis->m_hWnd = hWnd;
        g_pCurrentMemoryView = pThis;
    } else {
        pThis = (MemoryView*)GetWindowLongPtr(hWnd, GWLP_USERDATA);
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

        case WM_VSCROLL:
            pThis->OnVScroll(LOWORD(wParam), HIWORD(wParam));
            return 0;

        case WM_KEYDOWN:
            pThis->OnKeyDown(wParam);
            return 0;

        case WM_ERASEBKGND:
            return 1;
    }

    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}
