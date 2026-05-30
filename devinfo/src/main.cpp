#include <windows.h>
#include "MainWindow.h"

int WINAPI WinMain(
    _In_ HINSTANCE hInstance,
    _In_opt_ HINSTANCE hPrevInstance,
    _In_ LPSTR lpCmdLine,
    _In_ int nShowCmd
) {
    UNREFERENCED_PARAMETER(hPrevInstance);
    UNREFERENCED_PARAMETER(lpCmdLine);
    UNREFERENCED_PARAMETER(nShowCmd);

    MainWindow win;
    if (!win.Create(hInstance)) {
        MessageBoxW(nullptr, L"创建主窗口失败", L"错误", MB_OK | MB_ICONERROR);
        return 1;
    }

    return win.Run();
}
