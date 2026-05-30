#pragma comment(linker,"\"/manifestdependency:type='win32' name='Microsoft.Windows.Common-Controls' version='6.0.0.0' processorArchitecture='*' publicKeyToken='6595b64144ccf1df' language='*'\"")

#include <windows.h>
#include <windowsx.h>
#include <commctrl.h>
#include <shlobj.h>
#include <shellapi.h>
#include <shlwapi.h>
#include <objbase.h>
#include <commdlg.h>
#include <string>
#include <vector>
#include <algorithm>

#include "resource.h"

#define ID_TOOLBAR      1001
#define ID_LISTVIEW     1002
#define ID_STATUSBAR    1003

#define IDM_SCAN        2001
#define IDM_FIX         2002
#define IDM_BATCH_EDIT  2003
#define IDM_EXPORT_CSV  2004
#define IDM_REFRESH     2005
#define IDM_EXIT        2006
#define IDM_INFO        2007
#define IDM_DELETE_LNK  2008
#define IDM_SELECT_ALL  2009
#define IDM_FIX_AUTO    2010

#define COL_NAME        0
#define COL_TARGET      1
#define COL_ARGS        2
#define COL_WORKDIR     3
#define COL_ICON        4
#define COL_STATUS      5

struct ShortcutInfo {
    wchar_t lnkPath[MAX_PATH];
    wchar_t targetPath[MAX_PATH];
    wchar_t arguments[1024];
    wchar_t workDir[MAX_PATH];
    wchar_t iconPath[MAX_PATH];
    int iconIndex;
    wchar_t description[256];
    bool targetExists;
};

static HINSTANCE g_hInst = nullptr;
static HWND g_hMainWnd = nullptr;
static HWND g_hListView = nullptr;
static HWND g_hToolBar = nullptr;
static HWND g_hStatusBar = nullptr;
static std::vector<ShortcutInfo> g_shortcuts;
static wchar_t g_scanDir[MAX_PATH] = { 0 };

static bool ReadShortcut(const wchar_t* lnkPath, ShortcutInfo& info) {
    IShellLinkW* pShellLink = nullptr;
    IPersistFile* pPersistFile = nullptr;
    bool result = false;

    HRESULT hr = CoCreateInstance(CLSID_ShellLink, nullptr, CLSCTX_INPROC_SERVER,
        IID_IShellLinkW, (void**)&pShellLink);
    if (FAILED(hr)) return false;

    hr = pShellLink->QueryInterface(IID_IPersistFile, (void**)&pPersistFile);
    if (SUCCEEDED(hr)) {
        hr = pPersistFile->Load(lnkPath, STGM_READ | STGM_SHARE_DENY_NONE);
        if (SUCCEEDED(hr)) {
            hr = pShellLink->GetPath(info.targetPath, MAX_PATH, nullptr, SLGP_RAWPATH);
            if (FAILED(hr)) info.targetPath[0] = L'\0';

            hr = pShellLink->GetArguments(info.arguments, 1024);
            if (FAILED(hr)) info.arguments[0] = L'\0';

            hr = pShellLink->GetWorkingDirectory(info.workDir, MAX_PATH);
            if (FAILED(hr)) info.workDir[0] = L'\0';

            hr = pShellLink->GetIconLocation(info.iconPath, MAX_PATH, &info.iconIndex);
            if (FAILED(hr)) {
                info.iconPath[0] = L'\0';
                info.iconIndex = 0;
            }

            hr = pShellLink->GetDescription(info.description, 256);
            if (FAILED(hr)) info.description[0] = L'\0';

            info.targetExists = false;
            if (info.targetPath[0]) {
                DWORD attrs = GetFileAttributesW(info.targetPath);
                if (attrs != INVALID_FILE_ATTRIBUTES) {
                    info.targetExists = true;
                } else {
                    wchar_t expanded[MAX_PATH];
                    if (ExpandEnvironmentStringsW(info.targetPath, expanded, MAX_PATH)) {
                        attrs = GetFileAttributesW(expanded);
                        if (attrs != INVALID_FILE_ATTRIBUTES) {
                            wcscpy_s(info.targetPath, expanded);
                            info.targetExists = true;
                        }
                    }
                }
            }

            wcscpy_s(info.lnkPath, lnkPath);
            result = true;
        }
        pPersistFile->Release();
    }
    pShellLink->Release();
    return result;
}

static bool WriteShortcut(const ShortcutInfo& info) {
    IShellLinkW* pShellLink = nullptr;
    IPersistFile* pPersistFile = nullptr;
    bool result = false;

    HRESULT hr = CoCreateInstance(CLSID_ShellLink, nullptr, CLSCTX_INPROC_SERVER,
        IID_IShellLinkW, (void**)&pShellLink);
    if (FAILED(hr)) return false;

    hr = pShellLink->QueryInterface(IID_IPersistFile, (void**)&pPersistFile);
    if (SUCCEEDED(hr)) {
        hr = pPersistFile->Load(info.lnkPath, STGM_READWRITE);
        if (SUCCEEDED(hr)) {
            pShellLink->SetPath(info.targetPath);
            pShellLink->SetArguments(info.arguments);
            pShellLink->SetWorkingDirectory(info.workDir);
            pShellLink->SetIconLocation(info.iconPath, info.iconIndex);
            pShellLink->SetDescription(info.description);

            hr = pPersistFile->IsDirty();
            if (hr == S_OK) {
                hr = pPersistFile->Save(nullptr, TRUE);
                result = SUCCEEDED(hr);
            } else {
                result = true;
            }
        }
        pPersistFile->Release();
    }
    pShellLink->Release();
    return result;
}

