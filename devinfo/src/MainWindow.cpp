#include "MainWindow.h"
#include "TabPages.h"
#include "ExportManager.h"
#include "resource.h"
#include <commctrl.h>
#include <sstream>
#include <iomanip>

#pragma comment(lib, "comctl32.lib")

#define IDC_STATIC_EXPORT 5000

MainWindow::MainWindow()
    : m_hWnd(nullptr)
    , m_hTab(nullptr)
    , m_hStatusBar(nullptr)
    , m_hInstance(nullptr)
    , m_currentTab(0)
{
}

MainWindow::~MainWindow() {
}

bool MainWindow::Create(HINSTANCE hInstance) {
    m_hInstance = hInstance;

    INITCOMMONCONTROLSEX icex;
    icex.dwSize = sizeof(INITCOMMONCONTROLSEX);
    icex.dwICC = ICC_TAB_CLASSES | ICC_LISTVIEW_CLASSES | ICC_PROGRESS_CLASS | ICC_BAR_CLASSES;
    InitCommonControlsEx(&icex);

    WNDCLASSW wc = {0};
    wc.lpfnWndProc = WindowProc;
    wc.hInstance = hInstance;
    wc.lpszClassName = L"HardwareInfoToolClass";
    wc.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hIcon = LoadIcon(nullptr, IDI_APPLICATION);

    if (!RegisterClassW(&wc)) {
        return false;
    }

    int screenWidth = GetSystemMetrics(SM_CXSCREEN);
    int screenHeight = GetSystemMetrics(SM_CYSCREEN);
    int windowWidth = 900;
    int windowHeight = 650;

    m_hWnd = CreateWindowExW(
        0,
        L"HardwareInfoToolClass",
        L"硬件信息大全 - Hardware Information Tool",
        WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN,
        (screenWidth - windowWidth) / 2,
        (screenHeight - windowHeight) / 2,
        windowWidth,
        windowHeight,
        nullptr,
        nullptr,
        hInstance,
        this
    );

    if (!m_hWnd) {
        return false;
    }

    ShowWindow(m_hWnd, SW_SHOW);
    UpdateWindow(m_hWnd);

    return true;
}

LRESULT CALLBACK MainWindow::WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    MainWindow* pThis = nullptr;

    if (uMsg == WM_NCCREATE) {
        CREATESTRUCT* pCreate = reinterpret_cast<CREATESTRUCT*>(lParam);
        pThis = reinterpret_cast<MainWindow*>(pCreate->lpCreateParams);
        SetWindowLongPtr(hWnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(pThis));
    } else {
        pThis = reinterpret_cast<MainWindow*>(GetWindowLongPtr(hWnd, GWLP_USERDATA));
    }

    if (pThis && pThis->m_hWnd == nullptr) {
        pThis->m_hWnd = hWnd;
    }

    if (pThis) {
        switch (uMsg) {
            case WM_CREATE:
                if (pThis->OnCreate(hWnd, uMsg, wParam, lParam)) {
                    return 0;
                }
                break;
            case WM_SIZE:
                pThis->OnSize(LOWORD(lParam), HIWORD(lParam));
                return 0;
            case WM_COMMAND:
                pThis->OnCommand(wParam, lParam);
                return 0;
            case WM_NOTIFY:
                if (((LPNMHDR)lParam)->code == TCN_SELCHANGE) {
                    pThis->OnTabChanged();
                }
                return 0;
            case WM_CLOSE:
                DestroyWindow(hWnd);
                return 0;
            case WM_DESTROY:
                PostQuitMessage(0);
                return 0;
        }
    }

    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}

