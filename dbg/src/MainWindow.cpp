#include "MainWindow.h"
#include "DisasmView.h"
#include "MemoryView.h"
#include "RegistersView.h"
#include <commctrl.h>
#include <commdlg.h>
#include <shlobj.h>
#include <sstream>
#include <iomanip>

#pragma comment(lib, "comctl32.lib")
#pragma comment(lib, "comdlg32.lib")

#define WINDOW_CLASS_NAME L"SimpleDebuggerMainWindow"
#define WINDOW_TITLE L"Simple Debugger"

MainWindow* g_pMainWindow = nullptr;

MainWindow::MainWindow()
    : m_hWnd(nullptr)
    , m_hToolBar(nullptr)
    , m_hStatusBar(nullptr)
    , m_hDisasmView(nullptr)
    , m_hMemoryView(nullptr)
    , m_hRegistersView(nullptr)
    , m_hAddressEdit(nullptr)
    , m_hGotoButton(nullptr)
    , m_pDisasmView(nullptr)
    , m_pMemoryView(nullptr)
    , m_pRegistersView(nullptr)
    , m_hInstance(nullptr)
    , m_currentViewAddress(0)
    , m_fShowMemory(true)
    , m_fShowRegisters(true) {
    g_pMainWindow = this;
}

MainWindow::~MainWindow() {
    delete m_pDisasmView;
    delete m_pMemoryView;
    delete m_pRegistersView;
}

bool MainWindow::RegisterClass(HINSTANCE hInstance) {
    WNDCLASSEXW wcex = { sizeof(wcex) };
    wcex.style = CS_HREDRAW | CS_VREDRAW;
    wcex.lpfnWndProc = WindowProc;
    wcex.hInstance = hInstance;
    wcex.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wcex.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wcex.lpszClassName = WINDOW_CLASS_NAME;
    wcex.hIcon = LoadIcon(nullptr, IDI_APPLICATION);
    wcex.hIconSm = LoadIcon(nullptr, IDI_APPLICATION);

    return RegisterClassExW(&wcex) != 0;
}

bool MainWindow::Create(HINSTANCE hInstance) {
    m_hInstance = hInstance;

    INITCOMMONCONTROLSEX icex = { sizeof(icex), ICC_WIN95_CLASSES | ICC_LISTVIEW_CLASSES };
    InitCommonControlsEx(&icex);

    if (!RegisterClass(hInstance)) {
        return false;
    }

    if (!DisasmView::RegisterClass(hInstance)) {
        return false;
    }
    if (!MemoryView::RegisterClass(hInstance)) {
        return false;
    }
    if (!RegistersView::RegisterClass(hInstance)) {
        return false;
    }

    int screenWidth = GetSystemMetrics(SM_CXSCREEN);
    int screenHeight = GetSystemMetrics(SM_CYSCREEN);
    int windowWidth = min(1200, screenWidth - 100);
    int windowHeight = min(800, screenHeight - 100);
    int windowX = (screenWidth - windowWidth) / 2;
    int windowY = (screenHeight - windowHeight) / 2;

    HMENU hMenu = LoadMenuW(hInstance, MAKEINTRESOURCEW(1));
    if (!hMenu) {
        DWORD err = GetLastError();
    }

    m_hWnd = CreateWindowExW(
        0,
        WINDOW_CLASS_NAME,
        WINDOW_TITLE,
        WS_OVERLAPPEDWINDOW,
        windowX, windowY, windowWidth, windowHeight,
        nullptr, hMenu, hInstance, this
    );

    if (!m_hWnd) {
        DWORD err = GetLastError();
        return false;
    }

    if (!CreateWindows()) {
        return false;
    }

    m_debugger.SetDebugEventListener(m_hWnd);

    ShowWindow(m_hWnd, SW_SHOW);
    UpdateWindow(m_hWnd);

    return true;
}