static bool WriteShortcutTarget(const wchar_t* lnkPath, const wchar_t* newTarget) {
    IShellLinkW* pShellLink = nullptr;
    IPersistFile* pPersistFile = nullptr;
    bool result = false;

    HRESULT hr = CoCreateInstance(CLSID_ShellLink, nullptr, CLSCTX_INPROC_SERVER,
        IID_IShellLinkW, (void**)&pShellLink);
    if (FAILED(hr)) return false;

    hr = pShellLink->QueryInterface(IID_IPersistFile, (void**)&pPersistFile);
    if (SUCCEEDED(hr)) {
        hr = pPersistFile->Load(lnkPath, STGM_READWRITE);
        if (SUCCEEDED(hr)) {
            pShellLink->SetPath(newTarget);
            hr = pPersistFile->IsDirty();
            if (hr == S_OK) {
                hr = pPersistFile->Save(nullptr, TRUE);
                result = SUCCEEDED(hr);
            } else {
                result = true;
            }
        }
        pPersistFile->Release();
    }
    pShellLink->Release();
    return result;
}

static std::wstring GetFileName(const wchar_t* path) {
    const wchar_t* p = wcsrchr(path, L'\\');
    return p ? std::wstring(p + 1) : std::wstring(path);
}

static std::wstring GetFileNameWithoutExt(const wchar_t* path) {
    std::wstring name = GetFileName(path);
    size_t pos = name.find_last_of(L'.');
    if (pos != std::wstring::npos) name = name.substr(0, pos);
    return name;
}

static std::wstring FindFileInSystem(const wchar_t* fileName) {
    wchar_t searchPaths[10][MAX_PATH] = {};

    SHGetFolderPathW(nullptr, CSIDL_PROGRAM_FILES, nullptr, 0, searchPaths[0]);
    SHGetFolderPathW(nullptr, CSIDL_PROGRAM_FILESX86, nullptr, 0, searchPaths[1]);
    SHGetFolderPathW(nullptr, CSIDL_PROGRAMS, nullptr, 0, searchPaths[2]);
    SHGetFolderPathW(nullptr, CSIDL_DESKTOP, nullptr, 0, searchPaths[3]);
    SHGetFolderPathW(nullptr, CSIDL_STARTMENU, nullptr, 0, searchPaths[4]);
    GetWindowsDirectoryW(searchPaths[5], MAX_PATH);
    GetSystemDirectoryW(searchPaths[6], MAX_PATH);

    for (int i = 0; i < 7; i++) {
        if (searchPaths[i][0] == L'\0') continue;
        wchar_t findPath[MAX_PATH];
        wsprintfW(findPath, L"%s\\%s", searchPaths[i], fileName);
        if (GetFileAttributesW(findPath) != INVALID_FILE_ATTRIBUTES) {
            return std::wstring(findPath);
        }
    }

    wchar_t envPath[32768];
    if (GetEnvironmentVariableW(L"PATH", envPath, 32768)) {
        wchar_t* ctx = nullptr;
        wchar_t* tok = wcstok_s(envPath, L";", &ctx);
        while (tok) {
            wchar_t findPath[MAX_PATH];
            wsprintfW(findPath, L"%s\\%s", tok, fileName);
            if (GetFileAttributesW(findPath) != INVALID_FILE_ATTRIBUTES) {
                return std::wstring(findPath);
            }
            tok = wcstok_s(nullptr, L";", &ctx);
        }
    }

    return std::wstring();
}

static void ScanDirectory(const wchar_t* dirPath) {
    g_shortcuts.clear();

    wchar_t searchPath[MAX_PATH];
    wsprintfW(searchPath, L"%s\\*.lnk", dirPath);

    WIN32_FIND_DATAW fd;
    HANDLE hFind = FindFirstFileW(searchPath, &fd);
    if (hFind == INVALID_HANDLE_VALUE) return;

    do {
        if (fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) continue;

        wchar_t fullPath[MAX_PATH];
        wsprintfW(fullPath, L"%s\\%s", dirPath, fd.cFileName);

        ShortcutInfo info = {};
        if (ReadShortcut(fullPath, info)) {
            g_shortcuts.push_back(info);
        }
    } while (FindNextFileW(hFind, &fd));

    FindClose(hFind);
}

static void UpdateStatusBar() {
    int total = (int)g_shortcuts.size();
    int invalid = 0;
    for (const auto& s : g_shortcuts) {
        if (!s.targetExists) invalid++;
    }
    wchar_t text[512];
    wsprintfW(text, L"Total: %d  |  Invalid: %d  |  Directory: %s", total, invalid,
        g_scanDir[0] ? g_scanDir : L"(none)");
    SendMessageW(g_hStatusBar, SB_SETTEXTW, 0, (LPARAM)text);
}

static void PopulateListView() {
    SendMessageW(g_hListView, LVM_DELETEALLITEMS, 0, 0);

    for (int i = 0; i < (int)g_shortcuts.size(); i++) {
        const auto& s = g_shortcuts[i];

        LVITEMW lvi = {};
        lvi.mask = LVIF_TEXT;
        lvi.iItem = i;
        lvi.iSubItem = COL_NAME;

        std::wstring name = GetFileNameWithoutExt(s.lnkPath);
        lvi.pszText = const_cast<LPWSTR>(name.c_str());
        ListView_InsertItem(g_hListView, &lvi);

        ListView_SetItemText(g_hListView, i, COL_TARGET, const_cast<LPWSTR>(s.targetPath));
        ListView_SetItemText(g_hListView, i, COL_ARGS, const_cast<LPWSTR>(s.arguments));
        ListView_SetItemText(g_hListView, i, COL_WORKDIR, const_cast<LPWSTR>(s.workDir));

        wchar_t iconText[MAX_PATH + 16];
        if (s.iconPath[0])
            wsprintfW(iconText, L"%s,%d", s.iconPath, s.iconIndex);
        else
            wcscpy_s(iconText, L"(default)");
        ListView_SetItemText(g_hListView, i, COL_ICON, iconText);

        ListView_SetItemText(g_hListView, i, COL_STATUS,
            const_cast<LPWSTR>(s.targetExists ? L"Valid" : L"Invalid"));
    }

    UpdateStatusBar();
}

