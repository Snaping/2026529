#include "DisasmView.h"
#include <windowsx.h>
#include <sstream>
#include <iomanip>

#define DISASM_CLASS_NAME L"DisasmView"

DisasmView* g_pCurrentDisasmView = nullptr;

DisasmView::DisasmView()
    : m_hWnd(nullptr)
    , m_debugger(nullptr)
    , m_startAddress(0)
    , m_currentAddress(0)
    , m_lineHeight(20)
    , m_scrollPos(0)
    , m_maxLines(1000)
    , m_addressWidth(120)
    , m_bytesWidth(150) {
}

DisasmView::~DisasmView() {
}

bool DisasmView::RegisterClass(HINSTANCE hInstance) {
    WNDCLASSEXW wcex = { sizeof(wcex) };
    wcex.style = CS_HREDRAW | CS_VREDRAW | CS_DBLCLKS;
    wcex.lpfnWndProc = WindowProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = DISASM_CLASS_NAME;

    return RegisterClassExW(&wcex) != 0;
}

HWND DisasmView::Create(HWND hParent, DWORD dwId, HINSTANCE hInstance) {
    m_hWnd = CreateWindowExW(
        WS_EX_CLIENTEDGE,
        DISASM_CLASS_NAME,
        nullptr,
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | WS_HSCROLL,
        0, 0, 0, 0,
        hParent, (HMENU)dwId, hInstance, this
    );
    return m_hWnd;
}

void DisasmView::SetDebugger(Debugger* debugger) {
    m_debugger = debugger;
}

void DisasmView::SetAddress(DWORD64 address) {
    m_startAddress = address;
    m_currentAddress = address;
    m_scrollPos = 0;
}

void DisasmView::Refresh() {
    if (m_hWnd) {
        InvalidateRect(m_hWnd, nullptr, TRUE);
        UpdateScrollInfo();
    }
}

