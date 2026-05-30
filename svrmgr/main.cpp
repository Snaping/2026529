#include "ServiceManager.h"
#include "DependencyGraph.h"
#include <commctrl.h>
#include <richedit.h>
#include <windowsx.h>

#ifndef ComboBox_AddString
#define ComboBox_AddString(hwnd, lpsz)  (int)SendMessage((hwnd), CB_ADDSTRING, 0, (LPARAM)(lpsz))
#endif

#ifndef ComboBox_SetCurSel
#define ComboBox_SetCurSel(hwnd, index)  (int)SendMessage((hwnd), CB_SETCURSEL, (WPARAM)(index), 0)
#endif

#ifndef ComboBox_GetCurSel
#define ComboBox_GetCurSel(hwnd)  (int)SendMessage((hwnd), CB_GETCURSEL, 0, 0)
#endif

#define ID_TOOLBAR 1001
#define ID_LISTVIEW 1002
#define ID_STATUSBAR 1003
#define ID_GRAPH_PANEL 1004
#define ID_SPLITTER 1005

#define ID_START 2001
#define ID_STOP 2002
#define ID_PAUSE 2003
#define ID_CONTINUE 2004
#define ID_RESTART 2005
#define ID_REFRESH 2006
#define ID_AUTO 2007
#define ID_MANUAL 2008
#define ID_DISABLED 2009
#define ID_ADD_SERVICE 2011
#define ID_DELETE_SERVICE 2012
#define ID_VIEW_LIST 2013
#define ID_VIEW_GRAPH 2014

HINSTANCE g_hInst;
HWND g_hWnd = NULL;
HWND g_hToolbar = NULL;
HWND g_hListView = NULL;
HWND g_hStatusBar = NULL;
HWND g_hGraphPanel = NULL;
HWND g_hSplitter = NULL;

std::vector<ServiceInfo> g_services;
CDependencyGraph g_depGraph;
int g_nSelectedItem = -1;
int g_nSplitterPos = 500;
bool g_bDraggingSplitter = false;
bool g_bViewGraph = false;

ATOM MyRegisterClass(HINSTANCE hInstance);
BOOL InitInstance(HINSTANCE, int);
LRESULT CALLBACK WndProc(HWND, UINT, WPARAM, LPARAM);
LRESULT CALLBACK GraphPanelProc(HWND, UINT, WPARAM, LPARAM);
LRESULT CALLBACK SplitterProc(HWND, UINT, WPARAM, LPARAM);
void CreateControls();
void RefreshServiceList();
void UpdateStatusBar();
void DrawStatusIcon(HDC hDC, int x, int y, DWORD dwStatus, int size);
void ShowContextMenu(HWND hWnd, int x, int y);
INT_PTR CALLBACK AddServiceDlgProc(HWND hDlg, UINT message, WPARAM wParam, LPARAM lParam);
void LayoutControls();
void ShowError(const wchar_t* msg);

int WINAPI wWinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPWSTR lpCmdLine, int nCmdShow)
{
    INITCOMMONCONTROLSEX icex;
    icex.dwSize = sizeof(INITCOMMONCONTROLSEX);
    icex.dwICC = ICC_LISTVIEW_CLASSES | ICC_BAR_CLASSES | ICC_WIN95_CLASSES;
    InitCommonControlsEx(&icex);

    g_ServiceMgr.Initialize();

    if (!MyRegisterClass(hInstance))
    {
        ShowError(L"注册窗口类失败！");
        return FALSE;
    }

    if (!InitInstance(hInstance, nCmdShow))
    {
        ShowError(L"创建主窗口失败！");
        return FALSE;
    }

    MSG msg;
    while (GetMessage(&msg, NULL, 0, 0))
    {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }

    g_ServiceMgr.Uninitialize();
    return (int)msg.wParam;
}

void ShowError(const wchar_t* msg)
{
    MessageBoxW(NULL, msg, L"错误", MB_ICONERROR | MB_OK);
}