static int CALLBACK BrowseCallbackProc(HWND hwnd, UINT uMsg, LPARAM lParam, LPARAM lpData) {
    if (uMsg == BFFM_INITIALIZED && lpData) {
        SendMessageW(hwnd, BFFM_SETEXPANDED, TRUE, lpData);
        SendMessageW(hwnd, BFFM_SETSELECTIONW, TRUE, lpData);
    }
    return 0;
}

static bool BrowseForFolder(HWND hwnd, wchar_t* path, int pathSize) {
    BROWSEINFOW bi = {};
    bi.hwndOwner = hwnd;
    bi.lpszTitle = L"Select directory to scan for shortcuts:";
    bi.ulFlags = BIF_RETURNONLYFSDIRS | BIF_NEWDIALOGSTYLE;
    bi.lpfn = BrowseCallbackProc;
    bi.lParam = (LPARAM)path;

    PIDLIST_ABSOLUTE pidl = SHBrowseForFolderW(&bi);
    if (!pidl) return false;

    bool ok = SHGetPathFromIDListW(pidl, path) != 0;
    CoTaskMemFree(pidl);
    return ok;
}

static void DoScan() {
    wchar_t dir[MAX_PATH] = {};
    if (g_scanDir[0]) wcscpy_s(dir, g_scanDir);

    if (!BrowseForFolder(g_hMainWnd, dir, MAX_PATH)) return;

    wcscpy_s(g_scanDir, dir);
    ScanDirectory(g_scanDir);
    PopulateListView();
}

static void DoRefresh() {
    if (!g_scanDir[0]) return;
    ScanDirectory(g_scanDir);
    PopulateListView();
}

static void DoFixSelected() {
    int selCount = ListView_GetSelectedCount(g_hListView);
    if (selCount == 0) {
        MessageBoxW(g_hMainWnd, L"Please select shortcut(s) to fix.", L"Info", MB_OK | MB_ICONINFORMATION);
        return;
    }

    int idx = -1;
    int fixed = 0;
    while ((idx = ListView_GetNextItem(g_hListView, idx, LVNI_SELECTED)) != -1) {
        if (idx < 0 || idx >= (int)g_shortcuts.size()) continue;
        auto& s = g_shortcuts[idx];
        if (s.targetExists) continue;

        wchar_t szFile[MAX_PATH] = {};
        if (s.targetPath[0]) wcscpy_s(szFile, s.targetPath);

        OPENFILENAMEW ofn = {};
        ofn.lStructSize = sizeof(ofn);
        ofn.hwndOwner = g_hMainWnd;
        ofn.lpstrFile = szFile;
        ofn.nMaxFile = MAX_PATH;
        ofn.lpstrFilter = L"Executable Files\0*.exe;*.com;*.bat;*.cmd;*.msi\0All Files\0*.*\0";
        ofn.lpstrTitle = L"Select new target for shortcut";
        ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST;

        if (GetOpenFileNameW(&ofn)) {
            if (WriteShortcutTarget(s.lnkPath, szFile)) {
                wcscpy_s(s.targetPath, szFile);
                s.targetExists = (GetFileAttributesW(szFile) != INVALID_FILE_ATTRIBUTES);
                fixed++;
            }
        }
    }

    if (fixed > 0) {
        PopulateListView();
        wchar_t msg[256];
        wsprintfW(msg, L"Successfully fixed %d shortcut(s).", fixed);
        MessageBoxW(g_hMainWnd, msg, L"Fix Result", MB_OK | MB_ICONINFORMATION);
    }
}

static void DoAutoFix() {
    int fixed = 0;
    for (auto& s : g_shortcuts) {
        if (s.targetExists) continue;
        if (!s.targetPath[0]) continue;

        const wchar_t* fileName = wcsrchr(s.targetPath, L'\\');
        fileName = fileName ? fileName + 1 : s.targetPath;

        std::wstring found = FindFileInSystem(fileName);
        if (!found.empty()) {
            if (WriteShortcutTarget(s.lnkPath, found.c_str())) {
                wcscpy_s(s.targetPath, found.c_str());
                s.targetExists = true;
                fixed++;
            }
        }
    }

    if (fixed > 0) {
        PopulateListView();
        wchar_t msg[256];
        wsprintfW(msg, L"Auto-fixed %d shortcut(s).", fixed);
        MessageBoxW(g_hMainWnd, msg, L"Auto Fix", MB_OK | MB_ICONINFORMATION);
    } else {
        MessageBoxW(g_hMainWnd, L"No shortcuts could be auto-fixed.", L"Auto Fix", MB_OK | MB_ICONINFORMATION);
    }
}

struct BatchEditState {
    wchar_t arguments[1024];
    wchar_t workDir[MAX_PATH];
    wchar_t iconPath[MAX_PATH];
    int iconIndex;
    bool applyArgs;
    bool applyWorkDir;
    bool applyIcon;
};

