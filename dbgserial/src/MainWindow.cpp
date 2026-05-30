#include "MainWindow.h"
#include <windows.h>
#include <commctrl.h>
#include <commdlg.h>
#include <sstream>
#include <iomanip>
#include <chrono>
#include <ctime>
#include <fstream>

#pragma comment(lib, "comctl32.lib")
#pragma comment(lib, "comdlg32.lib")

#define WM_SERIAL_DATA     (WM_USER + 1)
#define WM_SERIAL_ERROR    (WM_USER + 2)

MainWindow::MainWindow()
    : m_hwnd(nullptr)
    , m_hInstance(nullptr)
    , m_hLabelPort(nullptr)
    , m_hLabelBaud(nullptr)
    , m_hLabelData(nullptr)
    , m_hLabelStop(nullptr)
    , m_hLabelParity(nullptr)
    , m_hComboPort(nullptr)
    , m_hComboBaudRate(nullptr)
    , m_hComboDataBits(nullptr)
    , m_hComboStopBits(nullptr)
    , m_hComboParity(nullptr)
    , m_hBtnOpen(nullptr)
    , m_hBtnClose(nullptr)
    , m_hBtnRefresh(nullptr)
    , m_hEditSend(nullptr)
    , m_hEditRecv(nullptr)
    , m_hBtnSend(nullptr)
    , m_hBtnClearRecv(nullptr)
    , m_hBtnClearSend(nullptr)
    , m_hBtnSaveRecv(nullptr)
    , m_hBtnSendFile(nullptr)
    , m_hChkHexSend(nullptr)
    , m_hChkHexRecv(nullptr)
    , m_hChkTimestamp(nullptr)
    , m_hChkAutoScroll(nullptr)
    , m_hStatusBar(nullptr)
    , m_hLabelRecv(nullptr)
    , m_hLabelSend(nullptr)
    , m_crBg(RGB(1, 1, 1))
    , m_crFg(RGB(0, 255, 0))
    , m_crSend(RGB(255, 255, 0))
    , m_crRecv(RGB(0, 255, 0))
    , m_crBtnBg(RGB(40, 40, 40))
    , m_crBtnBgHover(RGB(60, 60, 60))
    , m_crBtnBorder(RGB(80, 80, 80))
    , m_crBtnTextDisabled(RGB(100, 100, 100))
    , m_hBgBrush(nullptr)
    , m_nConfigBarH(80)
    , m_nRightPanelW(120)
{
    m_hBgBrush = CreateSolidBrush(m_crBg);

    m_serial.SetReceiveCallback([this](const BYTE* data, DWORD size) {
        std::vector<BYTE> copy(data, data + size);
        PostMessage(m_hwnd, WM_SERIAL_DATA, 0, reinterpret_cast<LPARAM>(new std::vector<BYTE>(copy)));
    });

    m_serial.SetErrorCallback([this](const std::wstring& error) {
        PostMessage(m_hwnd, WM_SERIAL_ERROR, 0, reinterpret_cast<LPARAM>(new std::wstring(error)));
    });
}

MainWindow::~MainWindow()
{
    if (m_hBgBrush) {
        DeleteObject(m_hBgBrush);
    }
}

bool MainWindow::Create(HINSTANCE hInstance)
{
    m_hInstance = hInstance;

    INITCOMMONCONTROLSEX icex = {};
    icex.dwSize = sizeof(INITCOMMONCONTROLSEX);
    icex.dwICC = ICC_WIN95_CLASSES;
    InitCommonControlsEx(&icex);

    WNDCLASSEXW wc = {};
    wc.cbSize = sizeof(WNDCLASSEXW);
    wc.style = CS_HREDRAW | CS_VREDRAW;
    wc.lpfnWndProc = WindowProc;
    wc.hInstance = hInstance;
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hbrBackground = m_hBgBrush;
    wc.lpszClassName = L"DbgSerialClass";

    if (!RegisterClassExW(&wc)) {
        return false;
    }

    m_hwnd = CreateWindowExW(
        0,
        L"DbgSerialClass",
        L"DbgSerial - Serial Debug Tool",
        WS_OVERLAPPEDWINDOW,
        CW_USEDEFAULT, CW_USEDEFAULT,
        1200, 800,
        nullptr,
        nullptr,
        hInstance,
        this);

    return m_hwnd != nullptr;
}

void MainWindow::Show(int nCmdShow)
{
    ShowWindow(m_hwnd, nCmdShow);
    UpdateWindow(m_hwnd);
}

LRESULT CALLBACK MainWindow::WindowProc(HWND hwnd, UINT uMsg, WPARAM wParam, LPARAM lParam)
{
    MainWindow* pThis = nullptr;

    if (uMsg == WM_NCCREATE) {
        CREATESTRUCT* pCreate = reinterpret_cast<CREATESTRUCT*>(lParam);
        pThis = reinterpret_cast<MainWindow*>(pCreate->lpCreateParams);
        SetWindowLongPtrW(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(pThis));
        pThis->m_hwnd = hwnd;
    } else {
        pThis = reinterpret_cast<MainWindow*>(GetWindowLongPtrW(hwnd, GWLP_USERDATA));
    }

    if (pThis) {
        return pThis->HandleMessage(uMsg, wParam, lParam);
    }

    return DefWindowProcW(hwnd, uMsg, wParam, lParam);
}

