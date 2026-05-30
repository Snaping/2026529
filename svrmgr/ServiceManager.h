#pragma once
#include <windows.h>
#include <winsvc.h>
#include <vector>
#include <string>
#include <map>

#pragma comment(lib, "advapi32.lib")
#pragma comment(lib, "user32.lib")
#pragma comment(lib, "gdi32.lib")
#pragma comment(lib, "comctl32.lib")

struct ServiceInfo
{
    std::wstring strName;
    std::wstring strDisplayName;
    std::wstring strDescription;
    DWORD dwStatus;
    DWORD dwStartType;
    DWORD dwServiceType;
    std::vector<std::wstring> vecDependencies;
    bool bCanStop;
    bool bCanPause;
};

class CServiceManager
{
public:
    CServiceManager();
    ~CServiceManager();

    bool Initialize();
    void Uninitialize();

    bool EnumServices(std::vector<ServiceInfo>& services);
    bool GetServiceDescription(const std::wstring& strName, std::wstring& strDesc);
    bool GetServiceDependencies(const std::wstring& strName, std::vector<std::wstring>& deps);

    bool StartService(const std::wstring& strName);
    bool StopService(const std::wstring& strName);
    bool PauseService(const std::wstring& strName);
    bool ContinueService(const std::wstring& strName);
    bool RestartService(const std::wstring& strName);

    bool SetStartType(const std::wstring& strName, DWORD dwStartType);
    DWORD GetStartType(const std::wstring& strName);

    bool CreateService(const std::wstring& strName, const std::wstring& strDisplayName,
        const std::wstring& strPath, DWORD dwStartType, const std::wstring& strAccount = L"");
    bool DeleteService(const std::wstring& strName);

    static std::wstring GetStatusString(DWORD dwStatus);
    static std::wstring GetStartTypeString(DWORD dwStartType);
    static COLORREF GetStatusColor(DWORD dwStatus);

private:
    SC_HANDLE m_hSCManager;
    bool WaitForServiceStatus(SC_HANDLE hService, DWORD dwDesiredStatus);
};

extern CServiceManager g_ServiceMgr;