static INT_PTR CALLBACK BatchEditDlgProc(HWND hDlg, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    static BatchEditState* pState = nullptr;

    switch (uMsg) {
    case WM_INITDIALOG: {
        pState = (BatchEditState*)lParam;
        SetDlgItemTextW(hDlg, IDC_ARGSEDIT, pState->arguments);
        SetDlgItemTextW(hDlg, IDC_WORKDIREDIT, pState->workDir);
        SetDlgItemTextW(hDlg, IDC_ICONEDIT, pState->iconPath);
        CheckDlgButton(hDlg, IDC_CHK_ARGS, BST_UNCHECKED);
        CheckDlgButton(hDlg, IDC_CHK_WORKDIR, BST_UNCHECKED);
        CheckDlgButton(hDlg, IDC_CHK_ICON, BST_UNCHECKED);
        return TRUE;
    }
    case WM_COMMAND:
        switch (LOWORD(wParam)) {
        case IDOK: {
            pState->applyArgs = IsDlgButtonChecked(hDlg, IDC_CHK_ARGS) == BST_CHECKED;
            pState->applyWorkDir = IsDlgButtonChecked(hDlg, IDC_CHK_WORKDIR) == BST_CHECKED;
            pState->applyIcon = IsDlgButtonChecked(hDlg, IDC_CHK_ICON) == BST_CHECKED;

            GetDlgItemTextW(hDlg, IDC_ARGSEDIT, pState->arguments, 1024);
            GetDlgItemTextW(hDlg, IDC_WORKDIREDIT, pState->workDir, MAX_PATH);
            GetDlgItemTextW(hDlg, IDC_ICONEDIT, pState->iconPath, MAX_PATH);

            EndDialog(hDlg, IDOK);
            return TRUE;
        }
        case IDCANCEL:
            EndDialog(hDlg, IDCANCEL);
            return TRUE;
        case IDC_BTN_BROWSE_ICON: {
            wchar_t szFile[MAX_PATH] = {};
            OPENFILENAMEW ofn = {};
            ofn.lStructSize = sizeof(ofn);
            ofn.hwndOwner = hDlg;
            ofn.lpstrFile = szFile;
            ofn.nMaxFile = MAX_PATH;
            ofn.lpstrFilter = L"Icon Files\0*.ico;*.exe;*.dll\0All Files\0*.*\0";
            ofn.lpstrTitle = L"Select icon file";
            ofn.Flags = OFN_FILEMUSTEXIST | OFN_PATHMUSTEXIST;
            if (GetOpenFileNameW(&ofn)) {
                SetDlgItemTextW(hDlg, IDC_ICONEDIT, szFile);
            }
            return TRUE;
        }
        case IDC_BTN_BROWSE_DIR: {
            wchar_t szDir[MAX_PATH] = {};
            BROWSEINFOW bi = {};
            bi.hwndOwner = hDlg;
            bi.lpszTitle = L"Select working directory:";
            bi.ulFlags = BIF_RETURNONLYFSDIRS | BIF_NEWDIALOGSTYLE;
            PIDLIST_ABSOLUTE pidl = SHBrowseForFolderW(&bi);
            if (pidl) {
                if (SHGetPathFromIDListW(pidl, szDir)) {
                    SetDlgItemTextW(hDlg, IDC_WORKDIREDIT, szDir);
                }
                CoTaskMemFree(pidl);
            }
            return TRUE;
        }
        }
        break;
    }
    return FALSE;
}

static void DoBatchEdit() {
    int selCount = ListView_GetSelectedCount(g_hListView);
    if (selCount == 0) {
        MessageBoxW(g_hMainWnd, L"Please select shortcut(s) to batch edit.",
            L"Info", MB_OK | MB_ICONINFORMATION);
        return;
    }

    BatchEditState state = {};
    int firstSel = ListView_GetNextItem(g_hListView, -1, LVNI_SELECTED);
    if (firstSel >= 0 && firstSel < (int)g_shortcuts.size()) {
        wcscpy_s(state.arguments, g_shortcuts[firstSel].arguments);
        wcscpy_s(state.workDir, g_shortcuts[firstSel].workDir);
        wcscpy_s(state.iconPath, g_shortcuts[firstSel].iconPath);
        state.iconIndex = g_shortcuts[firstSel].iconIndex;
    }

    INT_PTR result = DialogBoxParamW(g_hInst, MAKEINTRESOURCEW(RC_DLGBATCHEDIT), g_hMainWnd,
        BatchEditDlgProc, (LPARAM)&state);

    if (result != IDOK) return;

    int modified = 0;
    int idx = -1;
    while ((idx = ListView_GetNextItem(g_hListView, idx, LVNI_SELECTED)) != -1) {
        if (idx < 0 || idx >= (int)g_shortcuts.size()) continue;
        auto& s = g_shortcuts[idx];

        if (state.applyArgs) wcscpy_s(s.arguments, state.arguments);
        if (state.applyWorkDir) wcscpy_s(s.workDir, state.workDir);
        if (state.applyIcon) {
            wcscpy_s(s.iconPath, state.iconPath);
            s.iconIndex = state.iconIndex;
        }

        if (WriteShortcut(s)) modified++;
    }

    if (modified > 0) {
        PopulateListView();
        wchar_t msg[256];
        wsprintfW(msg, L"Successfully modified %d shortcut(s).", modified);
        MessageBoxW(g_hMainWnd, msg, L"Batch Edit", MB_OK | MB_ICONINFORMATION);
    }
}