ATOM MyRegisterClass(HINSTANCE hInstance)
{
    WNDCLASSEXW wcex;
    memset(&wcex, 0, sizeof(wcex));
    wcex.cbSize = sizeof(WNDCLASSEX);
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WndProc;
    wcex.hInstance = hInstance;
    wcex.hIcon = LoadIcon(NULL, IDI_APPLICATION);
    wcex.hCursor = LoadCursor(NULL, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)GetStockObject(WHITE_BRUSH);
    wcex.lpszClassName = L"ServiceManagerClass";
    return RegisterClassExW(&wcex);
}

BOOL InitInstance(HINSTANCE hInstance, int nCmdShow)
{
    g_hInst = hInstance;

    g_hWnd = CreateWindowExW(
        0,
        L"ServiceManagerClass",
        L"服务管理工具",
        WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN,
        CW_USEDEFAULT, CW_USEDEFAULT,
        1200, 750,
        NULL, NULL, hInstance, NULL);

    if (!g_hWnd) return FALSE;

    ShowWindow(g_hWnd, nCmdShow);
    UpdateWindow(g_hWnd);
    return TRUE;
}

void CreateControls()
{
    // Create Toolbar - 使用简单样式，不使用TBSTYLE_LIST
    g_hToolbar = CreateWindowExW(0, TOOLBARCLASSNAMEW, NULL,
        WS_CHILD | WS_VISIBLE | TBSTYLE_FLAT | CCS_NODIVIDER | WS_CLIPSIBLINGS,
        0, 0, 1200, 40, g_hWnd, (HMENU)ID_TOOLBAR, g_hInst, NULL);

    if (g_hToolbar)
    {
        TBBUTTON tbButtons[] = {
            {0, ID_START, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"启动"},
            {0, ID_STOP, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"停止"},
            {0, ID_PAUSE, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"暂停"},
            {0, ID_CONTINUE, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"继续"},
            {0, ID_RESTART, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"重启"},
            {0, 0, TBSTATE_ENABLED, BTNS_SEP, {0}, 0, 0},
            {0, ID_REFRESH, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"刷新"},
            {0, 0, TBSTATE_ENABLED, BTNS_SEP, {0}, 0, 0},
            {0, ID_AUTO, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"自动"},
            {0, ID_MANUAL, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"手动"},
            {0, ID_DISABLED, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"禁用"},
            {0, 0, TBSTATE_ENABLED, BTNS_SEP, {0}, 0, 0},
            {0, ID_VIEW_LIST, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"列表视图"},
            {0, ID_VIEW_GRAPH, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"依赖图"},
            {0, 0, TBSTATE_ENABLED, BTNS_SEP, {0}, 0, 0},
            {0, ID_ADD_SERVICE, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"添加"},
            {0, ID_DELETE_SERVICE, TBSTATE_ENABLED, BTNS_BUTTON, {0}, 0, (INT_PTR)L"删除"},
        };

        SendMessage(g_hToolbar, TB_BUTTONSTRUCTSIZE, sizeof(TBBUTTON), 0);
        int btnCount = sizeof(tbButtons) / sizeof(TBBUTTON);
        SendMessage(g_hToolbar, TB_ADDBUTTONS, btnCount, (LPARAM)tbButtons);

        SendMessage(g_hToolbar, TB_SETBUTTONSIZE, 0, MAKELONG(60, 32));
        SendMessage(g_hToolbar, TB_AUTOSIZE, 0, 0);
    }

    // Create ListView
    g_hListView = CreateWindowExW(WS_EX_CLIENTEDGE, WC_LISTVIEWW, L"",
        WS_CHILD | WS_VISIBLE | LVS_REPORT | LVS_SINGLESEL | LVS_SHOWSELALWAYS | WS_CLIPSIBLINGS,
        0, 40, 500, 500, g_hWnd, (HMENU)ID_LISTVIEW, g_hInst, NULL);

    if (g_hListView)
    {
        ListView_SetExtendedListViewStyle(g_hListView, LVS_EX_FULLROWSELECT | LVS_EX_GRIDLINES | LVS_EX_DOUBLEBUFFER);

        LVCOLUMNW lvc;
        memset(&lvc, 0, sizeof(lvc));
        lvc.mask = LVCF_FMT | LVCF_WIDTH | LVCF_TEXT | LVCF_SUBITEM;

        wchar_t header1[] = L"状态";
        wchar_t header2[] = L"服务名称";
        wchar_t header3[] = L"显示名称";
        wchar_t header4[] = L"启动类型";
        wchar_t header5[] = L"描述";

        wchar_t* headers[] = { header1, header2, header3, header4, header5 };
        int widths[] = { 80, 180, 250, 100, 400 };

        for (int i = 0; i < 5; i++)
        {
            lvc.iSubItem = i;
            lvc.pszText = headers[i];
            lvc.cx = widths[i];
            lvc.fmt = (i == 0 || i == 3) ? LVCFMT_CENTER : LVCFMT_LEFT;
            ListView_InsertColumn(g_hListView, i, &lvc);
        }
    }

    // Create Splitter
    WNDCLASSW wcSplit = { 0 };
    wcSplit.lpfnWndProc = SplitterProc;
    wcSplit.hInstance = g_hInst;
    wcSplit.lpszClassName = L"SplitterClass";
    wcSplit.hCursor = LoadCursor(NULL, IDC_SIZEWE);
    wcSplit.style = CS_HREDRAW | CS_VREDRAW;
    wcSplit.hbrBackground = (HBRUSH)GetStockObject(GRAY_BRUSH);
    RegisterClassW(&wcSplit);

    g_hSplitter = CreateWindowW(L"SplitterClass", L"",
        WS_CHILD | WS_VISIBLE | WS_CLIPSIBLINGS,
        500, 40, 4, 500, g_hWnd, (HMENU)ID_SPLITTER, g_hInst, NULL);

    // Create Graph Panel
    WNDCLASSW wc = { 0 };
    wc.lpfnWndProc = GraphPanelProc;
    wc.hInstance = g_hInst;
    wc.lpszClassName = L"GraphPanelClass";
    wc.hbrBackground = (HBRUSH)GetStockObject(WHITE_BRUSH);
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.style = CS_HREDRAW | CS_VREDRAW | CS_DBLCLKS;
    RegisterClassW(&wc);

    g_hGraphPanel = CreateWindowW(L"GraphPanelClass", L"",
        WS_CHILD | WS_VISIBLE | WS_BORDER | WS_CLIPSIBLINGS,
        504, 40, 400, 500, g_hWnd, (HMENU)ID_GRAPH_PANEL, g_hInst, NULL);

    // Create Status Bar
    g_hStatusBar = CreateWindowExW(0, STATUSCLASSNAMEW, NULL,
        WS_CHILD | WS_VISIBLE | SBARS_SIZEGRIP,
        0, 0, 0, 0, g_hWnd, (HMENU)ID_STATUSBAR, g_hInst, NULL);

    if (g_hStatusBar)
    {
        int parts[2] = { -1, 0 };
        SendMessage(g_hStatusBar, SB_SETPARTS, 1, (LPARAM)parts);
    }
}