bool MainWindow::OnCreate(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    RECT rcClient;
    GetClientRect(hWnd, &rcClient);

    m_hTab = CreateWindowExW(
        0,
        WC_TABCONTROL,
        L"",
        WS_CHILD | WS_VISIBLE | WS_CLIPSIBLINGS,
        0, 0,
        rcClient.right - rcClient.left,
        rcClient.bottom - rcClient.top - 80,
        hWnd,
        reinterpret_cast<HMENU>(IDC_MAIN_TAB),
        m_hInstance,
        nullptr
    );

    TCITEM tie;
    tie.mask = TCIF_TEXT;

    const wchar_t* tabNames[] = {
        L"系统信息",
        L"CPU 信息",
        L"内存信息",
        L"磁盘信息",
        L"主板信息",
        L"显卡信息",
        L"网卡信息",
        L"性能评分"
    };

    for (int i = 0; i < 8; ++i) {
        tie.pszText = (LPWSTR)tabNames[i];
        TabCtrl_InsertItem(m_hTab, i, &tie);
    }

    int buttonY = rcClient.bottom - rcClient.top - 55;
    int buttonWidth = 100;
    int buttonHeight = 30;
    int buttonMargin = 10;
    int startX = 10;

    CreateWindowExW(
        0,
        L"BUTTON",
        L"导出 TXT",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
        startX, buttonY, buttonWidth, buttonHeight,
        hWnd,
        reinterpret_cast<HMENU>(ID_BTN_EXPORT_TXT),
        m_hInstance,
        nullptr
    );

    CreateWindowExW(
        0,
        L"BUTTON",
        L"导出 JSON",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
        startX + buttonWidth + buttonMargin, buttonY, buttonWidth, buttonHeight,
        hWnd,
        reinterpret_cast<HMENU>(ID_BTN_EXPORT_JSON),
        m_hInstance,
        nullptr
    );

    CreateWindowExW(
        0,
        L"BUTTON",
        L"导出 XML",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
        startX + 2 * (buttonWidth + buttonMargin), buttonY, buttonWidth, buttonHeight,
        hWnd,
        reinterpret_cast<HMENU>(ID_BTN_EXPORT_XML),
        m_hInstance,
        nullptr
    );

    CreateWindowExW(
        0,
        L"BUTTON",
        L"刷新信息",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
        startX + 3 * (buttonWidth + buttonMargin), buttonY, buttonWidth, buttonHeight,
        hWnd,
        reinterpret_cast<HMENU>(ID_BTN_REFRESH),
        m_hInstance,
        nullptr
    );

    CreateWindowExW(
        0,
        L"STATIC",
        L"导出格式: ",
        WS_CHILD | WS_VISIBLE | SS_LEFT,
        startX + 4 * (buttonWidth + buttonMargin), buttonY + 8, 80, 20,
        hWnd,
        reinterpret_cast<HMENU>(IDC_STATIC_EXPORT),
        m_hInstance,
        nullptr
    );

    m_hStatusBar = CreateWindowExW(
        0,
        STATUSCLASSNAME,
        L"正在读取硬件信息...",
        WS_CHILD | WS_VISIBLE | SBARS_SIZEGRIP,
        0, 0, 0, 0,
        hWnd,
        nullptr,
        m_hInstance,
        nullptr
    );

    int parts[] = { 400, -1 };
    SendMessage(m_hStatusBar, SB_SETPARTS, 2, (LPARAM)parts);

    TabPages::CreateTabPages(m_hTab);

    if (m_hardwareInfo.Initialize()) {
        m_scores = PerformanceRating::Calculate(m_hardwareInfo.GetAllInfo());
        UpdateInfo();
        SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)L"硬件信息读取完成");
    } else {
        SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)L"初始化 WMI 失败");
    }

    OnTabChanged();

    return true;
}

void MainWindow::OnSize(int width, int height) {
    if (m_hTab) {
        SetWindowPos(m_hTab, nullptr, 0, 0, width, height - 80, SWP_NOZORDER);
        TabPages::ResizeTabPage(m_hTab, width - 20, height - 110);
    }
    if (m_hStatusBar) {
        SendMessage(m_hStatusBar, WM_SIZE, 0, 0);
    }

    int buttonY = height - 55;
    int buttonWidth = 100;
    int buttonHeight = 30;
    int buttonMargin = 10;
    int startX = 10;

    HWND hBtn;
    hBtn = GetDlgItem(m_hWnd, ID_BTN_EXPORT_TXT);
    if (hBtn) SetWindowPos(hBtn, nullptr, startX, buttonY, buttonWidth, buttonHeight, SWP_NOZORDER);
    hBtn = GetDlgItem(m_hWnd, ID_BTN_EXPORT_JSON);
    if (hBtn) SetWindowPos(hBtn, nullptr, startX + buttonWidth + buttonMargin, buttonY, buttonWidth, buttonHeight, SWP_NOZORDER);
    hBtn = GetDlgItem(m_hWnd, ID_BTN_EXPORT_XML);
    if (hBtn) SetWindowPos(hBtn, nullptr, startX + 2 * (buttonWidth + buttonMargin), buttonY, buttonWidth, buttonHeight, SWP_NOZORDER);
    hBtn = GetDlgItem(m_hWnd, ID_BTN_REFRESH);
    if (hBtn) SetWindowPos(hBtn, nullptr, startX + 3 * (buttonWidth + buttonMargin), buttonY, buttonWidth, buttonHeight, SWP_NOZORDER);
    hBtn = GetDlgItem(m_hWnd, IDC_STATIC_EXPORT);
    if (hBtn) SetWindowPos(hBtn, nullptr, startX + 4 * (buttonWidth + buttonMargin), buttonY + 8, 200, 20, SWP_NOZORDER);
}