static INT_PTR CALLBACK InfoDlgProc(HWND hDlg, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    static const ShortcutInfo* pInfo = nullptr;

    switch (uMsg) {
    case WM_INITDIALOG: {
        pInfo = (const ShortcutInfo*)lParam;

        std::wstring title = L"Shortcut Info - " + GetFileNameWithoutExt(pInfo->lnkPath);
        SetWindowTextW(hDlg, title.c_str());

        SetDlgItemTextW(hDlg, 101, pInfo->lnkPath);
        SetDlgItemTextW(hDlg, 102, pInfo->targetPath);
        SetDlgItemTextW(hDlg, 103, pInfo->arguments);
        SetDlgItemTextW(hDlg, 104, pInfo->workDir);

        wchar_t iconText[MAX_PATH + 16];
        if (pInfo->iconPath[0])
            wsprintfW(iconText, L"%s,%d", pInfo->iconPath, pInfo->iconIndex);
        else
            wcscpy_s(iconText, L"(default)");
        SetDlgItemTextW(hDlg, 105, iconText);

        SetDlgItemTextW(hDlg, 106, pInfo->description);
        SetDlgItemTextW(hDlg, 107, pInfo->targetExists ? L"Valid (target exists)" : L"Invalid (target missing)");

        if (!pInfo->targetExists) {
            HWND hEdit = GetDlgItem(hDlg, 107);
            SendMessageW(hEdit, EM_SETREADONLY, FALSE, 0);
        }

        return TRUE;
    }
    case WM_COMMAND:
        if (LOWORD(wParam) == IDOK || LOWORD(wParam) == IDCANCEL) {
            EndDialog(hDlg, LOWORD(wParam));
            return TRUE;
        }
        break;
    }
    return FALSE;
}

static void DoShowInfo(int idx) {
    if (idx < 0 || idx >= (int)g_shortcuts.size()) return;
    DialogBoxParamW(g_hInst, MAKEINTRESOURCEW(RC_DLGINFO), g_hMainWnd,
        InfoDlgProc, (LPARAM)&g_shortcuts[idx]);
}

static std::wstring EscapeCSV(const std::wstring& str) {
    if (str.find_first_of(L",\"\n\r") != std::wstring::npos) {
        std::wstring escaped = L"\"";
        for (wchar_t c : str) {
            if (c == L'"') escaped += L"\"\"";
            else escaped += c;
        }
        escaped += L"\"";
        return escaped;
    }
    return str;
}

static void DoExportCSV() {
    if (g_shortcuts.empty()) {
        MessageBoxW(g_hMainWnd, L"No shortcuts to export.", L"Info", MB_OK | MB_ICONINFORMATION);
        return;
    }

    wchar_t szFile[MAX_PATH] = L"shortcuts.csv";
    OPENFILENAMEW ofn = {};
    ofn.lStructSize = sizeof(ofn);
    ofn.hwndOwner = g_hMainWnd;
    ofn.lpstrFile = szFile;
    ofn.nMaxFile = MAX_PATH;
    ofn.lpstrFilter = L"CSV Files\0*.csv\0All Files\0*.*\0";
    ofn.lpstrDefExt = L"csv";
    ofn.Flags = OFN_OVERWRITEPROMPT | OFN_PATHMUSTEXIST;

    if (!GetSaveFileNameW(&ofn)) return;

    HANDLE hFile = CreateFileW(szFile, GENERIC_WRITE, 0, nullptr,
        CREATE_ALWAYS, FILE_ATTRIBUTE_NORMAL, nullptr);
    if (hFile == INVALID_HANDLE_VALUE) {
        MessageBoxW(g_hMainWnd, L"Failed to create CSV file.", L"Error", MB_OK | MB_ICONERROR);
        return;
    }

    DWORD written = 0;
    const BYTE bom[] = { 0xFF, 0xFE };
    WriteFile(hFile, bom, 2, &written, nullptr);

    std::wstring header = L"Name,Target Path,Arguments,Working Directory,Icon,Status\r\n";
    WriteFile(hFile, header.c_str(), (DWORD)(header.size() * sizeof(wchar_t)), &written, nullptr);

    for (const auto& s : g_shortcuts) {
        auto name = GetFileNameWithoutExt(s.lnkPath);

        std::wstring iconText;
        if (s.iconPath[0]) {
            iconText = std::wstring(s.iconPath) + L"," + std::to_wstring(s.iconIndex);
            iconText = L"\"" + iconText + L"\"";
        } else {
            iconText = L"(default)";
        }

        std::wstring line = EscapeCSV(name) + L"," +
            EscapeCSV(s.targetPath) + L"," +
            EscapeCSV(s.arguments) + L"," +
            EscapeCSV(s.workDir) + L"," +
            iconText + L"," +
            (s.targetExists ? L"Valid" : L"Invalid") + L"\r\n";

        WriteFile(hFile, line.c_str(), (DWORD)(line.size() * sizeof(wchar_t)), &written, nullptr);
    }

    CloseHandle(hFile);
    MessageBoxW(g_hMainWnd, L"CSV export completed successfully.", L"Export", MB_OK | MB_ICONINFORMATION);
}

static void DoSelectAll() {
    int count = ListView_GetItemCount(g_hListView);
    for (int i = 0; i < count; i++) {
        ListView_SetItemState(g_hListView, i, LVIS_SELECTED, LVIS_SELECTED);
    }
}

static std::wstring GetWin32ErrorString(DWORD error) {
    if (error == 0) return L"No error";
    wchar_t* pBuffer = nullptr;
    DWORD len = FormatMessageW(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
        nullptr, error, MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT),
        (LPWSTR)&pBuffer, 0, nullptr);
    if (len == 0 || !pBuffer) return L"Unknown error";
    std::wstring msg(pBuffer, len);
    while (!msg.empty() && (msg.back() == L'\r' || msg.back() == L'\n'))
        msg.pop_back();
    LocalFree(pBuffer);
    return msg;
}