bool MainWindow::CreateWindows() {
    m_hToolBar = CreateWindowEx(
        0, TOOLBARCLASSNAME, nullptr,
        WS_CHILD | WS_VISIBLE | TBSTYLE_FLAT | TBSTYLE_TOOLTIPS | TBSTYLE_LIST,
        0, 0, 0, 0, m_hWnd, (HMENU)IDC_TOOLBAR, m_hInstance, nullptr
    );

    SendMessage(m_hToolBar, TB_BUTTONSTRUCTSIZE, sizeof(TBBUTTON), 0);

    TBBUTTON tbb[8] = {};
    int btnIds[] = { ID_FILE_LAUNCH, ID_FILE_ATTACH, 0, ID_DEBUG_RUN, ID_DEBUG_STEPINTO, 0, ID_DEBUG_BREAKPOINT };
    LPCWSTR btnTexts[] = { L"Launch", L"Attach", nullptr, L"Run", L"Step", nullptr, L"Break" };

    for (int i = 0; i < 7; i++) {
        if (btnTexts[i]) {
            int idx = (int)SendMessage(m_hToolBar, TB_ADDSTRING, 0, (LPARAM)btnTexts[i]);
            tbb[i].iBitmap = 0;
            tbb[i].idCommand = btnIds[i];
            tbb[i].fsState = TBSTATE_ENABLED;
            tbb[i].iString = idx;
            tbb[i].fsStyle = TBSTYLE_BUTTON;
        } else {
            tbb[i].fsStyle = TBSTYLE_SEP;
        }
    }

    SendMessage(m_hToolBar, TB_ADDBUTTONS, 7, (LPARAM)&tbb);
    SendMessage(m_hToolBar, TB_AUTOSIZE, 0, 0);

    m_hAddressEdit = CreateWindowEx(
        WS_EX_CLIENTEDGE, L"EDIT", L"",
        WS_CHILD | WS_VISIBLE | ES_AUTOHSCROLL,
        0, 0, 200, 24, m_hWnd, (HMENU)IDC_ADDRESS_EDIT, m_hInstance, nullptr
    );

    m_hGotoButton = CreateWindowEx(
        0, L"BUTTON", L"Goto",
        WS_CHILD | WS_VISIBLE | BS_PUSHBUTTON,
        0, 0, 60, 24, m_hWnd, (HMENU)IDC_GOTO_BUTTON, m_hInstance, nullptr
    );

    m_hStatusBar = CreateWindowEx(
        0, STATUSCLASSNAME, nullptr,
        WS_CHILD | WS_VISIBLE | SBARS_SIZEGRIP,
        0, 0, 0, 0, m_hWnd, (HMENU)IDC_STATUS, m_hInstance, nullptr
    );

    int parts[4] = { 150, 300, 450, -1 };
    SendMessage(m_hStatusBar, SB_SETPARTS, 4, (LPARAM)parts);

    m_pDisasmView = new DisasmView();
    m_pDisasmView->SetDebugger(&m_debugger);
    m_hDisasmView = CreateWindowEx(
        WS_EX_CLIENTEDGE, L"DisasmView", nullptr,
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | WS_HSCROLL,
        0, 0, 0, 0, m_hWnd, (HMENU)IDC_DISASM_VIEW, m_hInstance, m_pDisasmView
    );
    if (!m_hDisasmView) {
        DWORD err = GetLastError();
        return false;
    }

    m_pMemoryView = new MemoryView();
    m_pMemoryView->SetDebugger(&m_debugger);
    m_hMemoryView = CreateWindowEx(
        WS_EX_CLIENTEDGE, L"MemoryView", nullptr,
        WS_CHILD | WS_VISIBLE | WS_VSCROLL | WS_HSCROLL,
        0, 0, 0, 0, m_hWnd, (HMENU)IDC_MEMORY_VIEW, m_hInstance, m_pMemoryView
    );
    if (!m_hMemoryView) {
        DWORD err = GetLastError();
        return false;
    }

    m_pRegistersView = new RegistersView();
    m_pRegistersView->SetDebugger(&m_debugger);
    m_hRegistersView = CreateWindowEx(
        WS_EX_CLIENTEDGE, L"RegistersView", nullptr,
        WS_CHILD | WS_VISIBLE,
        0, 0, 0, 0, m_hWnd, (HMENU)IDC_REGISTERS_VIEW, m_hInstance, m_pRegistersView
    );
    if (!m_hRegistersView) {
        DWORD err = GetLastError();
        return false;
    }

    UpdateLayout();
    UpdateStatus();

    return true;
}