void DrawStatusIcon(HDC hDC, int x, int y, DWORD dwStatus, int size)
{
    COLORREF color = CServiceManager::GetStatusColor(dwStatus);
    HBRUSH hBrush = CreateSolidBrush(color);
    HPEN hPen = CreatePen(PS_SOLID, 1, RGB(80, 80, 80));

    HBRUSH hOldBrush = (HBRUSH)SelectObject(hDC, hBrush);
    HPEN hOldPen = (HPEN)SelectObject(hDC, hPen);

    int cx = x + size / 2;
    int cy = y + size / 2;
    int r = size / 2 - 3;

    Ellipse(hDC, cx - r, cy - r, cx + r, cy + r);

    SelectObject(hDC, hOldBrush);
    SelectObject(hDC, hOldPen);
    DeleteObject(hBrush);
    DeleteObject(hPen);
}

void RefreshServiceList()
{
    if (!g_hListView) return;

    ListView_DeleteAllItems(g_hListView);
    g_ServiceMgr.EnumServices(g_services);
    g_depGraph.SetServices(g_services);

    wchar_t emptyText[] = L"";

    for (size_t i = 0; i < g_services.size(); i++)
    {
        LVITEMW lvi;
        memset(&lvi, 0, sizeof(lvi));
        lvi.mask = LVIF_TEXT | LVIF_PARAM;
        lvi.iItem = (int)i;
        lvi.iSubItem = 0;
        lvi.pszText = emptyText;
        lvi.lParam = (LPARAM)i;
        ListView_InsertItem(g_hListView, &lvi);

        ListView_SetItemText(g_hListView, (int)i, 1, (LPWSTR)g_services[i].strName.c_str());
        ListView_SetItemText(g_hListView, (int)i, 2, (LPWSTR)g_services[i].strDisplayName.c_str());
        ListView_SetItemText(g_hListView, (int)i, 3, (LPWSTR)CServiceManager::GetStartTypeString(g_services[i].dwStartType).c_str());
        ListView_SetItemText(g_hListView, (int)i, 4, (LPWSTR)g_services[i].strDescription.c_str());
    }

    UpdateStatusBar();
}

