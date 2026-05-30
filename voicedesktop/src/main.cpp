#include <windows.h>
#include <shellapi.h>
#include <dwmapi.h>
#include <stdio.h>
#include "AudioCapture.h"
#include "Renderer.h"

#pragma comment(lib, "dwmapi.lib")
#pragma comment(lib, "user32.lib")
#pragma comment(lib, "shell32.lib")

#define TIMER_RENDER 1
#define FPS_TARGET 30
#define FFT_SIZE 2048
#define WM_TRAYICON (WM_USER + 1)
#define ID_TRAY_EXIT 1001
#define ID_TRAY_BAR 1002
#define ID_TRAY_CIRCULAR 1003
#define ID_TRAY_FLAME 1004
#define ID_TRAY_DEBUG 1005

struct AppState {
    AudioCapture audio;
    Renderer renderer;
    VizMode mode = VizMode::BarSpectrum;
    HWND hwnd = nullptr;
    HMENU trayMenu = nullptr;
    float samples[FFT_SIZE] = {};
    DWORD lastTick = 0;
    NOTIFYICONDATAW nid = {};
    bool debugMode = false;
};

static AppState* g_app = nullptr;
static const wchar_t CLASS_NAME[] = L"VoiceDesktopWndClass";

static BOOL CALLBACK findWorkerWProc(HWND hwnd, LPARAM lParam) {
    HWND shelldll = FindWindowExW(hwnd, NULL, L"SHELLDLL_DefView", NULL);
    if (shelldll) {
        HWND workerw = GetParent(shelldll);
        if (workerw) {
            *(HWND*)lParam = workerw;
            return FALSE;
        }
    }
    return TRUE;
}

static HWND findDesktopWorkerW() {
    HWND progman = FindWindowW(L"Progman", NULL);
    if (!progman) return nullptr;

    SendMessageTimeoutW(progman, 0x052C, 0, 0, SMTO_NORMAL, 1000, nullptr);
    Sleep(100);

    HWND result = nullptr;
    EnumWindows(findWorkerWProc, (LPARAM)&result);

    if (result) return result;

    HWND shelldll = FindWindowExW(NULL, NULL, L"SHELLDLL_DefView", NULL);
    if (shelldll) {
        HWND workerw = GetParent(shelldll);
        if (workerw) return workerw;
    }

    HWND search = nullptr;
    while ((search = FindWindowExW(NULL, search, L"WorkerW", NULL)) != nullptr) {
        HWND test = FindWindowExW(search, NULL, L"SHELLDLL_DefView", NULL);
        if (test) {
            return search;
        }
    }

    return progman;
}

static void addTrayIcon(HWND hwnd, AppState* app) {
    app->nid.cbSize = sizeof(NOTIFYICONDATAW);
    app->nid.hWnd = hwnd;
    app->nid.uID = 1;
    app->nid.uFlags = NIF_ICON | NIF_MESSAGE | NIF_TIP;
    app->nid.uCallbackMessage = WM_TRAYICON;
    app->nid.hIcon = LoadIcon(nullptr, IDI_APPLICATION);
    wcscpy_s(app->nid.szTip, L"VoiceDesktop - Audio Visualizer");
    Shell_NotifyIconW(NIM_ADD, &app->nid);

    app->trayMenu = CreatePopupMenu();
    AppendMenuW(app->trayMenu, MF_STRING | ((app->mode == VizMode::BarSpectrum) ? MF_CHECKED : 0), ID_TRAY_BAR, L"Bar Spectrum (Ctrl+Alt+1)");
    AppendMenuW(app->trayMenu, MF_STRING | ((app->mode == VizMode::CircularSpectrum) ? MF_CHECKED : 0), ID_TRAY_CIRCULAR, L"Circular Spectrum (Ctrl+Alt+2)");
    AppendMenuW(app->trayMenu, MF_STRING | ((app->mode == VizMode::FlameEffect) ? MF_CHECKED : 0), ID_TRAY_FLAME, L"Flame Effect (Ctrl+Alt+3)");
    AppendMenuW(app->trayMenu, MF_SEPARATOR, 0, nullptr);
    if (app->debugMode) {
        AppendMenuW(app->trayMenu, MF_STRING | MF_CHECKED, ID_TRAY_DEBUG, L"Debug Window Mode");
    } else {
        AppendMenuW(app->trayMenu, MF_STRING, ID_TRAY_DEBUG, L"Debug Window Mode");
    }
    AppendMenuW(app->trayMenu, MF_SEPARATOR, 0, nullptr);
    AppendMenuW(app->trayMenu, MF_STRING, ID_TRAY_EXIT, L"Exit (Ctrl+Alt+Q)");
}