void MainWindow::OnCommand(WPARAM wParam, LPARAM lParam) {
    switch (LOWORD(wParam)) {
        case ID_BTN_EXPORT_TXT:
            OnExport(ExportFormat::TXT);
            break;
        case ID_BTN_EXPORT_JSON:
            OnExport(ExportFormat::JSON);
            break;
        case ID_BTN_EXPORT_XML:
            OnExport(ExportFormat::XML);
            break;
        case ID_BTN_REFRESH:
            OnRefresh();
            break;
    }
}

void MainWindow::OnTabChanged() {
    m_currentTab = TabCtrl_GetCurSel(m_hTab);

    for (int i = 0; i < 8; ++i) {
        HWND hPage = GetDlgItem(m_hTab, TabPages::IDC_SYSTEM_PAGE + i);
        if (hPage) {
            ShowWindow(hPage, (i == m_currentTab) ? SW_SHOW : SW_HIDE);
        }
    }
}

void MainWindow::OnExport(ExportFormat format) {
    const wchar_t* filter = nullptr;
    const wchar_t* ext = nullptr;
    std::wstring formatName;

    switch (format) {
        case ExportFormat::TXT:
            filter = L"Text Files (*.txt)\0*.txt\0All Files (*.*)\0*.*\0";
            ext = L"txt";
            formatName = L"TXT";
            break;
        case ExportFormat::JSON:
            filter = L"JSON Files (*.json)\0*.json\0All Files (*.*)\0*.*\0";
            ext = L"json";
            formatName = L"JSON";
            break;
        case ExportFormat::XML:
            filter = L"XML Files (*.xml)\0*.xml\0All Files (*.*)\0*.*\0";
            ext = L"xml";
            formatName = L"XML";
            break;
    }

    OPENFILENAME ofn = {0};
    wchar_t szFileName[MAX_PATH] = L"HardwareInfo";
    wcscat_s(szFileName, L".");
    wcscat_s(szFileName, ext);

    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = m_hWnd;
    ofn.lpstrFilter = filter;
    ofn.nFilterIndex = 1;
    ofn.lpstrFile = szFileName;
    ofn.nMaxFile = MAX_PATH;
    ofn.lpstrDefExt = ext;
    ofn.Flags = OFN_OVERWRITEPROMPT | OFN_PATHMUSTEXIST;

    if (GetSaveFileName(&ofn)) {
        if (ExportManager::Export(m_hardwareInfo.GetAllInfo(), szFileName, format)) {
            std::wostringstream oss;
            oss << L"导出成功: " << szFileName;
            MessageBox(m_hWnd, oss.str().c_str(), L"导出成功", MB_OK | MB_ICONINFORMATION);
            SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)oss.str().c_str());
        } else {
            MessageBox(m_hWnd, L"导出失败，请检查权限和路径", L"错误", MB_OK | MB_ICONERROR);
        }
    }
}

void MainWindow::OnRefresh() {
    SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)L"正在刷新硬件信息...");
    UpdateWindow(m_hWnd);

    m_hardwareInfo.RefreshAll();
    m_scores = PerformanceRating::Calculate(m_hardwareInfo.GetAllInfo());
    UpdateInfo();

    SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)L"硬件信息已刷新");
}

void MainWindow::UpdateInfo() {
    const auto& info = m_hardwareInfo;

    TabPages::UpdateSystemPage(m_hTab, info);
    TabPages::UpdateCPUPage(m_hTab, info);
    TabPages::UpdateMemoryPage(m_hTab, info);
    TabPages::UpdateDiskPage(m_hTab, info);
    TabPages::UpdateMotherboardPage(m_hTab, info);
    TabPages::UpdateGPUPage(m_hTab, info);
    TabPages::UpdateNetworkPage(m_hTab, info);
    TabPages::UpdatePerformancePage(m_hTab, info, m_scores);

    std::wostringstream oss;
    oss << L"总分: " << std::fixed << std::setprecision(1) << m_scores.totalScore
        << L" | 等级: " << m_scores.grade
        << L" | CPU: " << (int)m_scores.cpuScore
        << L" GPU: " << (int)m_scores.gpuScore
        << L" 内存: " << (int)m_scores.memoryScore
        << L" 磁盘: " << (int)m_scores.diskScore;
    SendMessage(m_hStatusBar, SB_SETTEXT, 1, (LPARAM)oss.str().c_str());
}

int MainWindow::Run() {
    MSG msg;
    while (GetMessage(&msg, nullptr, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    return static_cast<int>(msg.wParam);
}