void UpdateStatusBar()
{
    if (!g_hStatusBar) return;

    int running = 0, stopped = 0, paused = 0;
    for (size_t i = 0; i < g_services.size(); i++)
    {
        if (g_services[i].dwStatus == SERVICE_RUNNING) running++;
        else if (g_services[i].dwStatus == SERVICE_STOPPED) stopped++;
        else if (g_services[i].dwStatus == SERVICE_PAUSED) paused++;
    }

    wchar_t buf[512];
    swprintf(buf, L"共 %d 个服务 | 运行: %d | 停止: %d | 暂停: %d", (int)g_services.size(), running, stopped, paused);
    SendMessage(g_hStatusBar, SB_SETTEXT, 0, (LPARAM)buf);
}

void LayoutControls()
{
    if (!g_hWnd) return;

    RECT rc;
    GetClientRect(g_hWnd, &rc);

    int toolbarHeight = 40;
    if (g_hToolbar)
    {
        RECT tbRect;
        GetWindowRect(g_hToolbar, &tbRect);
        toolbarHeight = tbRect.bottom - tbRect.top;
        SetWindowPos(g_hToolbar, NULL, 0, 0, rc.right, toolbarHeight, SWP_NOZORDER | SWP_NOACTIVATE);
    }

    int statusHeight = 25;
    if (g_hStatusBar)
    {
        SendMessage(g_hStatusBar, WM_SIZE, 0, 0);
    }

    int contentTop = toolbarHeight;
    int contentBottom = rc.bottom - statusHeight;
    int contentHeight = contentBottom - contentTop;

    if (contentHeight < 100) contentHeight = 100;

    if (g_nSplitterPos < 200) g_nSplitterPos = 200;
    if (g_nSplitterPos > rc.right - 200) g_nSplitterPos = rc.right - 200;

    if (g_bViewGraph)
    {
        if (g_hListView) ShowWindow(g_hListView, SW_HIDE);
        if (g_hSplitter) ShowWindow(g_hSplitter, SW_HIDE);
        if (g_hGraphPanel)
        {
            SetWindowPos(g_hGraphPanel, NULL, 0, contentTop, rc.right, contentHeight, SWP_NOZORDER | SWP_NOACTIVATE);
            ShowWindow(g_hGraphPanel, SW_SHOW);
            InvalidateRect(g_hGraphPanel, NULL, TRUE);
        }
    }
    else
    {
        if (g_hListView)
        {
            SetWindowPos(g_hListView, NULL, 0, contentTop, g_nSplitterPos, contentHeight, SWP_NOZORDER | SWP_NOACTIVATE);
            ShowWindow(g_hListView, SW_SHOW);
        }

        if (g_hSplitter)
        {
            SetWindowPos(g_hSplitter, NULL, g_nSplitterPos, contentTop, 4, contentHeight, SWP_NOZORDER | SWP_NOACTIVATE);
            ShowWindow(g_hSplitter, SW_SHOW);
        }

        if (g_hGraphPanel)
        {
            SetWindowPos(g_hGraphPanel, NULL, g_nSplitterPos + 4, contentTop, rc.right - g_nSplitterPos - 4, contentHeight, SWP_NOZORDER | SWP_NOACTIVATE);
            ShowWindow(g_hGraphPanel, SW_SHOW);
            InvalidateRect(g_hGraphPanel, NULL, TRUE);
        }
    }
}