static void DoDeleteSelected() {
    int selCount = ListView_GetSelectedCount(g_hListView);
    if (selCount == 0) return;

    wchar_t msg[256];
    wsprintfW(msg, L"Move %d selected shortcut file(s) to Recycle Bin?", selCount);
    if (MessageBoxW(g_hMainWnd, msg, L"Confirm Delete", MB_YESNO | MB_ICONWARNING) != IDYES)
        return;

    std::vector<int> toDelete;
    int idx = -1;
    while ((idx = ListView_GetNextItem(g_hListView, idx, LVNI_SELECTED)) != -1) {
        toDelete.push_back(idx);
    }

    std::sort(toDelete.begin(), toDelete.end());

    size_t totalPathLen = 0;
    for (int i : toDelete) {
        totalPathLen += wcslen(g_shortcuts[i].lnkPath) + 1;
    }
    totalPathLen += 1;

    std::vector<wchar_t> multiPaths(totalPathLen);
    size_t offset = 0;
    for (int i : toDelete) {
        size_t pathLen = wcslen(g_shortcuts[i].lnkPath);
        wcsncpy_s(multiPaths.data() + offset, totalPathLen - offset,
                  g_shortcuts[i].lnkPath, pathLen);
        offset += pathLen + 1;
    }
    multiPaths[offset] = L'\0';

    SHFILEOPSTRUCTW fos = {};
    fos.hwnd = g_hMainWnd;
    fos.wFunc = FO_DELETE;
    fos.pFrom = multiPaths.data();
    fos.pTo = nullptr;
    fos.fFlags = FOF_ALLOWUNDO | FOF_SIMPLEPROGRESS | FOF_NOERRORUI | FOF_WANTNUKEWARNING;
    fos.fAnyOperationsAborted = FALSE;
    fos.hNameMappings = nullptr;
    fos.lpszProgressTitle = L"Deleting shortcuts...";

    int ret = SHFileOperationW(&fos);

    std::vector<int> successfullyDeleted;
    if (ret == 0 && !fos.fAnyOperationsAborted) {
        for (int i : toDelete) {
            if (GetFileAttributesW(g_shortcuts[i].lnkPath) == INVALID_FILE_ATTRIBUTES) {
                successfullyDeleted.push_back(i);
            }
        }
    } else if (ret != 0) {
        std::wstring errMsg = L"Failed to delete shortcut(s).\n\nError code: " +
            std::to_wstring(ret) + L"\n" + GetWin32ErrorString((DWORD)ret);
        MessageBoxW(g_hMainWnd, errMsg.c_str(), L"Delete Failed", MB_OK | MB_ICONERROR);
        return;
    }

    if (!successfullyDeleted.empty()) {
        std::sort(successfullyDeleted.rbegin(), successfullyDeleted.rend());
        for (int i : successfullyDeleted) {
            g_shortcuts.erase(g_shortcuts.begin() + i);
        }
        PopulateListView();
    }

    wchar_t result[256];
    wsprintfW(result, L"Successfully moved %d of %d shortcut(s) to Recycle Bin.",
        (int)successfullyDeleted.size(), selCount);
    MessageBoxW(g_hMainWnd, result, L"Delete", MB_OK | MB_ICONINFORMATION);
}

static void CreateListView(HWND hwndParent) {
    g_hListView = CreateWindowExW(0, WC_LISTVIEWW, L"",
        WS_CHILD | WS_VISIBLE | WS_BORDER | LVS_REPORT | LVS_SHOWSELALWAYS,
        0, 0, 0, 0, hwndParent, (HMENU)ID_LISTVIEW, g_hInst, nullptr);

    ListView_SetExtendedListViewStyle(g_hListView,
        LVS_EX_FULLROWSELECT | LVS_EX_GRIDLINES | LVS_EX_DOUBLEBUFFER);

    LVCOLUMNW lvc = {};
    lvc.mask = LVCF_FMT | LVCF_WIDTH | LVCF_TEXT;
    lvc.fmt = LVCFMT_LEFT;

    lvc.cx = 150;
    lvc.pszText = const_cast<LPWSTR>(L"Name");
    ListView_InsertColumn(g_hListView, COL_NAME, &lvc);

    lvc.cx = 320;
    lvc.pszText = const_cast<LPWSTR>(L"Target Path");
    ListView_InsertColumn(g_hListView, COL_TARGET, &lvc);

    lvc.cx = 180;
    lvc.pszText = const_cast<LPWSTR>(L"Arguments");
    ListView_InsertColumn(g_hListView, COL_ARGS, &lvc);

    lvc.cx = 200;
    lvc.pszText = const_cast<LPWSTR>(L"Working Directory");
    ListView_InsertColumn(g_hListView, COL_WORKDIR, &lvc);

    lvc.cx = 180;
    lvc.pszText = const_cast<LPWSTR>(L"Icon");
    ListView_InsertColumn(g_hListView, COL_ICON, &lvc);

    lvc.cx = 70;
    lvc.fmt = LVCFMT_CENTER;
    lvc.pszText = const_cast<LPWSTR>(L"Status");
    ListView_InsertColumn(g_hListView, COL_STATUS, &lvc);
}