bool DisasmView::Disassemble(DWORD64 address, DisasmLine& line) {
    line.address = address;
    line.byteCount = 0;
    line.mnemonic = L"";
    line.operands = L"";
    line.hasBreakpoint = false;
    line.isCurrent = false;

    if (!m_debugger || !m_debugger->GetProcessHandle()) {
        return false;
    }

    SIZE_T bytesRead;
    if (!m_debugger->ReadMemory(address, line.bytes, sizeof(line.bytes), &bytesRead)) {
        return false;
    }
    line.byteCount = min((int)bytesRead, 16);

    if (line.byteCount < 1) {
        return false;
    }

    auto& bps = m_debugger->GetBreakpoints();
    line.hasBreakpoint = (bps.find(address) != bps.end());
    line.isCurrent = (address == m_debugger->GetCurrentAddress());

    BYTE* code = line.bytes;
    int len = line.byteCount;

    std::wostringstream mnemonic, operands;

    if (len >= 1) {
        switch (code[0]) {
            case 0xCC:
                line.mnemonic = L"INT";
                line.operands = L"3";
                line.byteCount = 1;
                break;
            case 0x90:
                line.mnemonic = L"NOP";
                line.byteCount = 1;
                break;
            case 0x50: case 0x51: case 0x52: case 0x53:
            case 0x54: case 0x55: case 0x56: case 0x57:
                line.mnemonic = L"PUSH";
                line.operands = std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[(code[0] - 0x50) * 2] +
                                 std::wstring(L"AXCXDXBXSPBPSIDI")[(code[0] - 0x50) * 2 + 1];
                line.byteCount = 1;
                break;
            case 0x58: case 0x59: case 0x5A: case 0x5B:
            case 0x5C: case 0x5D: case 0x5E: case 0x5F:
                line.mnemonic = L"POP";
                line.operands = std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[(code[0] - 0x58) * 2] +
                                 std::wstring(L"AXCXDXBXSPBPSIDI")[(code[0] - 0x58) * 2 + 1];
                line.byteCount = 1;
                break;
            case 0xE8:
                if (len >= 5) {
                    line.mnemonic = L"CALL";
                    DWORD disp = *(DWORD*)(code + 1);
                    DWORD64 target = address + 5 + disp;
                    std::wostringstream oss;
                    oss << L"0x" << std::hex << std::setw(16) << std::setfill(L'0') << target;
                    line.operands = oss.str();
                    line.byteCount = 5;
                }
                break;
            case 0xE9:
                if (len >= 5) {
                    line.mnemonic = L"JMP";
                    DWORD disp = *(DWORD*)(code + 1);
                    DWORD64 target = address + 5 + disp;
                    std::wostringstream oss;
                    oss << L"0x" << std::hex << std::setw(16) << std::setfill(L'0') << target;
                    line.operands = oss.str();
                    line.byteCount = 5;
                }
                break;
            case 0x74: case 0x75: case 0x72: case 0x73:
            case 0x7C: case 0x7D: case 0x7E: case 0x7F:
            case 0x76: case 0x77:
                if (len >= 2) {
                    const wchar_t* names[] = { L"JE", L"JNE", L"JB", L"JAE", L"JL", L"JGE", L"JLE", L"JG", L"JBE", L"JA" };
                    int idx = (code[0] - 0x72) / 2;
                    if (idx >= 0 && idx < 10) {
                        line.mnemonic = names[idx];
                        CHAR disp = (CHAR)code[1];
                        DWORD64 target = address + 2 + disp;
                        std::wostringstream oss;
                        oss << L"0x" << std::hex << std::setw(16) << std::setfill(L'0') << target;
                        line.operands = oss.str();
                        line.byteCount = 2;
                    }
                }
                break;
            case 0xEB:
                if (len >= 2) {
                    line.mnemonic = L"JMP";
                    CHAR disp = (CHAR)code[1];
                    DWORD64 target = address + 2 + disp;
                    std::wostringstream oss;
                    oss << L"0x" << std::hex << std::setw(16) << std::setfill(L'0') << target;
                    line.operands = oss.str();
                    line.byteCount = 2;
                }
                break;
            case 0x83:
                if (len >= 3 && (code[1] & 0xF8) == 0xC0) {
                    line.mnemonic = (code[1] == 0xC0) ? L"ADD" : L"SUB";
                    int reg = code[1] & 0x07;
                    line.operands = std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[reg * 2] +
                                     std::wstring(L"AXCXDXBXSPBPSIDI")[reg * 2 + 1];
                    std::wostringstream oss;
                    oss << L", 0x" << std::hex << (int)code[2];
                    line.operands += oss.str();
                    line.byteCount = 3;
                }
                break;
            case 0x8B:
                if (len >= 2 && (code[1] & 0xC0) == 0xC0) {
                    line.mnemonic = L"MOV";
                    int dst = (code[1] >> 3) & 0x07;
                    int src = code[1] & 0x07;
                    line.operands = std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[dst * 2] +
                                     std::wstring(L"AXCXDXBXSPBPSIDI")[dst * 2 + 1] + L", " +
                                     std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[src * 2] +
                                     std::wstring(L"AXCXDXBXSPBPSIDI")[src * 2 + 1];
                    line.byteCount = 2;
                }
                break;
            case 0xB8: case 0xB9: case 0xBA: case 0xBB:
            case 0xBC: case 0xBD: case 0xBE: case 0xBF:
                if (len >= 5) {
                    line.mnemonic = L"MOV";
                    int reg = code[0] - 0xB8;
                    line.operands = std::wstring(L"R") + L"AXCXDXBXSPBPSIDI"[reg * 2] +
                                     std::wstring(L"AXCXDXBXSPBPSIDI")[reg * 2 + 1];
                    std::wostringstream oss;
                    oss << L", 0x" << std::hex << std::setw(8) << std::setfill(L'0') << *(DWORD*)(code + 1);
                    line.operands += oss.str();
                    line.byteCount = 5;
                }
                break;
            case 0xC3:
                line.mnemonic = L"RET";
                line.byteCount = 1;
                break;
            case 0xC2:
                if (len >= 3) {
                    line.mnemonic = L"RET";
                    std::wostringstream oss;
                    oss << L"0x" << std::hex << *(WORD*)(code + 1);
                    line.operands = oss.str();
                    line.byteCount = 3;
                }
                break;
            default:
                line.mnemonic = L"DB";
                std::wostringstream oss;
                oss << L"0x" << std::hex << std::setw(2) << std::setfill(L'0') << (int)code[0];
                line.operands = oss.str();
                line.byteCount = 1;
                break;
        }
    }

    return true;
}