LRESULT MainWindow::HandleMessage(UINT uMsg, WPARAM wParam, LPARAM lParam)
{
    switch (uMsg) {
    case WM_CREATE:
        OnCreate();
        return 0;

    case WM_SIZE:
        OnSize(wParam, LOWORD(lParam), HIWORD(lParam));
        return 0;

    case WM_COMMAND:
        OnCommand(wParam, lParam);
        return 0;

    case WM_PAINT:
        OnPaint();
        return 0;

    case WM_DRAWITEM:
        OnDrawItem(reinterpret_cast<DRAWITEMSTRUCT*>(lParam));
        return TRUE;

    case WM_CTLCOLORSTATIC:
    case WM_CTLCOLOREDIT:
    case WM_CTLCOLORLISTBOX:
        return reinterpret_cast<LRESULT>(OnCtlColor(
            reinterpret_cast<HDC>(wParam),
            reinterpret_cast<HWND>(lParam),
            uMsg));

    case WM_SERIAL_DATA: {
        auto* dataVec = reinterpret_cast<std::vector<BYTE>*>(lParam);
        if (dataVec) {
            AppendReceiveData(dataVec->data(), static_cast<DWORD>(dataVec->size()));
            delete dataVec;
        }
        return 0;
    }

    case WM_SERIAL_ERROR: {
        auto* errorStr = reinterpret_cast<std::wstring*>(lParam);
        if (errorStr) {
            OnSerialError(*errorStr);
            delete errorStr;
        }
        return 0;
    }

    case WM_CLOSE:
        OnClose();
        return 0;

    case WM_DESTROY:
        OnDestroy();
        return 0;

    default:
        return DefWindowProcW(m_hwnd, uMsg, wParam, lParam);
    }
}

void MainWindow::OnCreate()
{
    CreateControls();
    RefreshPortList();
    UpdateUIState();
    UpdateStatusBar(L"Ready");
}