static void removeTrayIcon(AppState* app) {
    Shell_NotifyIconW(NIM_DELETE, &app->nid);
    if (app->trayMenu) { DestroyMenu(app->trayMenu); app->trayMenu = nullptr; }
}

static void updateTrayMenuChecks(AppState* app) {
    if (!app->trayMenu) return;
    CheckMenuItem(app->trayMenu, ID_TRAY_BAR, (app->mode == VizMode::BarSpectrum) ? MF_CHECKED : MF_UNCHECKED);
    CheckMenuItem(app->trayMenu, ID_TRAY_CIRCULAR, (app->mode == VizMode::CircularSpectrum) ? MF_CHECKED : MF_UNCHECKED);
    CheckMenuItem(app->trayMenu, ID_TRAY_FLAME, (app->mode == VizMode::FlameEffect) ? MF_CHECKED : MF_UNCHECKED);
    CheckMenuItem(app->trayMenu, ID_TRAY_DEBUG, app->debugMode ? MF_CHECKED : MF_UNCHECKED);
}

static void doRender(AppState* app) {
    DWORD now = GetTickCount();
    float dt = static_cast<float>(now - app->lastTick) / 1000.0f;
    if (dt > 0.1f) dt = 1.0f / FPS_TARGET;
    app->lastTick = now;

    int count = app->audio.getLatestSamples(app->samples, FFT_SIZE);
    if (count < FFT_SIZE) {
        memset(app->samples + count, 0, (FFT_SIZE - count) * sizeof(float));
    }

    app->renderer.render(app->samples, FFT_SIZE, app->mode, dt);
}

LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    AppState* app = (AppState*)GetWindowLongPtrW(hwnd, GWLP_USERDATA);
    if (!app && msg != WM_CREATE) {
        return DefWindowProcW(hwnd, msg, wp, lp);
    }

    switch (msg) {
    case WM_CREATE: {
        CREATESTRUCTW* cs = (CREATESTRUCTW*)lp;
        app = (AppState*)cs->lpCreateParams;
        app->hwnd = hwnd;
        SetWindowLongPtrW(hwnd, GWLP_USERDATA, (LONG_PTR)app);
    }
    return 0;

    case WM_TIMER:
        if (wp == TIMER_RENDER && app) {
            doRender(app);
        }
        return 0;

    case WM_PAINT: {
        PAINTSTRUCT ps;
        BeginPaint(hwnd, &ps);
        if (app) doRender(app);
        EndPaint(hwnd, &ps);
    }
    return 0;

    case WM_DISPLAYCHANGE: {
        if (app) {
            int w = GetSystemMetrics(SM_CXSCREEN);
            int h = GetSystemMetrics(SM_CYSCREEN);
            MoveWindow(hwnd, 0, 0, w, h, TRUE);
            app->renderer.resize(w, h);
        }
    }
    return 0;

    case WM_HOTKEY:
        if (app) {
            switch (LOWORD(wp)) {
            case 1: app->mode = VizMode::BarSpectrum; updateTrayMenuChecks(app); return 0;
            case 2: app->mode = VizMode::CircularSpectrum; updateTrayMenuChecks(app); return 0;
            case 3: app->mode = VizMode::FlameEffect; updateTrayMenuChecks(app); return 0;
            case 4: PostMessageW(hwnd, WM_CLOSE, 0, 0); return 0;
            }
        }
        break;

    case WM_TRAYICON:
        if (app && LOWORD(lp) == WM_RBUTTONUP) {
            POINT pt;
            GetCursorPos(&pt);
            SetForegroundWindow(hwnd);
            TrackPopupMenu(app->trayMenu, TPM_BOTTOMALIGN | TPM_LEFTALIGN,
                pt.x, pt.y, 0, hwnd, nullptr);
        }
        return 0;

    case WM_COMMAND:
        if (app) {
            switch (LOWORD(wp)) {
            case ID_TRAY_BAR:
                app->mode = VizMode::BarSpectrum;
                updateTrayMenuChecks(app);
                return 0;
            case ID_TRAY_CIRCULAR:
                app->mode = VizMode::CircularSpectrum;
                updateTrayMenuChecks(app);
                return 0;
            case ID_TRAY_FLAME:
                app->mode = VizMode::FlameEffect;
                updateTrayMenuChecks(app);
                return 0;
            case ID_TRAY_DEBUG:
                app->debugMode = !app->debugMode;
                updateTrayMenuChecks(app);
                return 0;
            case ID_TRAY_EXIT:
                PostMessageW(hwnd, WM_CLOSE, 0, 0);
                return 0;
            }
        }
        break;

    case WM_CLOSE:
        DestroyWindow(hwnd);
        return 0;

    case WM_DESTROY:
        if (app) {
            KillTimer(hwnd, TIMER_RENDER);
            removeTrayIcon(app);
        }
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

int WINAPI WinMain(HINSTANCE hInst, HINSTANCE, LPSTR cmdLine, int) {
    SetProcessDPIAware();

    HRESULT hr = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(hr) && hr != RPC_E_CHANGED_MODE) {
        MessageBoxW(nullptr, L"Failed to initialize COM", L"VoiceDesktop Error", MB_OK | MB_ICONERROR);
        return 1;
    }

    AppState appState;
    g_app = &appState;

    appState.debugMode = (GetCommandLineW() && wcsstr(GetCommandLineW(), L"--debug"));

    HWND workerW = nullptr;
    if (!appState.debugMode) {
        workerW = findDesktopWorkerW();
        if (!workerW) {
            wchar_t msg[256];
            swprintf_s(msg, L"Failed to find desktop WorkerW window.\n"
                L"You can try running with --debug flag for windowed mode.");
            MessageBoxW(nullptr, msg, L"VoiceDesktop Error", MB_OK | MB_ICONERROR);
        }
    }

    WNDCLASSW wc = {};
    wc.lpfnWndProc = WndProc;
    wc.hInstance = hInst;
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hbrBackground = (HBRUSH)GetStockObject(BLACK_BRUSH);
    wc.lpszClassName = CLASS_NAME;
    if (!RegisterClassW(&wc)) {
        MessageBoxW(nullptr, L"Failed to register window class", L"VoiceDesktop Error", MB_OK | MB_ICONERROR);
        CoUninitialize();
        return 1;
    }

    int w = GetSystemMetrics(SM_CXSCREEN);
    int h = GetSystemMetrics(SM_CYSCREEN);

    DWORD exStyle = 0;
    DWORD style = WS_CHILD | WS_VISIBLE | WS_CLIPCHILDREN | WS_CLIPSIBLINGS;
    HWND parent = workerW;

    if (appState.debugMode || !workerW) {
        exStyle = WS_EX_TOPMOST;
        style = WS_OVERLAPPEDWINDOW | WS_VISIBLE;
        parent = nullptr;
        w = 800;
        h = 600;
    }

    HWND hwnd = CreateWindowExW(
        exStyle,
        CLASS_NAME,
        L"VoiceDesktop",
        style,
        appState.debugMode ? 100 : 0,
        appState.debugMode ? 100 : 0,
        w, h,
        parent,
        nullptr,
        hInst,
        &appState
    );

    if (!hwnd) {
        wchar_t msg[256];
        swprintf_s(msg, L"Failed to create window. Error code: %d\n"
            L"Try running with --debug flag for windowed mode.",
            GetLastError());
        MessageBoxW(nullptr, msg, L"VoiceDesktop Error", MB_OK | MB_ICONERROR);
        CoUninitialize();
        return 1;
    }

    if (!appState.renderer.init(hwnd, w, h)) {
        MessageBoxW(nullptr, L"Failed to initialize Direct2D renderer", L"VoiceDesktop Error", MB_OK | MB_ICONERROR);
        DestroyWindow(hwnd);
        CoUninitialize();
        return 1;
    }

    RegisterHotKey(hwnd, 1, MOD_ALT | MOD_CONTROL, '1');
    RegisterHotKey(hwnd, 2, MOD_ALT | MOD_CONTROL, '2');
    RegisterHotKey(hwnd, 3, MOD_ALT | MOD_CONTROL, '3');
    RegisterHotKey(hwnd, 4, MOD_ALT | MOD_CONTROL, 'Q');

    addTrayIcon(hwnd, &appState);

    SetTimer(hwnd, TIMER_RENDER, 1000 / FPS_TARGET, nullptr);
    appState.lastTick = GetTickCount();

    if (!appState.audio.start()) {
        wchar_t msg[512];
        swprintf_s(msg, L"Audio capture not started.\n"
            L"This is normal if no audio is playing.\n"
            L"Play some music and the visualizer will work.\n\n"
            L"Windowed mode: %s", appState.debugMode ? L"ON" : L"OFF");
        MessageBoxW(nullptr, msg, L"VoiceDesktop Info", MB_OK | MB_ICONINFORMATION);
    }

    MSG msg;
    while (GetMessageW(&msg, nullptr, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }

    UnregisterHotKey(hwnd, 1);
    UnregisterHotKey(hwnd, 2);
    UnregisterHotKey(hwnd, 3);
    UnregisterHotKey(hwnd, 4);

    appState.audio.stop();
    appState.renderer.cleanup();
    CoUninitialize();

    return static_cast<int>(msg.wParam);
}