LRESULT CALLBACK WndProc(HWND hWnd, UINT message, WPARAM wParam, LPARAM lParam)
{
    switch (message)
    {
    case WM_CREATE:
    {
        // 关键修复：在CreateWindowExW返回前，WM_CREATE已发送，此时g_hWnd还未赋值
        // 需要先手动设置g_hWnd
        g_hWnd = hWnd;
        CreateControls();
        LayoutControls();
        RefreshServiceList();

        if (g_services.empty() && g_hStatusBar)
        {
            wchar_t statusMsg[] = L"请以管理员身份运行以获得完全功能";
            SendMessage(g_hStatusBar, SB_SETTEXT, 0, (LPARAM)statusMsg);
        }
        break;
    }
    case WM_SIZE:
    {
        LayoutControls();
        break;
    }
    case WM_NOTIFY:
    {
        LPNMHDR hdr = (LPNMHDR)lParam;
        if (hdr->hwndFrom == g_hListView)
        {
            if (((LPNMLISTVIEW)lParam)->hdr.code == NM_CUSTOMDRAW)
            {
                LPNMLVCUSTOMDRAW lpcd = (LPNMLVCUSTOMDRAW)lParam;
                if (lpcd->nmcd.dwDrawStage == CDDS_ITEMPREPAINT)
                {
                    int idx = (int)lpcd->nmcd.lItemlParam;
                    if (idx >= 0 && idx < (int)g_services.size())
                    {
                        HDC hDC = lpcd->nmcd.hdc;
                        RECT rcIcon;
                        ListView_GetSubItemRect(g_hListView, idx, 0, LVIR_BOUNDS, &rcIcon);

                        int cy = rcIcon.bottom - rcIcon.top;
                        DrawStatusIcon(hDC, rcIcon.left, rcIcon.top, g_services[idx].dwStatus, cy);

                        RECT rcText;
                        ListView_GetSubItemRect(g_hListView, idx, 0, LVIR_LABEL, &rcText);
                        SetBkMode(hDC, TRANSPARENT);
                        SetTextColor(hDC, GetSysColor(COLOR_WINDOWTEXT));

                        HFONT hFont = (HFONT)SendMessage(g_hListView, WM_GETFONT, 0, 0);
                        HFONT hOldFont = (HFONT)SelectObject(hDC, hFont);
                        DrawTextW(hDC, CServiceManager::GetStatusString(g_services[idx].dwStatus).c_str(), -1,
                            &rcText, DT_VCENTER | DT_CENTER | DT_SINGLELINE);
                        SelectObject(hDC, hOldFont);
                    }
                    return CDRF_DODEFAULT;
                }
            }
            else if (((LPNMLISTVIEW)lParam)->hdr.code == LVN_ITEMCHANGED)
            {
                LPNMLISTVIEW pnmv = (LPNMLISTVIEW)lParam;
                if (pnmv->uNewState & LVIS_SELECTED)
                {
                    g_nSelectedItem = pnmv->iItem;
                    if (g_nSelectedItem >= 0 && g_nSelectedItem < (int)g_services.size() && g_hGraphPanel)
                    {
                        g_depGraph.BuildGraph(g_services[g_nSelectedItem].strName);
                        InvalidateRect(g_hGraphPanel, NULL, TRUE);
                    }
                }
                break;
            }
        }
        break;
    }
    case WM_CONTEXTMENU:
    {
        if ((HWND)wParam == g_hListView)
            ShowContextMenu(hWnd, LOWORD(lParam), HIWORD(lParam));
        break;
    }
    case WM_COMMAND:
    {
        int wmId = LOWORD(wParam);

        if (wmId == ID_REFRESH)
        {
            RefreshServiceList();
            InvalidateRect(g_hGraphPanel, NULL, TRUE);
        }
        else if (wmId == ID_VIEW_LIST)
        {
            g_bViewGraph = false;
            LayoutControls();
        }
        else if (wmId == ID_VIEW_GRAPH)
        {
            g_bViewGraph = true;
            LayoutControls();
        }
        else if (wmId == ID_ADD_SERVICE)
        {
            DialogBoxW(g_hInst, MAKEINTRESOURCEW(101), hWnd, AddServiceDlgProc);
        }
        else if (g_nSelectedItem >= 0 && g_nSelectedItem < (int)g_services.size())
        {
            const std::wstring& name = g_services[g_nSelectedItem].strName;
            bool success = false;

            switch (wmId)
            {
            case ID_START:
                success = g_ServiceMgr.StartService(name);
                if (!success) MessageBoxW(hWnd, L"启动服务失败！请检查权限。", L"错误", MB_ICONERROR);
                break;
            case ID_STOP:
                success = g_ServiceMgr.StopService(name);
                if (!success) MessageBoxW(hWnd, L"停止服务失败！请检查权限。", L"错误", MB_ICONERROR);
                break;
            case ID_PAUSE:
                success = g_ServiceMgr.PauseService(name);
                if (!success) MessageBoxW(hWnd, L"暂停服务失败！该服务可能不支持暂停。", L"错误", MB_ICONERROR);
                break;
            case ID_CONTINUE:
                success = g_ServiceMgr.ContinueService(name);
                if (!success) MessageBoxW(hWnd, L"继续服务失败！", L"错误", MB_ICONERROR);
                break;
            case ID_RESTART:
                success = g_ServiceMgr.RestartService(name);
                if (!success) MessageBoxW(hWnd, L"重启服务失败！", L"错误", MB_ICONERROR);
                break;
            case ID_AUTO:
                success = g_ServiceMgr.SetStartType(name, SERVICE_AUTO_START);
                if (success) MessageBoxW(hWnd, L"启动类型已设置为自动。", L"成功", MB_ICONINFORMATION);
                else MessageBoxW(hWnd, L"设置失败！", L"错误", MB_ICONERROR);
                break;
            case ID_MANUAL:
                success = g_ServiceMgr.SetStartType(name, SERVICE_DEMAND_START);
                if (success) MessageBoxW(hWnd, L"启动类型已设置为手动。", L"成功", MB_ICONINFORMATION);
                else MessageBoxW(hWnd, L"设置失败！", L"错误", MB_ICONERROR);
                break;
            case ID_DISABLED:
                success = g_ServiceMgr.SetStartType(name, SERVICE_DISABLED);
                if (success) MessageBoxW(hWnd, L"启动类型已设置为禁用。", L"成功", MB_ICONINFORMATION);
                else MessageBoxW(hWnd, L"设置失败！", L"错误", MB_ICONERROR);
                break;
            case ID_DELETE_SERVICE:
                if (MessageBoxW(hWnd, L"确定要删除此服务吗？\n此操作不可恢复！", L"确认删除", MB_YESNO | MB_ICONWARNING | MB_DEFBUTTON2) == IDYES)
                {
                    success = g_ServiceMgr.DeleteService(name);
                    if (success) MessageBoxW(hWnd, L"服务已删除。", L"成功", MB_ICONINFORMATION);
                    else MessageBoxW(hWnd, L"删除服务失败！请检查权限。", L"错误", MB_ICONERROR);
                }
                break;
            }

            if (success)
                RefreshServiceList();
        }
        break;
    }
    case WM_CLOSE:
    {
        DestroyWindow(hWnd);
        break;
    }
    case WM_DESTROY:
    {
        PostQuitMessage(0);
        break;
    }
    case WM_ERASEBKGND:
    {
        HDC hDC = (HDC)wParam;
        RECT rc;
        GetClientRect(hWnd, &rc);
        FillRect(hDC, &rc, (HBRUSH)GetStockObject(WHITE_BRUSH));
        return TRUE;
    }
    case WM_PAINT:
    {
        PAINTSTRUCT ps;
        HDC hDC = BeginPaint(hWnd, &ps);
        RECT rc;
        GetClientRect(hWnd, &rc);
        FillRect(hDC, &rc, (HBRUSH)GetStockObject(WHITE_BRUSH));
        EndPaint(hWnd, &ps);
        break;
    }
    default:
        return DefWindowProcW(hWnd, message, wParam, lParam);
    }
    return 0;
}