void MainWindow::CreateControls()
{
    HFONT hFont = CreateFontW(16, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, DEFAULT_QUALITY,
        FIXED_PITCH | FF_MODERN, L"Consolas");

    HFONT hUIFont = CreateFontW(15, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, DEFAULT_QUALITY,
        DEFAULT_PITCH | FF_SWISS, L"Segoe UI");

    m_hLabelPort = CreateWindowW(L"STATIC", L"Port:", WS_CHILD | WS_VISIBLE | SS_RIGHT,
        0, 0, 50, 25, m_hwnd, nullptr, m_hInstance, nullptr);
    m_hComboPort = CreateWindowW(L"COMBOBOX", L"",
        WS_CHILD | WS_VISIBLE | CBS_DROPDOWNLIST | WS_VSCROLL,
        0, 0, 110, 300, m_hwnd, reinterpret_cast<HMENU>(IDC_COMBO_PORT), m_hInstance, nullptr);

    m_hLabelBaud = CreateWindowW(L"STATIC", L"Baud:", WS_CHILD | WS_VISIBLE | SS_RIGHT,
        0, 0, 50, 25, m_hwnd, nullptr, m_hInstance, nullptr);
    m_hComboBaudRate = CreateWindowW(L"COMBOBOX", L"",
        WS_CHILD | WS_VISIBLE | CBS_DROPDOWNLIST | WS_VSCROLL,
        0, 0, 110, 300, m_hwnd, reinterpret_cast<HMENU>(IDC_COMBO_BAUDRATE), m_hInstance, nullptr);

    const wchar_t* baudRates[] = {
        L"110", L"300", L"600", L"1200", L"2400", L"4800", L"9600",
        L"14400", L"19200", L"38400", L"56000", L"57600", L"115200",
        L"128000", L"230400", L"256000", L"460800", L"921600"
    };
    for (auto br : baudRates) {
        SendMessageW(m_hComboBaudRate, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(br));
    }
    SendMessageW(m_hComboBaudRate, CB_SETCURSEL, 12, 0);

    m_hLabelData = CreateWindowW(L"STATIC", L"Data:", WS_CHILD | WS_VISIBLE | SS_RIGHT,
        0, 0, 45, 25, m_hwnd, nullptr, m_hInstance, nullptr);
    m_hComboDataBits = CreateWindowW(L"COMBOBOX", L"",
        WS_CHILD | WS_VISIBLE | CBS_DROPDOWNLIST | WS_VSCROLL,
        0, 0, 55, 300, m_hwnd, reinterpret_cast<HMENU>(IDC_COMBO_DATABITS), m_hInstance, nullptr);
    SendMessageW(m_hComboDataBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"5"));
    SendMessageW(m_hComboDataBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"6"));
    SendMessageW(m_hComboDataBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"7"));
    SendMessageW(m_hComboDataBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"8"));
    SendMessageW(m_hComboDataBits, CB_SETCURSEL, 3, 0);

    m_hLabelStop = CreateWindowW(L"STATIC", L"Stop:", WS_CHILD | WS_VISIBLE | SS_RIGHT,
        0, 0, 45, 25, m_hwnd, nullptr, m_hInstance, nullptr);
    m_hComboStopBits = CreateWindowW(L"COMBOBOX", L"",
        WS_CHILD | WS_VISIBLE | CBS_DROPDOWNLIST | WS_VSCROLL,
        0, 0, 55, 300, m_hwnd, reinterpret_cast<HMENU>(IDC_COMBO_STOPBITS), m_hInstance, nullptr);
    SendMessageW(m_hComboStopBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"1"));
    SendMessageW(m_hComboStopBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"1.5"));
    SendMessageW(m_hComboStopBits, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"2"));
    SendMessageW(m_hComboStopBits, CB_SETCURSEL, 0, 0);

    m_hLabelParity = CreateWindowW(L"STATIC", L"Parity:", WS_CHILD | WS_VISIBLE | SS_RIGHT,
        0, 0, 50, 25, m_hwnd, nullptr, m_hInstance, nullptr);
    m_hComboParity = CreateWindowW(L"COMBOBOX", L"",
        WS_CHILD | WS_VISIBLE | CBS_DROPDOWNLIST | WS_VSCROLL,
        0, 0, 80, 300, m_hwnd, reinterpret_cast<HMENU>(IDC_COMBO_PARITY), m_hInstance, nullptr);
    SendMessageW(m_hComboParity, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"None"));
    SendMessageW(m_hComboParity, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"Odd"));
    SendMessageW(m_hComboParity, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"Even"));
    SendMessageW(m_hComboParity, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"Mark"));
    SendMessageW(m_hComboParity, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(L"Space"));
    SendMessageW(m_hComboParity, CB_SETCURSEL, 0, 0);

    m_hBtnOpen = CreateWindowW(L"BUTTON", L"Open",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 80, 30, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_OPEN), m_hInstance, nullptr);

    m_hBtnClose = CreateWindowW(L"BUTTON", L"Close",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 80, 30, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_CLOSE), m_hInstance, nullptr);

    m_hBtnRefresh = CreateWindowW(L"BUTTON", L"Refresh",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 80, 30, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_REFRESH), m_hInstance, nullptr);

    m_hLabelRecv = CreateWindowW(L"STATIC", L"Receive",
        WS_CHILD | WS_VISIBLE,
        0, 0, 100, 20, m_hwnd, nullptr, m_hInstance, nullptr);

    m_hEditRecv = CreateWindowExW(0, L"EDIT", L"",
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | ES_MULTILINE | ES_AUTOVSCROLL | ES_READONLY,
        0, 0, 100, 100, m_hwnd, reinterpret_cast<HMENU>(IDC_EDIT_RECV), m_hInstance, nullptr);

    m_hChkHexRecv = CreateWindowW(L"BUTTON", L"HEX Display",
        WS_CHILD | WS_VISIBLE | BS_AUTOCHECKBOX,
        0, 0, 100, 22, m_hwnd, reinterpret_cast<HMENU>(IDC_CHK_HEX_RECV), m_hInstance, nullptr);
    SendMessageW(m_hChkHexRecv, BM_SETCHECK, m_config.hexRecv ? BST_CHECKED : BST_UNCHECKED, 0);

    m_hChkTimestamp = CreateWindowW(L"BUTTON", L"Timestamp",
        WS_CHILD | WS_VISIBLE | BS_AUTOCHECKBOX,
        0, 0, 100, 22, m_hwnd, reinterpret_cast<HMENU>(IDC_CHK_TIMESTAMP), m_hInstance, nullptr);
    SendMessageW(m_hChkTimestamp, BM_SETCHECK, m_config.showTimestamp ? BST_CHECKED : BST_UNCHECKED, 0);

    m_hChkAutoScroll = CreateWindowW(L"BUTTON", L"Auto Scroll",
        WS_CHILD | WS_VISIBLE | BS_AUTOCHECKBOX,
        0, 0, 100, 22, m_hwnd, reinterpret_cast<HMENU>(IDC_CHK_AUTOSCROLL), m_hInstance, nullptr);
    SendMessageW(m_hChkAutoScroll, BM_SETCHECK, m_config.autoScroll ? BST_CHECKED : BST_UNCHECKED, 0);

    m_hBtnClearRecv = CreateWindowW(L"BUTTON", L"Clear Recv",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 100, 28, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_CLEAR_RECV), m_hInstance, nullptr);

    m_hBtnSaveRecv = CreateWindowW(L"BUTTON", L"Save Data",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 100, 28, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_SAVE_RECV), m_hInstance, nullptr);

    m_hLabelSend = CreateWindowW(L"STATIC", L"Transmit",
        WS_CHILD | WS_VISIBLE,
        0, 0, 100, 20, m_hwnd, nullptr, m_hInstance, nullptr);

    m_hEditSend = CreateWindowExW(0, L"EDIT", L"",
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | ES_MULTILINE | ES_AUTOVSCROLL,
        0, 0, 100, 100, m_hwnd, reinterpret_cast<HMENU>(IDC_EDIT_SEND), m_hInstance, nullptr);

    m_hChkHexSend = CreateWindowW(L"BUTTON", L"HEX Send",
        WS_CHILD | WS_VISIBLE | BS_AUTOCHECKBOX,
        0, 0, 100, 22, m_hwnd, reinterpret_cast<HMENU>(IDC_CHK_HEX_SEND), m_hInstance, nullptr);
    SendMessageW(m_hChkHexSend, BM_SETCHECK, m_config.hexSend ? BST_CHECKED : BST_UNCHECKED, 0);

    m_hBtnSend = CreateWindowW(L"BUTTON", L"Send",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 100, 28, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_SEND), m_hInstance, nullptr);

    m_hBtnSendFile = CreateWindowW(L"BUTTON", L"Send File",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 100, 28, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_SEND_FILE), m_hInstance, nullptr);

    m_hBtnClearSend = CreateWindowW(L"BUTTON", L"Clear Send",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON | BS_OWNERDRAW,
        0, 0, 100, 28, m_hwnd, reinterpret_cast<HMENU>(IDC_BTN_CLEAR_SEND), m_hInstance, nullptr);

    m_hStatusBar = CreateWindowExW(0, STATUSCLASSNAMEW, L"", WS_CHILD | WS_VISIBLE,
        0, 0, 0, 0, m_hwnd, reinterpret_cast<HMENU>(IDC_STATUS), m_hInstance, nullptr);

    SendMessageW(m_hEditRecv, WM_SETFONT, reinterpret_cast<WPARAM>(hFont), TRUE);
    SendMessageW(m_hEditSend, WM_SETFONT, reinterpret_cast<WPARAM>(hFont), TRUE);
    SendMessageW(m_hEditRecv, EM_SETLIMITTEXT, 0, 0);

    HWND allUI[] = {
        m_hLabelPort, m_hLabelBaud, m_hLabelData, m_hLabelStop, m_hLabelParity,
        m_hLabelRecv, m_hLabelSend,
        m_hChkHexRecv, m_hChkTimestamp, m_hChkAutoScroll, m_hChkHexSend,
        m_hStatusBar
    };
    for (auto h : allUI) {
        if (h) SendMessageW(h, WM_SETFONT, reinterpret_cast<WPARAM>(hUIFont), TRUE);
    }

    HWND allCombo[] = {
        m_hComboPort, m_hComboBaudRate, m_hComboDataBits, m_hComboStopBits, m_hComboParity
    };
    for (auto h : allCombo) {
        if (h) SendMessageW(h, WM_SETFONT, reinterpret_cast<WPARAM>(hUIFont), TRUE);
    }
}