static void CreateToolBar(HWND hwndParent) {
    TBBUTTON tbButtons[11];
    memset(tbButtons, 0, sizeof(tbButtons));

    tbButtons[0].iBitmap = STD_FILENEW;
    tbButtons[0].idCommand = IDM_SCAN;
    tbButtons[0].fsState = TBSTATE_ENABLED;
    tbButtons[0].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[0].iString = (INT_PTR)L"Scan";

    tbButtons[1].fsStyle = BTNS_SEP;

    tbButtons[2].iBitmap = STD_REPLACE;
    tbButtons[2].idCommand = IDM_FIX;
    tbButtons[2].fsState = TBSTATE_ENABLED;
    tbButtons[2].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[2].iString = (INT_PTR)L"Fix";

    tbButtons[3].iBitmap = STD_REPLACE;
    tbButtons[3].idCommand = IDM_FIX_AUTO;
    tbButtons[3].fsState = TBSTATE_ENABLED;
    tbButtons[3].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[3].iString = (INT_PTR)L"Auto Fix";

    tbButtons[4].fsStyle = BTNS_SEP;

    tbButtons[5].iBitmap = STD_CUT;
    tbButtons[5].idCommand = IDM_BATCH_EDIT;
    tbButtons[5].fsState = TBSTATE_ENABLED;
    tbButtons[5].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[5].iString = (INT_PTR)L"Batch Edit";

    tbButtons[6].fsStyle = BTNS_SEP;

    tbButtons[7].iBitmap = STD_COPY;
    tbButtons[7].idCommand = IDM_EXPORT_CSV;
    tbButtons[7].fsState = TBSTATE_ENABLED;
    tbButtons[7].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[7].iString = (INT_PTR)L"Export CSV";

    tbButtons[8].iBitmap = STD_FIND;
    tbButtons[8].idCommand = IDM_REFRESH;
    tbButtons[8].fsState = TBSTATE_ENABLED;
    tbButtons[8].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[8].iString = (INT_PTR)L"Refresh";

    tbButtons[9].fsStyle = BTNS_SEP;

    tbButtons[10].iBitmap = STD_DELETE;
    tbButtons[10].idCommand = IDM_DELETE_LNK;
    tbButtons[10].fsState = TBSTATE_ENABLED;
    tbButtons[10].fsStyle = BTNS_AUTOSIZE | BTNS_SHOWTEXT;
    tbButtons[10].iString = (INT_PTR)L"Delete";

    g_hToolBar = CreateToolbarEx(hwndParent,
        WS_CHILD | WS_VISIBLE | WS_BORDER | TBSTYLE_FLAT | TBSTYLE_TOOLTIPS | TBSTYLE_LIST,
        ID_TOOLBAR, 11, HINST_COMMCTRL, IDB_STD_SMALL_COLOR,
        tbButtons, 11,
        0, 0, 0, 0, sizeof(TBBUTTON));
}

static void CreateStatusBar(HWND hwndParent) {
    g_hStatusBar = CreateWindowExW(0, STATUSCLASSNAMEW, L"Ready",
        WS_CHILD | WS_VISIBLE | SBARS_SIZEGRIP,
        0, 0, 0, 0, hwndParent, (HMENU)ID_STATUSBAR, g_hInst, nullptr);
}

static HMENU CreateMainMenu() {
    HMENU hMenu = CreateMenu();
    HMENU hFileMenu = CreatePopupMenu();
    AppendMenuW(hFileMenu, MF_STRING, IDM_SCAN, L"Scan Directory...\tCtrl+O");
    AppendMenuW(hFileMenu, MF_STRING, IDM_EXPORT_CSV, L"Export CSV...\tCtrl+S");
    AppendMenuW(hFileMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hFileMenu, MF_STRING, IDM_EXIT, L"Exit");
    AppendMenuW(hMenu, MF_POPUP, (UINT_PTR)hFileMenu, L"File");

    HMENU hEditMenu = CreatePopupMenu();
    AppendMenuW(hEditMenu, MF_STRING, IDM_FIX, L"Fix Selected...\tF6");
    AppendMenuW(hEditMenu, MF_STRING, IDM_FIX_AUTO, L"Auto Fix Invalid\tF7");
    AppendMenuW(hEditMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hEditMenu, MF_STRING, IDM_BATCH_EDIT, L"Batch Edit...\tCtrl+E");
    AppendMenuW(hEditMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hEditMenu, MF_STRING, IDM_SELECT_ALL, L"Select All\tCtrl+A");
    AppendMenuW(hEditMenu, MF_STRING, IDM_DELETE_LNK, L"Delete Selected\tDel");
    AppendMenuW(hMenu, MF_POPUP, (UINT_PTR)hEditMenu, L"Edit");

    HMENU hViewMenu = CreatePopupMenu();
    AppendMenuW(hViewMenu, MF_STRING, IDM_REFRESH, L"Refresh\tF5");
    AppendMenuW(hViewMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hViewMenu, MF_STRING, IDM_INFO, L"Show Info\tEnter");
    AppendMenuW(hMenu, MF_POPUP, (UINT_PTR)hViewMenu, L"View");

    return hMenu;
}

