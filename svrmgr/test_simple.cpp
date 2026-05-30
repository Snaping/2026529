#include <windows.h>
#include <commctrl.h>
#pragma comment(lib, "user32.lib")
#pragma comment(lib, "gdi32.lib")
#pragma comment(lib, "comctl32.lib")

HINSTANCE g_hInst;
HWND g_hWnd;

LRESULT CALLBACK WndProc(HWND hWnd, UINT message, WPARAM wParam, LPARAM lParam)
{
    switch (message)
    {
    case WM_CREATE:
    {
        // Create a simple static text control
        CreateWindowExW(0, L"STATIC", L"服务管理工具 - 测试窗口",
            WS_CHILD | WS_VISIBLE | SS_CENTER,
            50, 50, 400, 30,
            hWnd, NULL, g_hInst, NULL);

        // Create a button
        CreateWindowExW(0, L"BUTTON", L"测试按钮",
            WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
            50, 100, 100, 30,
            hWnd, NULL, g_hInst, NULL);

        // Create a list view
        HWND hListView = CreateWindowExW(WS_EX_CLIENTEDGE, WC_LISTVIEWW, L"",
            WS_CHILD | WS_VISIBLE | LVS_REPORT | LVS_SINGLESEL,
            50, 150, 500, 200,
            hWnd, NULL, g_hInst, NULL);

        LVCOLUMNW lvc;
        memset(&lvc, 0, sizeof(lvc));
        lvc.mask = LVCF_FMT | LVCF_WIDTH | LVCF_TEXT | LVCF_SUBITEM;
        wchar_t header1[] = L"列1";
        wchar_t header2[] = L"列2";
        lvc.iSubItem = 0; lvc.pszText = header1; lvc.cx = 200; lvc.fmt = LVCFMT_LEFT;
        ListView_InsertColumn(hListView, 0, &lvc);
        lvc.iSubItem = 1; lvc.pszText = header2; lvc.cx = 200;
        ListView_InsertColumn(hListView, 1, &lvc);

        // Add some test items
        wchar_t emptyText[] = L"";
        for (int i = 0; i < 10; i++)
        {
            LVITEMW lvi;
            memset(&lvi, 0, sizeof(lvi));
            lvi.mask = LVIF_TEXT;
            lvi.iItem = i;
            lvi.iSubItem = 0;
            lvi.pszText = emptyText;
            ListView_InsertItem(hListView, &lvi);

            wchar_t buf[50];
            swprintf_s(buf, L"测试项目 %d", i);
            ListView_SetItemText(hListView, i, 0, buf);
            ListView_SetItemText(hListView, i, 1, (LPWSTR)L"测试数据");
        }

        break;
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
    case WM_DESTROY:
        PostQuitMessage(0);
        break;
    default:
        return DefWindowProcW(hWnd, message, wParam, lParam);
    }
    return 0;
}

ATOM MyRegisterClass(HINSTANCE hInstance)
{
    WNDCLASSEXW wcex;
    memset(&wcex, 0, sizeof(wcex));
    wcex.cbSize = sizeof(WNDCLASSEX);
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WndProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(NULL, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = L"TestWindowClass";
    return RegisterClassExW(&wcex);
}

int WINAPI wWinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPWSTR lpCmdLine, int nCmdShow)
{
    INITCOMMONCONTROLSEX icex;
    icex.dwSize = sizeof(INITCOMMONCONTROLSEX);
    icex.dwICC = ICC_LISTVIEW_CLASSES | ICC_BAR_CLASSES;
    InitCommonControlsEx(&icex);

    g_hInst = hInstance;
    MyRegisterClass(hInstance);

    g_hWnd = CreateWindowExW(0, L"TestWindowClass", L"测试程序",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT, 800, 500, NULL, NULL, hInstance, NULL);

    if (!g_hWnd)
    {
        DWORD err = GetLastError();
        wchar_t buf[100];
        swprintf_s(buf, L"CreateWindow failed: %d", err);
        MessageBoxW(NULL, buf, L"Error", MB_OK | MB_ICONERROR);
        return FALSE;
    }

    ShowWindow(g_hWnd, nCmdShow);
    UpdateWindow(g_hWnd);

    MSG msg;
    while (GetMessage(&msg, NULL, 0, 0))
    {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }

    return (int)msg.wParam;
}