void MainWindow::OnSize(WPARAM wParam, int width, int height)
{
    if (wParam == SIZE_MINIMIZED || width == 0 || height == 0) {
        return;
    }
    LayoutControls(width, height);
}

void MainWindow::LayoutControls(int width, int height)
{
    const int M = 10;
    const int RPW = m_nRightPanelW;
    const int CBH = m_nConfigBarH;

    int y = M;
    int x = M;

    int row1Y = y + 5;

    x = M;
    if (m_hLabelPort)    SetWindowPos(m_hLabelPort, nullptr, x, row1Y + 4, 45, 20, SWP_NOZORDER);
    x += 48;
    if (m_hComboPort)    SetWindowPos(m_hComboPort, nullptr, x, row1Y, 110, 300, SWP_NOZORDER);
    x += 116;
    if (m_hLabelBaud)    SetWindowPos(m_hLabelBaud, nullptr, x, row1Y + 4, 45, 20, SWP_NOZORDER);
    x += 48;
    if (m_hComboBaudRate) SetWindowPos(m_hComboBaudRate, nullptr, x, row1Y, 110, 300, SWP_NOZORDER);
    x += 116;
    if (m_hLabelData)    SetWindowPos(m_hLabelData, nullptr, x, row1Y + 4, 40, 20, SWP_NOZORDER);
    x += 43;
    if (m_hComboDataBits) SetWindowPos(m_hComboDataBits, nullptr, x, row1Y, 55, 300, SWP_NOZORDER);
    x += 61;
    if (m_hLabelStop)    SetWindowPos(m_hLabelStop, nullptr, x, row1Y + 4, 40, 20, SWP_NOZORDER);
    x += 43;
    if (m_hComboStopBits) SetWindowPos(m_hComboStopBits, nullptr, x, row1Y, 55, 300, SWP_NOZORDER);
    x += 61;
    if (m_hLabelParity)  SetWindowPos(m_hLabelParity, nullptr, x, row1Y + 4, 50, 20, SWP_NOZORDER);
    x += 53;
    if (m_hComboParity)  SetWindowPos(m_hComboParity, nullptr, x, row1Y, 80, 300, SWP_NOZORDER);
    x += 86;

    int btnX = width - M - 270;
    int row2Y = row1Y + 28;

    if (m_hBtnOpen)    SetWindowPos(m_hBtnOpen, nullptr, btnX, row1Y, 80, 30, SWP_NOZORDER);
    if (m_hBtnClose)   SetWindowPos(m_hBtnClose, nullptr, btnX + 90, row1Y, 80, 30, SWP_NOZORDER);
    if (m_hBtnRefresh) SetWindowPos(m_hBtnRefresh, nullptr, btnX + 180, row1Y, 80, 30, SWP_NOZORDER);

    int editAreaTop = y + CBH;
    int sbH = 24;
    int editAreaH = height - editAreaTop - M - sbH;
    int recvH = editAreaH * 3 / 5;
    int sendH = editAreaH - recvH - 5;
    int editW = width - 2 * M - RPW - 5;

    int rpX = width - M - RPW + 5;

    int recvY = editAreaTop;
    if (m_hLabelRecv) SetWindowPos(m_hLabelRecv, nullptr, M, recvY, 100, 18, SWP_NOZORDER);
    if (m_hEditRecv)  SetWindowPos(m_hEditRecv, nullptr, M, recvY + 20, editW, recvH - 20, SWP_NOZORDER);

    if (m_hChkHexRecv)   SetWindowPos(m_hChkHexRecv, nullptr, rpX, recvY + 20, RPW, 22, SWP_NOZORDER);
    if (m_hChkTimestamp) SetWindowPos(m_hChkTimestamp, nullptr, rpX, recvY + 48, RPW, 22, SWP_NOZORDER);
    if (m_hChkAutoScroll) SetWindowPos(m_hChkAutoScroll, nullptr, rpX, recvY + 76, RPW, 22, SWP_NOZORDER);
    if (m_hBtnClearRecv) SetWindowPos(m_hBtnClearRecv, nullptr, rpX, recvY + 110, RPW - 10, 28, SWP_NOZORDER);
    if (m_hBtnSaveRecv)  SetWindowPos(m_hBtnSaveRecv, nullptr, rpX, recvY + 145, RPW - 10, 28, SWP_NOZORDER);

    int sendY = recvY + recvH + 5;
    if (m_hLabelSend) SetWindowPos(m_hLabelSend, nullptr, M, sendY, 100, 18, SWP_NOZORDER);
    if (m_hEditSend)  SetWindowPos(m_hEditSend, nullptr, M, sendY + 20, editW, sendH - 20, SWP_NOZORDER);

    if (m_hChkHexSend)   SetWindowPos(m_hChkHexSend, nullptr, rpX, sendY + 20, RPW, 22, SWP_NOZORDER);
    if (m_hBtnSend)      SetWindowPos(m_hBtnSend, nullptr, rpX, sendY + 55, RPW - 10, 28, SWP_NOZORDER);
    if (m_hBtnSendFile)  SetWindowPos(m_hBtnSendFile, nullptr, rpX, sendY + 90, RPW - 10, 28, SWP_NOZORDER);
    if (m_hBtnClearSend) SetWindowPos(m_hBtnClearSend, nullptr, rpX, sendY + 125, RPW - 10, 28, SWP_NOZORDER);

    if (m_hStatusBar) {
        SendMessageW(m_hStatusBar, WM_SIZE, 0, 0);
        int parts[2] = { width - 200, -1 };
        SendMessageW(m_hStatusBar, SB_SETPARTS, 2, reinterpret_cast<LPARAM>(parts));
    }
}