static void ShowContextMenu(HWND hwnd, int x, int y) {
    LVHITTESTINFO ht = {};
    ht.pt = { x, y };
    ScreenToClient(g_hListView, &ht.pt);
    int item = ListView_HitTest(g_hListView, &ht);

    HMENU hMenu = CreatePopupMenu();
    AppendMenuW(hMenu, MF_STRING, IDM_FIX, L"Fix Target Path...");
    AppendMenuW(hMenu, MF_STRING, IDM_FIX_AUTO, L"Auto Fix");
    AppendMenuW(hMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hMenu, MF_STRING, IDM_BATCH_EDIT, L"Batch Edit...");
    AppendMenuW(hMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(hMenu, MF_STRING, IDM_INFO, L"Show Info");
    AppendMenuW(hMenu, MF_STRING, IDM_DELETE_LNK, L"Delete Shortcut File");

    if (item >= 0) {
        ListView_SetItemState(g_hListView, item, LVIS_SELECTED, LVIS_SELECTED);
    }

    TrackPopupMenu(hMenu, TPM_RIGHTBUTTON, x, y, 0, hwnd, nullptr);
    DestroyMenu(hMenu);
}

static LRESULT CALLBACK WndProc(HWND hwnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    switch (uMsg) {
    case WM_CREATE: {
        CreateToolBar(hwnd);
        CreateListView(hwnd);
        CreateStatusBar(hwnd);
        return 0;
    }
    case WM_SIZE: {
        RECT rc;
        GetClientRect(hwnd, &rc);

        SendMessageW(g_hToolBar, TB_AUTOSIZE, 0, 0);
        SendMessageW(g_hStatusBar, WM_SIZE, 0, 0);

        RECT tbRect, sbRect;
        GetWindowRect(g_hToolBar, &tbRect);
        GetWindowRect(g_hStatusBar, &sbRect);

        int top = tbRect.bottom - tbRect.top;
        int bottom = sbRect.bottom - sbRect.top;

        MoveWindow(g_hListView, 0, top, rc.right, rc.bottom - top - bottom, TRUE);
        return 0;
    }
    case WM_NOTIFY: {
        NMHDR* pnmh = (NMHDR*)lParam;

        if (pnmh->idFrom == ID_LISTVIEW) {
            switch (pnmh->code) {
            case NM_DBLCLK: {
                NMITEMACTIVATE* pnmia = (NMITEMACTIVATE*)lParam;
                if (pnmia->iItem >= 0) DoShowInfo(pnmia->iItem);
                return 0;
            }
            case NM_RCLICK: {
                NMITEMACTIVATE* pnmia = (NMITEMACTIVATE*)lParam;
                if (pnmia->iItem >= 0) {
                    POINT pt;
                    GetCursorPos(&pt);
                    ShowContextMenu(hwnd, pt.x, pt.y);
                }
                return 0;
            }
            case NM_CUSTOMDRAW: {
                NMLVCUSTOMDRAW* pLVCD = (NMLVCUSTOMDRAW*)lParam;
                switch (pLVCD->nmcd.dwDrawStage) {
                case CDDS_PREPAINT:
                    return CDRF_NOTIFYITEMDRAW;
                case CDDS_ITEMPREPAINT:
                    return CDRF_NOTIFYSUBITEMDRAW;
                case CDDS_SUBITEM | CDDS_ITEMPREPAINT: {
                    int row = (int)pLVCD->nmcd.dwItemSpec;
                    if (row >= 0 && row < (int)g_shortcuts.size()) {
                        if (!g_shortcuts[row].targetExists) {
                            pLVCD->clrText = RGB(220, 20, 20);
                            pLVCD->clrTextBk = RGB(255, 235, 235);
                        } else {
                            pLVCD->clrText = GetSysColor(COLOR_WINDOWTEXT);
                            pLVCD->clrTextBk = GetSysColor(COLOR_WINDOW);
                        }
                    }
                    return CDRF_NEWFONT;
                }
                }
                return CDRF_DODEFAULT;
            }
            }
        }
        return 0;
    }
    case WM_COMMAND:
        switch (LOWORD(wParam)) {
        case IDM_SCAN:       DoScan(); break;
        case IDM_FIX:        DoFixSelected(); break;
        case IDM_FIX_AUTO:   DoAutoFix(); break;
        case IDM_BATCH_EDIT: DoBatchEdit(); break;
        case IDM_EXPORT_CSV: DoExportCSV(); break;
        case IDM_REFRESH:    DoRefresh(); break;
        case IDM_INFO: {
            int sel = ListView_GetNextItem(g_hListView, -1, LVNI_FOCUSED);
            if (sel >= 0) DoShowInfo(sel);
            break;
        }
        case IDM_SELECT_ALL: DoSelectAll(); break;
        case IDM_DELETE_LNK: DoDeleteSelected(); break;
        case IDM_EXIT:       PostMessageW(hwnd, WM_CLOSE, 0, 0); break;
        }
        return 0;
    case WM_CONTEXTMENU: {
        if ((HWND)wParam == g_hListView) {
            ShowContextMenu(hwnd, GET_X_LPARAM(lParam), GET_Y_LPARAM(lParam));
        }
        return 0;
    }
    case WM_KEYDOWN:
        return 0;
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, uMsg, wParam, lParam);
}

int WINAPI wWinMain(HINSTANCE hInstance, HINSTANCE, LPWSTR, int nCmdShow) {
    g_hInst = hInstance;

    HRESULT hr = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(hr)) return 1;

    INITCOMMONCONTROLSEX icc = { sizeof(icc), ICC_BAR_CLASSES | ICC_LISTVIEW_CLASSES };
    InitCommonControlsEx(&icc);

    WNDCLASSEXW wc = {};
    wc.cbSize = sizeof(wc);
    wc.style = CS_HREDRAW | CS_VREDRAW;
    wc.lpfnWndProc = WndProc;
    wc.hInstance = hInstance;
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wc.lpszClassName = L"ShortcutManagerWnd";
    wc.hIcon = LoadIcon(nullptr, IDI_APPLICATION);
    RegisterClassExW(&wc);

    g_hMainWnd = CreateWindowExW(0, L"ShortcutManagerWnd",
        L"Shortcut Manager",
        WS_OVERLAPPEDWINDOW,
        CW_USEDEFAULT, CW_USEDEFAULT, 1100, 600,
        nullptr, CreateMainMenu(), hInstance, nullptr);

    ShowWindow(g_hMainWnd, nCmdShow);
    UpdateWindow(g_hMainWnd);

    MSG msg;
    while (GetMessageW(&msg, nullptr, 0, 0)) {
        if (!IsDialogMessageW(g_hMainWnd, &msg)) {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }

    CoUninitialize();
    return (int)msg.wParam;
}
