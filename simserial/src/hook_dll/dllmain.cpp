#include <windows.h>
#include <QCoreApplication>
#include <QDebug>
#include "SerialHook.h"
#include "HookConfig.h"
#include "IPCManager.h"

BOOL APIENTRY DllMain(HMODULE hModule, DWORD ul_reason_for_call, LPVOID lpReserved)
{
    switch (ul_reason_for_call) {
    case DLL_PROCESS_ATTACH: {
        DisableThreadLibraryCalls(hModule);

        int argc = 0;
        char* argv[] = {nullptr};
        QCoreApplication* app = new QCoreApplication(argc, argv);
        Q_UNUSED(app);

        HookConfig::instance()->load();

        IPCManager::instance()->connectToHost();

        SerialHook::instance()->installHooks();

        break;
    }
    case DLL_THREAD_ATTACH:
        break;
    case DLL_THREAD_DETACH:
        break;
    case DLL_PROCESS_DETACH: {
        SerialHook::instance()->uninstallHooks();
        IPCManager::instance()->disconnectFromHost();
        break;
    }
    }
    return TRUE;
}

extern "C" __declspec(dllexport) void SetPortRedirect(const wchar_t* targetPort, const wchar_t* redirectPort)
{
    QString target = QString::fromWCharArray(targetPort);
    QString redirect = QString::fromWCharArray(redirectPort);
    HookConfig::instance()->setPortRedirect(target, redirect);
}

extern "C" __declspec(dllexport) void SetHookMode(int mode)
{
    HookConfig::instance()->setHookMode((HookMode)mode);
}

extern "C" __declspec(dllexport) void EnableLogging(bool enable)
{
    HookConfig::instance()->setLoggingEnabled(enable);
}