void MainWindow::OnPaint()
{
    PAINTSTRUCT ps;
    HDC hdc = BeginPaint(m_hwnd, &ps);

    RECT rc;
    GetClientRect(m_hwnd, &rc);

    HPEN hPen = CreatePen(PS_SOLID, 1, RGB(60, 60, 60));
    HPEN hOldPen = reinterpret_cast<HPEN>(SelectObject(hdc, hPen));

    int yLine = m_nConfigBarH;
    MoveToEx(hdc, 0, yLine, nullptr);
    LineTo(hdc, rc.right, yLine);

    SelectObject(hdc, hOldPen);
    DeleteObject(hPen);

    EndPaint(m_hwnd, &ps);
}

void MainWindow::OnCommand(WPARAM wParam, LPARAM lParam)
{
    WORD id = LOWORD(wParam);
    WORD code = HIWORD(wParam);

    switch (id) {
    case IDC_BTN_OPEN:
        if (code == BN_CLICKED) OpenPort();
        break;
    case IDC_BTN_CLOSE:
        if (code == BN_CLICKED) ClosePort();
        break;
    case IDC_BTN_REFRESH:
        if (code == BN_CLICKED) RefreshPortList();
        break;
    case IDC_BTN_SEND:
        if (code == BN_CLICKED) SendData();
        break;
    case IDC_BTN_SEND_FILE:
        if (code == BN_CLICKED) SendFile();
        break;
    case IDC_BTN_CLEAR_RECV:
        if (code == BN_CLICKED) ClearReceive();
        break;
    case IDC_BTN_CLEAR_SEND:
        if (code == BN_CLICKED) ClearSend();
        break;
    case IDC_BTN_SAVE_RECV:
        if (code == BN_CLICKED) SaveReceive();
        break;
    case IDC_CHK_HEX_SEND:
        if (code == BN_CLICKED) {
            m_config.hexSend = SendMessageW(m_hChkHexSend, BM_GETCHECK, 0, 0) == BST_CHECKED;
        }
        break;
    case IDC_CHK_HEX_RECV:
        if (code == BN_CLICKED) {
            m_config.hexRecv = SendMessageW(m_hChkHexRecv, BM_GETCHECK, 0, 0) == BST_CHECKED;
        }
        break;
    case IDC_CHK_TIMESTAMP:
        if (code == BN_CLICKED) {
            m_config.showTimestamp = SendMessageW(m_hChkTimestamp, BM_GETCHECK, 0, 0) == BST_CHECKED;
        }
        break;
    case IDC_CHK_AUTOSCROLL:
        if (code == BN_CLICKED) {
            m_config.autoScroll = SendMessageW(m_hChkAutoScroll, BM_GETCHECK, 0, 0) == BST_CHECKED;
        }
        break;
    }
}

void MainWindow::RefreshPortList()
{
    if (!m_hComboPort) return;

    SendMessageW(m_hComboPort, CB_RESETCONTENT, 0, 0);

    auto ports = SerialPort::EnumeratePorts();
    for (const auto& port : ports) {
        SendMessageW(m_hComboPort, CB_ADDSTRING, 0, reinterpret_cast<LPARAM>(port.c_str()));
    }

    if (!ports.empty()) {
        SendMessageW(m_hComboPort, CB_SETCURSEL, 0, 0);
    }

    UpdateStatusBar(L"Ports: " + std::to_wstring(ports.size()));
}

