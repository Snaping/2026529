#include <windows.h>
#include "MainWindow.h"

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd) {
    MainWindow mainWindow;

    if (!mainWindow.Create(hInstance)) {
        MessageBoxW(nullptr, L"Failed to create main window", L"Error", MB_ICONERROR | MB_OK);
        return 1;
    }

    return mainWindow.Run();
}