LRESULT CALLBACK GraphPanelProc(HWND hWnd, UINT message, WPARAM wParam, LPARAM lParam)
{
    switch (message)
    {
    case WM_PAINT:
    {
        PAINTSTRUCT ps;
        HDC hDC = BeginPaint(hWnd, &ps);
        RECT rc;
        GetClientRect(hWnd, &rc);

        FillRect(hDC, &rc, (HBRUSH)GetStockObject(WHITE_BRUSH));
        g_depGraph.Draw(hDC, rc);

        EndPaint(hWnd, &ps);
        break;
    }
    case WM_LBUTTONDOWN:
    {
        g_depGraph.OnClick(LOWORD(lParam), HIWORD(lParam));
        InvalidateRect(hWnd, NULL, TRUE);
        break;
    }
    case WM_ERASEBKGND:
    {
        return TRUE;
    }
    default:
        return DefWindowProcW(hWnd, message, wParam, lParam);
    }
    return 0;
}

LRESULT CALLBACK SplitterProc(HWND hWnd, UINT message, WPARAM wParam, LPARAM lParam)
{
    switch (message)
    {
    case WM_PAINT:
    {
        PAINTSTRUCT ps;
        HDC hDC = BeginPaint(hWnd, &ps);
        RECT rc;
        GetClientRect(hWnd, &rc);
        FillRect(hDC, &rc, (HBRUSH)GetStockObject(GRAY_BRUSH));
        EndPaint(hWnd, &ps);
        break;
    }
    case WM_LBUTTONDOWN:
    {
        g_bDraggingSplitter = true;
        SetCapture(hWnd);
        break;
    }
    case WM_LBUTTONUP:
    {
        if (g_bDraggingSplitter)
        {
            g_bDraggingSplitter = false;
            ReleaseCapture();
            POINT pt;
            pt.x = LOWORD(lParam);
            MapWindowPoints(hWnd, g_hWnd, &pt, 1);
            g_nSplitterPos = pt.x;
            LayoutControls();
        }
        break;
    }
    case WM_MOUSEMOVE:
    {
        if (g_bDraggingSplitter && (wParam & MK_LBUTTON))
        {
            POINT pt;
            pt.x = LOWORD(lParam);
            MapWindowPoints(hWnd, g_hWnd, &pt, 1);
            g_nSplitterPos = pt.x;
            LayoutControls();
        }
        break;
    }
    default:
        return DefWindowProcW(hWnd, message, wParam, lParam);
    }
    return 0;
}