void MainWindow::OpenPort()
{
    wchar_t portName[256] = {};
    int idx = static_cast<int>(SendMessageW(m_hComboPort, CB_GETCURSEL, 0, 0));
    if (idx == CB_ERR) {
        MessageBoxW(m_hwnd, L"Please select a serial port", L"Error", MB_ICONERROR | MB_OK);
        return;
    }
    SendMessageW(m_hComboPort, CB_GETLBTEXT, idx, reinterpret_cast<LPARAM>(portName));

    wchar_t baudStr[32] = {};
    idx = static_cast<int>(SendMessageW(m_hComboBaudRate, CB_GETCURSEL, 0, 0));
    SendMessageW(m_hComboBaudRate, CB_GETLBTEXT, idx, reinterpret_cast<LPARAM>(baudStr));

    wchar_t dataStr[16] = {};
    idx = static_cast<int>(SendMessageW(m_hComboDataBits, CB_GETCURSEL, 0, 0));
    SendMessageW(m_hComboDataBits, CB_GETLBTEXT, idx, reinterpret_cast<LPARAM>(dataStr));

    idx = static_cast<int>(SendMessageW(m_hComboStopBits, CB_GETCURSEL, 0, 0));
    BYTE stopBits = ONESTOPBIT;
    if (idx == 1) stopBits = ONE5STOPBITS;
    else if (idx == 2) stopBits = TWOSTOPBITS;

    idx = static_cast<int>(SendMessageW(m_hComboParity, CB_GETCURSEL, 0, 0));
    BYTE parity = NOPARITY;
    if (idx == 1) parity = ODDPARITY;
    else if (idx == 2) parity = EVENPARITY;
    else if (idx == 3) parity = MARKPARITY;
    else if (idx == 4) parity = SPACEPARITY;

    SerialConfig config = {};
    config.portName = portName;
    config.baudRate = wcstoul(baudStr, nullptr, 10);
    config.dataBits = static_cast<BYTE>(wcstoul(dataStr, nullptr, 10));
    config.stopBits = stopBits;
    config.parity = parity;
    config.fDtrControl = true;
    config.fRtsControl = true;

    if (m_serial.Open(config)) {
        UpdateStatusBar(config.portName + L" @ " + baudStr + L" bps");
        m_receiveBuffer.clear();
        UpdateUIState();
    } else {
        MessageBoxW(m_hwnd, L"Failed to open port. Check if port is in use.", L"Error", MB_ICONERROR | MB_OK);
        UpdateStatusBar(L"Open failed");
    }
}

void MainWindow::ClosePort()
{
    m_serial.Close();
    UpdateStatusBar(L"Closed");
    UpdateUIState();
}

void MainWindow::SendData()
{
    if (!m_serial.IsOpen()) {
        MessageBoxW(m_hwnd, L"Please open a serial port first", L"Warning", MB_ICONWARNING | MB_OK);
        return;
    }

    int len = GetWindowTextLengthW(m_hEditSend);
    if (len == 0) return;

    std::wstring text;
    text.resize(len + 1);
    GetWindowTextW(m_hEditSend, &text[0], len + 1);
    text.resize(len);

    std::vector<BYTE> data;

    if (m_config.hexSend) {
        data = HexStringToBytes(text);
        if (data.empty()) {
            MessageBoxW(m_hwnd, L"Invalid HEX format. Example: 0A 0B 0C", L"Error", MB_ICONERROR | MB_OK);
            return;
        }
    } else {
        int utf8Len = WideCharToMultiByte(CP_UTF8, 0, text.c_str(), -1, nullptr, 0, nullptr, nullptr);
        if (utf8Len > 0) {
            data.resize(utf8Len - 1);
            WideCharToMultiByte(CP_UTF8, 0, text.c_str(), -1, reinterpret_cast<char*>(data.data()), utf8Len, nullptr, nullptr);
        }
    }

    if (!data.empty()) {
        DWORD written = 0;
        if (m_serial.Write(data, written)) {
            UpdateStatusBar(L"Sent " + std::to_wstring(written) + L" bytes");
        } else {
            UpdateStatusBar(L"Send failed");
        }
    }
}

void MainWindow::SendFile()
{
    if (!m_serial.IsOpen()) {
        MessageBoxW(m_hwnd, L"Please open a serial port first", L"Warning", MB_ICONWARNING | MB_OK);
        return;
    }

    OPENFILENAMEW ofn = {};
    wchar_t fileName[MAX_PATH] = {};

    ofn.lStructSize = sizeof(OPENFILENAMEW);
    ofn.hwndOwner = m_hwnd;
    ofn.lpstrFilter = L"All Files (*.*)\0*.*\0Text Files (*.txt)\0*.txt\0Binary Files (*.bin)\0*.bin\0";
    ofn.nFilterIndex = 1;
    ofn.lpstrFile = fileName;
    ofn.nMaxFile = MAX_PATH;
    ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST;

    if (GetOpenFileNameW(&ofn)) {
        std::ifstream file(fileName, std::ios::binary | std::ios::ate);
        if (!file.is_open()) {
            MessageBoxW(m_hwnd, L"Cannot open file", L"Error", MB_ICONERROR | MB_OK);
            return;
        }

        std::streamsize size = file.tellg();
        file.seekg(0, std::ios::beg);

        std::vector<BYTE> buffer(size);
        if (!file.read(reinterpret_cast<char*>(buffer.data()), size)) {
            MessageBoxW(m_hwnd, L"Read file failed", L"Error", MB_ICONERROR | MB_OK);
            return;
        }
        file.close();

        const DWORD CHUNK_SIZE = 1024;
        DWORD totalSent = 0;

        for (size_t i = 0; i < buffer.size(); i += CHUNK_SIZE) {
            DWORD chunkSize = static_cast<DWORD>(std::min<size_t>(CHUNK_SIZE, buffer.size() - i));
            DWORD written = 0;
            if (!m_serial.Write(buffer.data() + i, chunkSize, written)) {
                UpdateStatusBar(L"Send failed");
                break;
            }
            totalSent += written;
            Sleep(10);
        }

        UpdateStatusBar(L"File sent: " + std::to_wstring(totalSent) + L" bytes");
    }
}