void MainWindow::UpdateLayout() {
    RECT rcClient;
    GetClientRect(m_hWnd, &rcClient);

    RECT rcToolBar;
    GetWindowRect(m_hToolBar, &rcToolBar);
    int toolBarHeight = rcToolBar.bottom - rcToolBar.top + 8;

    RECT rcStatus;
    GetWindowRect(m_hStatusBar, &rcStatus);
    int statusHeight = rcStatus.bottom - rcStatus.top;

    int editY = toolBarHeight + 4;
    SetWindowPos(m_hAddressEdit, nullptr, 10, editY, 200, 24, SWP_NOZORDER);
    SetWindowPos(m_hGotoButton, nullptr, 215, editY, 60, 24, SWP_NOZORDER);

    int topY = editY + 30;
    int contentHeight = rcClient.bottom - topY - statusHeight;

    int rightPanelWidth = 300;
    int registersHeight = 250;

    SetWindowPos(m_hDisasmView, nullptr,
        0, topY,
        rcClient.right - rightPanelWidth, contentHeight,
        SWP_NOZORDER);

    if (m_fShowRegisters) {
        SetWindowPos(m_hRegistersView, nullptr,
            rcClient.right - rightPanelWidth, topY,
            rightPanelWidth, registersHeight,
            SWP_NOZORDER);

        if (m_fShowMemory) {
            SetWindowPos(m_hMemoryView, nullptr,
                rcClient.right - rightPanelWidth, topY + registersHeight,
                rightPanelWidth, contentHeight - registersHeight,
                SWP_NOZORDER);
        } else {
            SetWindowPos(m_hMemoryView, nullptr, 0, 0, 0, 0, SWP_HIDEWINDOW);
        }
    } else {
        SetWindowPos(m_hRegistersView, nullptr, 0, 0, 0, 0, SWP_HIDEWINDOW);

        if (m_fShowMemory) {
            SetWindowPos(m_hMemoryView, nullptr,
                rcClient.right - rightPanelWidth, topY,
                rightPanelWidth, contentHeight,
                SWP_NOZORDER);
        } else {
            SetWindowPos(m_hMemoryView, nullptr, 0, 0, 0, 0, SWP_HIDEWINDOW);
        }
    }

    SetWindowPos(m_hStatusBar, nullptr, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOZORDER);
}

void MainWindow::UpdateStatus() {
    std::wstring statusText;
    switch (m_debugger.GetState()) {
        case DebugState::Idle:     statusText = L"Idle"; break;
        case DebugState::Running:  statusText = L"Running"; break;
        case DebugState::Paused:   statusText = L"Paused"; break;
        case DebugState::SingleStep: statusText = L"Stepping"; break;
        case DebugState::Terminated: statusText = L"Terminated"; break;
    }
    SendMessage(m_hStatusBar, SB_SETTEXT, 0, (LPARAM)statusText.c_str());

    if (m_debugger.GetProcessId() != 0) {
        std::wostringstream oss;
        oss << L"PID: " << m_debugger.GetProcessId();
        SendMessage(m_hStatusBar, SB_SETTEXT, 1, (LPARAM)oss.str().c_str());
    } else {
        SendMessage(m_hStatusBar, SB_SETTEXT, 1, (LPARAM)L"");
    }

    std::wostringstream oss;
    oss << L"Breakpoints: " << m_debugger.GetBreakpoints().size();
    SendMessage(m_hStatusBar, SB_SETTEXT, 2, (LPARAM)oss.str().c_str());

    SendMessage(m_hStatusBar, SB_SETTEXT, 3, (LPARAM)L"Ready");
}

void MainWindow::UpdateAllViews() {
    if (m_pDisasmView) {
        m_pDisasmView->SetAddress(m_debugger.GetCurrentAddress());
        m_pDisasmView->Refresh();
    }

    if (m_pMemoryView) {
        if (m_debugger.GetCurrentAddress() != 0) {
            m_pMemoryView->SetAddress(m_debugger.GetCurrentAddress());
        }
        m_pMemoryView->Refresh();
    }

    if (m_pRegistersView) {
        m_pRegistersView->Refresh();
    }
}

void MainWindow::OnLaunchProcess() {
    OPENFILENAMEW ofn = { sizeof(ofn) };
    WCHAR szFile[MAX_PATH] = L"";

    ofn.hwndOwner = m_hWnd;
    ofn.lpstrFilter = L"Executable Files (*.exe)\0*.exe\0All Files (*.*)\0*.*\0";
    ofn.lpstrFile = szFile;
    ofn.nMaxFile = MAX_PATH;
    ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST;

    if (GetOpenFileNameW(&ofn)) {
        if (m_debugger.LaunchProcess(szFile)) {
            UpdateStatus();
        } else {
            MessageBoxW(m_hWnd, m_debugger.GetLastErrorString().c_str(), L"Error", MB_ICONERROR);
        }
    }
}

#include <tlhelp32.h>
#include <algorithm>
#pragma comment(lib, "kernel32.lib")

struct ProcessInfo {
    DWORD pid;
    std::wstring name;
};