void ShowContextMenu(HWND hWnd, int x, int y)
{
    if (g_nSelectedItem < 0) return;

    HMENU hMenu = CreatePopupMenu();
    AppendMenuW(hMenu, MF_STRING, ID_START, L"启动服务");
    AppendMenuW(hMenu, MF_STRING, ID_STOP, L"停止服务");
    AppendMenuW(hMenu, MF_STRING, ID_PAUSE, L"暂停服务");
    AppendMenuW(hMenu, MF_STRING, ID_CONTINUE, L"继续服务");
    AppendMenuW(hMenu, MF_STRING, ID_RESTART, L"重启服务");
    AppendMenuW(hMenu, MF_SEPARATOR, 0, NULL);

    HMENU hStartTypeMenu = CreatePopupMenu();
    AppendMenuW(hStartTypeMenu, MF_STRING, ID_AUTO, L"自动");
    AppendMenuW(hStartTypeMenu, MF_STRING, ID_MANUAL, L"手动");
    AppendMenuW(hStartTypeMenu, MF_STRING, ID_DISABLED, L"禁用");
    AppendMenuW(hMenu, MF_POPUP, (UINT_PTR)hStartTypeMenu, L"设置启动类型");

    AppendMenuW(hMenu, MF_SEPARATOR, 0, NULL);
    AppendMenuW(hMenu, MF_STRING, ID_DELETE_SERVICE, L"删除服务");
    AppendMenuW(hMenu, MF_SEPARATOR, 0, NULL);
    AppendMenuW(hMenu, MF_STRING, ID_REFRESH, L"刷新列表");

    TrackPopupMenu(hMenu, TPM_TOPALIGN | TPM_LEFTALIGN, x, y, 0, hWnd, NULL);
    DestroyMenu(hStartTypeMenu);
    DestroyMenu(hMenu);
}