void MainWindow::ClearReceive()
{
    std::lock_guard<std::mutex> lock(m_mutex);
    SetWindowTextW(m_hEditRecv, L"");
    m_receiveBuffer.clear();
    UpdateStatusBar(L"Recv cleared");
}

void MainWindow::ClearSend()
{
    SetWindowTextW(m_hEditSend, L"");
    UpdateStatusBar(L"Send cleared");
}

void MainWindow::SaveReceive()
{
    OPENFILENAMEW ofn = {};
    wchar_t fileName[MAX_PATH] = L"recv_data.txt";

    ofn.lStructSize = sizeof(OPENFILENAMEW);
    ofn.hwndOwner = m_hwnd;
    ofn.lpstrFilter = L"Text Files (*.txt)\0*.txt\0All Files (*.*)\0*.*\0";
    ofn.nFilterIndex = 1;
    ofn.lpstrFile = fileName;
    ofn.nMaxFile = MAX_PATH;
    ofn.Flags = OFN_OVERWRITEPROMPT;

    if (GetSaveFileNameW(&ofn)) {
        int len = GetWindowTextLengthW(m_hEditRecv);
        if (len == 0) {
            MessageBoxW(m_hwnd, L"No data to save", L"Info", MB_ICONINFORMATION | MB_OK);
            return;
        }

        std::wstring text;
        text.resize(len + 1);
        GetWindowTextW(m_hEditRecv, &text[0], len + 1);
        text.resize(len);

        std::wofstream file(fileName);
        if (file.is_open()) {
            file << text;
            file.close();
            UpdateStatusBar(L"Saved: " + std::wstring(fileName));
        } else {
            MessageBoxW(m_hwnd, L"Save file failed", L"Error", MB_ICONERROR | MB_OK);
        }
    }
}

void MainWindow::AppendReceiveData(const BYTE* data, DWORD size)
{
    std::lock_guard<std::mutex> lock(m_mutex);

    std::wstring displayText;

    if (m_config.showTimestamp) {
        displayText += L"[" + GetTimestamp() + L"] ";
    }

    if (m_config.hexRecv) {
        displayText += BytesToHexString(data, size);
        displayText += L"\r\n";
    } else {
        int wlen = MultiByteToWideChar(CP_UTF8, 0, reinterpret_cast<const char*>(data), size, nullptr, 0);
        if (wlen > 0) {
            std::wstring wstr(wlen, 0);
            MultiByteToWideChar(CP_UTF8, 0, reinterpret_cast<const char*>(data), size, &wstr[0], wlen);
            displayText += wstr;
        }
    }

    m_receiveBuffer += displayText;

    if (m_receiveBuffer.size() > 1000000) {
        m_receiveBuffer = m_receiveBuffer.substr(500000);
    }

    if (m_config.autoScroll) {
        int newLen = GetWindowTextLengthW(m_hEditRecv);
        SendMessageW(m_hEditRecv, EM_SETSEL, newLen, newLen);
        SendMessageW(m_hEditRecv, EM_REPLACESEL, FALSE, reinterpret_cast<LPARAM>(displayText.c_str()));
    } else {
        SetWindowTextW(m_hEditRecv, m_receiveBuffer.c_str());
    }
}

void MainWindow::OnSerialError(const std::wstring& error)
{
    ClosePort();
    MessageBoxW(m_hwnd, error.c_str(), L"Serial Port Error", MB_ICONERROR | MB_OK);
}

std::wstring MainWindow::BytesToHexString(const BYTE* data, DWORD size)
{
    std::wstringstream ss;
    ss << std::hex << std::uppercase << std::setfill(L'0');
    for (DWORD i = 0; i < size; ++i) {
        ss << std::setw(2) << static_cast<int>(data[i]) << L" ";
    }
    return ss.str();
}

std::vector<BYTE> MainWindow::HexStringToBytes(const std::wstring& hexStr)
{
    std::vector<BYTE> result;
    std::wstring clean;

    for (wchar_t c : hexStr) {
        if (iswdigit(c) || (towlower(c) >= L'a' && towlower(c) <= L'f')) {
            clean += c;
        }
    }

    if (clean.empty() || clean.size() % 2 != 0) {
        return result;
    }

    for (size_t i = 0; i < clean.size(); i += 2) {
        wchar_t buf[3] = { clean[i], clean[i + 1], 0 };
        BYTE byte = static_cast<BYTE>(wcstoul(buf, nullptr, 16));
        result.push_back(byte);
    }

    return result;
}

std::wstring MainWindow::GetTimestamp()
{
    auto now = std::chrono::system_clock::now();
    std::time_t t = std::chrono::system_clock::to_time_t(now);
    std::tm tm;
    localtime_s(&tm, &t);

    auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(now.time_since_epoch()) % 1000;

    wchar_t buf[64];
    swprintf_s(buf, L"%04d-%02d-%02d %02d:%02d:%02d.%03d",
        tm.tm_year + 1900, tm.tm_mon + 1, tm.tm_mday,
        tm.tm_hour, tm.tm_min, tm.tm_sec, static_cast<int>(ms.count()));

    return buf;
}

void MainWindow::UpdateStatusBar(const std::wstring& text)
{
    if (m_hStatusBar) {
        SendMessageW(m_hStatusBar, SB_SETTEXTW, 1, reinterpret_cast<LPARAM>(text.c_str()));
    }
}