static std::vector<ProcessInfo> EnumProcesses() {
    std::vector<ProcessInfo> result;

    HANDLE hSnapshot = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (hSnapshot == INVALID_HANDLE_VALUE) {
        return result;
    }

    PROCESSENTRY32W pe = { sizeof(pe) };
    if (Process32FirstW(hSnapshot, &pe)) {
        do {
            DWORD pid = pe.th32ProcessID;
            
            if (pid == 0 || pid == 4) {
                continue;
            }
            
            if (GetCurrentProcessId() == pid) {
                continue;
            }

            ProcessInfo info;
            info.pid = pid;
            info.name = pe.szExeFile;
            result.push_back(info);
        } while (Process32NextW(hSnapshot, &pe));
    }

    CloseHandle(hSnapshot);

    std::sort(result.begin(), result.end(), [](const ProcessInfo& a, const ProcessInfo& b) {
        return a.pid < b.pid;
    });

    return result;
}

struct ProcessDlgData {
    std::vector<ProcessInfo>* processes;
    int selectedIndex;
};

static INT_PTR CALLBACK ProcessDlgProc(HWND hDlg, UINT msg, WPARAM wParam, LPARAM lParam) {
    static ProcessDlgData* g_pData = nullptr;

    switch (msg) {
        case WM_INITDIALOG: {
            g_pData = (ProcessDlgData*)lParam;
            HWND hList = GetDlgItem(hDlg, 1000);

            LVCOLUMNW col = { 0 };
            col.mask = LVCF_TEXT | LVCF_WIDTH;
            col.pszText = (LPWSTR)L"PID";
            col.cx = 80;
            ListView_InsertColumn(hList, 0, &col);
            col.pszText = (LPWSTR)L"Process Name";
            col.cx = 200;
            ListView_InsertColumn(hList, 1, &col);

            ListView_SetExtendedListViewStyle(hList, LVS_EX_FULLROWSELECT);

            if (g_pData && g_pData->processes) {
                for (size_t i = 0; i < g_pData->processes->size(); i++) {
                    LVITEMW item = { 0 };
                    item.mask = LVIF_TEXT;
                    item.iItem = (int)i;
                    item.iSubItem = 0;

                    WCHAR pidStr[32];
                    swprintf_s(pidStr, L"%u", (*g_pData->processes)[i].pid);
                    item.pszText = pidStr;
                    ListView_InsertItem(hList, &item);

                    item.iSubItem = 1;
                    item.pszText = (LPWSTR)(*g_pData->processes)[i].name.c_str();
                    ListView_SetItem(hList, &item);
                }
            }

            RECT rcDlg, rcParent;
            GetWindowRect(GetParent(hDlg), &rcParent);
            GetWindowRect(hDlg, &rcDlg);
            int x = rcParent.left + (rcParent.right - rcParent.left - (rcDlg.right - rcDlg.left)) / 2;
            int y = rcParent.top + (rcParent.bottom - rcParent.top - (rcDlg.bottom - rcDlg.top)) / 2;
            SetWindowPos(hDlg, nullptr, x, y, 0, 0, SWP_NOSIZE | SWP_NOZORDER);

            return TRUE;
        }

        case WM_COMMAND:
            if (LOWORD(wParam) == IDOK) {
                HWND hList = GetDlgItem(hDlg, 1000);
                int selected = ListView_GetNextItem(hList, -1, LVNI_SELECTED);
                if (selected >= 0 && g_pData) {
                    g_pData->selectedIndex = selected;
                    EndDialog(hDlg, 1);
                } else {
                    MessageBoxW(hDlg, L"Please select a process", L"Note", MB_OK);
                }
                return TRUE;
            } else if (LOWORD(wParam) == IDCANCEL) {
                EndDialog(hDlg, 0);
                return TRUE;
            }
            break;

        case WM_NOTIFY: {
            LPNMHDR nmhdr = (LPNMHDR)lParam;
            if (nmhdr->code == NM_DBLCLK && nmhdr->idFrom == 1000) {
                SendMessage(hDlg, WM_COMMAND, IDOK, 0);
                return TRUE;
            }
            break;
        }
    }
    return FALSE;
}

void MainWindow::OnAttachProcess() {
    std::vector<ProcessInfo> processes = EnumProcesses();

    ProcessDlgData data;
    data.processes = &processes;
    data.selectedIndex = -1;

    INT_PTR result = DialogBoxParamW(m_hInstance, MAKEINTRESOURCEW(2), m_hWnd, ProcessDlgProc, (LPARAM)&data);

    if (result == 1 && data.selectedIndex >= 0) {
        DWORD pid = processes[data.selectedIndex].pid;
        if (m_debugger.AttachProcess(pid)) {
            UpdateStatus();
        } else {
            MessageBoxW(m_hWnd, m_debugger.GetLastErrorString().c_str(), L"Error", MB_ICONERROR);
        }
    }
}