void DisasmView::UpdateScrollInfo() {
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

int DisasmView::GetLineFromY(int y) {
    return y / m_lineHeight + m_scrollPos;
}

void DisasmView::EnsureVisible(int line) {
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

void DisasmView::OnPaint(HDC hdc) {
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

    DWORD64 addr = m_startAddress;
    for (int i = 0; i < startLine; i++) {
        DisasmLine dummy;
        if (Disassemble(addr, dummy)) {
            addr += max(1, dummy.byteCount);
        } else {
            addr += 1;
        }
    }

    for (int i = startLine; i < endLine; i++) {
        int y = (i - startLine) * m_lineHeight;

        DisasmLine line;
        if (Disassemble(addr, line)) {
            if (line.isCurrent) {
                RECT rcHighlight = { 0, y, rcClient.right, y + m_lineHeight };
                FillRect(hMemDC, &rcHighlight, CreateSolidBrush(RGB(200, 230, 255)));
            }

            if (line.hasBreakpoint) {
                RECT rcBp = { 2, y + 2, 16, y + m_lineHeight - 2 };
                HBRUSH hBrush = CreateSolidBrush(RGB(255, 100, 100));
                FillRect(hMemDC, &rcBp, hBrush);
                DeleteObject(hBrush);
                SetTextColor(hMemDC, RGB(255, 255, 255));
                TextOut(hMemDC, 5, y + 2, L"B", 1);
                SetTextColor(hMemDC, GetSysColor(COLOR_WINDOWTEXT));
            }

            std::wostringstream addrStr;
            addrStr << std::hex << std::setw(16) << std::setfill(L'0') << line.address;
            TextOut(hMemDC, 20, y + 2, addrStr.str().c_str(), (int)addrStr.str().length());

            std::wostringstream bytesStr;
            for (int j = 0; j < min(line.byteCount, 8); j++) {
                bytesStr << std::hex << std::setw(2) << std::setfill(L'0') << (int)line.bytes[j] << L" ";
            }
            TextOut(hMemDC, m_addressWidth + 20, y + 2, bytesStr.str().c_str(), (int)bytesStr.str().length());

            TextOut(hMemDC, m_addressWidth + m_bytesWidth + 20, y + 2,
                    line.mnemonic.c_str(), (int)line.mnemonic.length());

            TextOut(hMemDC, m_addressWidth + m_bytesWidth + 100, y + 2,
                    line.operands.c_str(), (int)line.operands.length());

            addr += max(1, line.byteCount);
        } else {
            std::wostringstream addrStr;
            addrStr << std::hex << std::setw(16) << std::setfill(L'0') << addr;
            TextOut(hMemDC, 20, y + 2, addrStr.str().c_str(), (int)addrStr.str().length());
            TextOut(hMemDC, m_addressWidth + 20, y + 2, L"??", 2);
            TextOut(hMemDC, m_addressWidth + m_bytesWidth + 20, y + 2, L"DB", 2);
            TextOut(hMemDC, m_addressWidth + m_bytesWidth + 100, y + 2, L"??", 2);
            addr += 1;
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

void DisasmView::OnSize() {
    UpdateScrollInfo();
}

void DisasmView::OnVScroll(int nSBCode, int nPos) {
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

void DisasmView::OnKeyDown(WPARAM key) {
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

void DisasmView::OnLButtonDown(int x, int y) {
    SetFocus(m_hWnd);

    int line = GetLineFromY(y);
    DWORD64 addr = m_startAddress;

    for (int i = 0; i < line; i++) {
        DisasmLine dummy;
        if (Disassemble(addr, dummy)) {
            addr += max(1, dummy.byteCount);
        } else {
            addr += 1;
        }
    }

    if (m_debugger && x > 0 && x < 20) {
        m_debugger->ToggleBreakpoint(addr);
        InvalidateRect(m_hWnd, nullptr, TRUE);
    }
}

LRESULT CALLBACK DisasmView::WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    DisasmView* pThis = nullptr;

    if (uMsg == WM_CREATE) {
        CREATESTRUCT* pCreate = (CREATESTRUCT*)lParam;
        pThis = (DisasmView*)pCreate->lpCreateParams;
        SetWindowLongPtr(hWnd, GWLP_USERDATA, (LONG_PTR)pThis);
        pThis->m_hWnd = hWnd;
        g_pCurrentDisasmView = pThis;
    } else {
        pThis = (DisasmView*)GetWindowLongPtr(hWnd, GWLP_USERDATA);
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

        case WM_LBUTTONDOWN:
            pThis->OnLButtonDown(GET_X_LPARAM(lParam), GET_Y_LPARAM(lParam));
            return 0;

        case WM_ERASEBKGND:
            return 1;
    }

    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}