void MainWindow::UpdateUIState()
{
    bool open = m_serial.IsOpen();

    EnableWindow(m_hComboPort, !open);
    EnableWindow(m_hComboBaudRate, !open);
    EnableWindow(m_hComboDataBits, !open);
    EnableWindow(m_hComboStopBits, !open);
    EnableWindow(m_hComboParity, !open);
    EnableWindow(m_hBtnOpen, !open);
    EnableWindow(m_hBtnClose, open);
    EnableWindow(m_hBtnRefresh, !open);
    EnableWindow(m_hBtnSend, open);
    EnableWindow(m_hBtnSendFile, open);
}

void MainWindow::OnDrawItem(DRAWITEMSTRUCT* dis)
{
    if (!dis) return;

    if (dis->CtlType == ODT_BUTTON) {
        int id = GetDlgCtrlID(dis->hwndItem);

        LONG style = GetWindowLongW(dis->hwndItem, GWL_STYLE);
        if ((style & BS_AUTOCHECKBOX) == BS_AUTOCHECKBOX) {
            DrawCheckBox(dis);
        } else {
            DrawButton(dis);
        }
    }
}

void MainWindow::DrawButton(DRAWITEMSTRUCT* dis)
{
    HDC hdc = dis->hDC;
    RECT rc = dis->rcItem;

    COLORREF textColor = m_crFg;
    COLORREF bgColor = m_crBtnBg;

    if (dis->itemState & ODS_SELECTED) {
        bgColor = m_crBtnBgHover;
    }
    if (dis->itemState & ODS_DISABLED) {
        textColor = m_crBtnTextDisabled;
        bgColor = RGB(30, 30, 30);
    }

    HBRUSH hBrush = CreateSolidBrush(bgColor);
    FillRect(hdc, &rc, hBrush);
    DeleteObject(hBrush);

    HPEN hPen = CreatePen(PS_SOLID, 1, m_crBtnBorder);
    HPEN hOldPen = reinterpret_cast<HPEN>(SelectObject(hdc, hPen));
    Rectangle(hdc, rc.left, rc.top, rc.right, rc.bottom);
    SelectObject(hdc, hOldPen);
    DeleteObject(hPen);

    wchar_t text[256];
    GetWindowTextW(dis->hwndItem, text, _countof(text));

    SetBkMode(hdc, TRANSPARENT);
    SetTextColor(hdc, textColor);

    RECT textRect = rc;
    DrawTextW(hdc, text, -1, &textRect, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
}

void MainWindow::DrawCheckBox(DRAWITEMSTRUCT* dis)
{
    HDC hdc = dis->hDC;
    RECT rc = dis->rcItem;

    FillRect(hdc, &rc, m_hBgBrush);

    RECT boxRect = rc;
    boxRect.right = boxRect.left + 14;
    boxRect.bottom = boxRect.top + 14;
    boxRect.top += 3;
    boxRect.left += 2;

    HBRUSH hBoxBrush = CreateSolidBrush(RGB(30, 30, 30));
    FillRect(hdc, &boxRect, hBoxBrush);
    DeleteObject(hBoxBrush);

    HPEN hBorderPen = CreatePen(PS_SOLID, 1, m_crBtnBorder);
    HPEN hOldPen = reinterpret_cast<HPEN>(SelectObject(hdc, hBorderPen));
    Rectangle(hdc, boxRect.left, boxRect.top, boxRect.right, boxRect.bottom);

    if (dis->itemState & ODS_CHECKED) {
        HPEN hCheckPen = CreatePen(PS_SOLID, 2, m_crFg);
        SelectObject(hdc, hCheckPen);
        MoveToEx(hdc, boxRect.left + 3, boxRect.top + 7, nullptr);
        LineTo(hdc, boxRect.left + 6, boxRect.top + 10);
        LineTo(hdc, boxRect.left + 11, boxRect.top + 3);
        DeleteObject(hCheckPen);
    }

    SelectObject(hdc, hOldPen);
    DeleteObject(hBorderPen);

    wchar_t text[256];
    GetWindowTextW(dis->hwndItem, text, _countof(text));

    RECT textRect = rc;
    textRect.left = boxRect.right + 5;
    SetBkMode(hdc, TRANSPARENT);
    SetTextColor(hdc, m_crFg);
    DrawTextW(hdc, text, -1, &textRect, DT_VCENTER | DT_SINGLELINE);
}

HBRUSH MainWindow::OnCtlColor(HDC hdc, HWND hwnd, int ctrlType)
{
    if (ctrlType == WM_CTLCOLOREDIT) {
        if (hwnd == m_hEditRecv) {
            SetBkColor(hdc, m_crBg);
            SetTextColor(hdc, m_crRecv);
        } else if (hwnd == m_hEditSend) {
            SetBkColor(hdc, m_crBg);
            SetTextColor(hdc, m_crSend);
        }
        return m_hBgBrush;
    }

    if (ctrlType == WM_CTLCOLORLISTBOX) {
        SetBkColor(hdc, RGB(30, 30, 30));
        SetTextColor(hdc, m_crFg);
        return CreateSolidBrush(RGB(30, 30, 30));
    }

    SetBkMode(hdc, TRANSPARENT);
    SetTextColor(hdc, m_crFg);
    return m_hBgBrush;
}

void MainWindow::OnClose()
{
    if (m_serial.IsOpen()) {
        m_serial.Close();
    }
    DestroyWindow(m_hwnd);
}

void MainWindow::OnDestroy()
{
    PostQuitMessage(0);
}