void MainWindow::OnRun() {
    if (m_debugger.GetState() == DebugState::Paused ||
        m_debugger.GetState() == DebugState::SingleStep) {
        m_debugger.Continue();
        UpdateStatus();
    }
}

void MainWindow::OnStepInto() {
    if (m_debugger.GetState() == DebugState::Paused ||
        m_debugger.GetState() == DebugState::SingleStep) {
        m_debugger.StepInto();
        UpdateStatus();
    }
}

void MainWindow::OnStepOver() {
    if (m_debugger.GetState() == DebugState::Paused ||
        m_debugger.GetState() == DebugState::SingleStep) {
        m_debugger.StepOver();
        UpdateStatus();
    }
}

void MainWindow::OnToggleBreakpoint() {
    if (m_pDisasmView) {
        DWORD64 addr = m_debugger.GetCurrentAddress();
        if (addr != 0) {
            m_debugger.ToggleBreakpoint(addr);
            m_pDisasmView->Refresh();
            UpdateStatus();
        }
    }
}

void MainWindow::OnDebugPaused() {
    UpdateAllViews();
    UpdateStatus();
}

void MainWindow::OnDebugResumed() {
    UpdateStatus();
}

void MainWindow::OnDebugExit() {
    UpdateStatus();
}

void MainWindow::OnGotoAddress() {
    WCHAR buf[64] = { 0 };
    GetWindowTextW(m_hAddressEdit, buf, 64);

    std::wstring addrStr = buf;
    if (addrStr.empty()) return;

    DWORD64 address = 0;
    try {
        if (addrStr.substr(0, 2) == L"0x" || addrStr.substr(0, 2) == L"0X") {
            address = std::stoull(addrStr.substr(2), nullptr, 16);
        } else {
            address = std::stoull(addrStr, nullptr, 16);
        }
    } catch (...) {
        return;
    }

    if (m_pDisasmView) {
        m_pDisasmView->SetAddress(address);
        m_pDisasmView->Refresh();
    }

    if (m_pMemoryView) {
        m_pMemoryView->SetAddress(address);
        m_pMemoryView->Refresh();
    }
}

LRESULT CALLBACK MainWindow::WindowProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    MainWindow* pThis = nullptr;

    if (uMsg == WM_CREATE) {
        CREATESTRUCT* pCreate = (CREATESTRUCT*)lParam;
        pThis = (MainWindow*)pCreate->lpCreateParams;
        SetWindowLongPtr(hWnd, GWLP_USERDATA, (LONG_PTR)pThis);
        pThis->m_hWnd = hWnd;
    } else {
        pThis = (MainWindow*)GetWindowLongPtr(hWnd, GWLP_USERDATA);
    }

    if (!pThis) {
        return DefWindowProc(hWnd, uMsg, wParam, lParam);
    }

    switch (uMsg) {
        case WM_SIZE:
            pThis->UpdateLayout();
            return 0;

        case WM_COMMAND:
            switch (LOWORD(wParam)) {
                case ID_FILE_LAUNCH:   pThis->OnLaunchProcess(); break;
                case ID_FILE_ATTACH:   pThis->OnAttachProcess(); break;
                case ID_FILE_EXIT:     PostQuitMessage(0); break;
                case ID_DEBUG_RUN:     pThis->OnRun(); break;
                case ID_DEBUG_STEPINTO: pThis->OnStepInto(); break;
                case ID_DEBUG_STEPOVER: pThis->OnStepOver(); break;
                case ID_DEBUG_BREAKPOINT: pThis->OnToggleBreakpoint(); break;
                case ID_VIEW_MEMORY:   pThis->m_fShowMemory = !pThis->m_fShowMemory; pThis->UpdateLayout(); break;
                case ID_VIEW_REGISTERS: pThis->m_fShowRegisters = !pThis->m_fShowRegisters; pThis->UpdateLayout(); break;
                case IDC_GOTO_BUTTON:  pThis->OnGotoAddress(); break;
            }
            return 0;

        case WM_DEBUG_PAUSED:
            pThis->OnDebugPaused();
            return 0;

        case WM_DEBUG_RESUMED:
            pThis->OnDebugResumed();
            return 0;

        case WM_DEBUG_EXIT:
            pThis->OnDebugExit();
            return 0;

        case WM_DESTROY:
            PostQuitMessage(0);
            return 0;
    }

    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}

int MainWindow::Run() {
    MSG msg;
    while (GetMessage(&msg, nullptr, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    return (int)msg.wParam;
}