INT_PTR CALLBACK AddServiceDlgProc(HWND hDlg, UINT message, WPARAM wParam, LPARAM lParam)
{
    switch (message)
    {
    case WM_INITDIALOG:
    {
        HWND hCombo = GetDlgItem(hDlg, 1003);
        ComboBox_AddString(hCombo, L"自动");
        ComboBox_AddString(hCombo, L"手动");
        ComboBox_AddString(hCombo, L"禁用");
        ComboBox_SetCurSel(hCombo, 0);
        return TRUE;
    }
    case WM_COMMAND:
    {
        if (LOWORD(wParam) == IDOK)
        {
            wchar_t name[256], display[256], path[512];
            GetDlgItemTextW(hDlg, 1001, name, 256);
            GetDlgItemTextW(hDlg, 1002, display, 256);
            GetDlgItemTextW(hDlg, 1004, path, 512);

            int startType = ComboBox_GetCurSel(GetDlgItem(hDlg, 1003));
            DWORD dwStart = SERVICE_AUTO_START;
            if (startType == 1) dwStart = SERVICE_DEMAND_START;
            else if (startType == 2) dwStart = SERVICE_DISABLED;

            if (wcslen(name) > 0 && wcslen(path) > 0)
            {
                if (g_ServiceMgr.CreateService(name, display, path, dwStart))
                {
                    MessageBoxW(hDlg, L"服务创建成功！", L"成功", MB_ICONINFORMATION);
                    RefreshServiceList();
                }
                else
                {
                    MessageBoxW(hDlg, L"服务创建失败！请检查路径和权限。", L"错误", MB_ICONERROR);
                }
            }
            else
            {
                MessageBoxW(hDlg, L"请填写服务名称和可执行文件路径！", L"提示", MB_ICONWARNING);
                return TRUE;
            }
            EndDialog(hDlg, IDOK);
        }
        else if (LOWORD(wParam) == IDCANCEL)
        {
            EndDialog(hDlg, IDCANCEL);
        }
        break;
    }
    }
    return FALSE;
}
