#include "ServiceManager.h"
#pragma comment(lib, "version.lib")

CServiceManager g_ServiceMgr;

CServiceManager::CServiceManager() : m_hSCManager(NULL)
{
}

CServiceManager::~CServiceManager()
{
    Uninitialize();
}

bool CServiceManager::Initialize()
{
    // 先尝试完全访问，如果失败则尝试枚举权限
    m_hSCManager = OpenSCManager(NULL, NULL, SC_MANAGER_ALL_ACCESS);
    if (!m_hSCManager)
    {
        m_hSCManager = OpenSCManager(NULL, NULL, 
            SC_MANAGER_ENUMERATE_SERVICE | SC_MANAGER_CONNECT | 
            GENERIC_READ | STANDARD_RIGHTS_READ);
    }
    return m_hSCManager != NULL;
}

void CServiceManager::Uninitialize()
{
    if (m_hSCManager)
    {
        CloseServiceHandle(m_hSCManager);
        m_hSCManager = NULL;
    }
}

bool CServiceManager::EnumServices(std::vector<ServiceInfo>& services)
{
    if (!m_hSCManager) return false;

    services.clear();

    DWORD dwBytesNeeded = 0, dwServicesReturned = 0, dwResumeHandle = 0;
    LPENUM_SERVICE_STATUSW pServices = NULL;

    BOOL bResult = EnumServicesStatusW(m_hSCManager, SERVICE_WIN32, SERVICE_STATE_ALL,
        pServices, 0, &dwBytesNeeded, &dwServicesReturned, &dwResumeHandle);
    
    DWORD err = GetLastError();

    if (!bResult && err == ERROR_MORE_DATA)
    {
        pServices = (LPENUM_SERVICE_STATUSW)new BYTE[dwBytesNeeded];
        
        bResult = EnumServicesStatusW(m_hSCManager, SERVICE_WIN32, SERVICE_STATE_ALL,
            pServices, dwBytesNeeded, &dwBytesNeeded,
            &dwServicesReturned, &dwResumeHandle);

        if (bResult)
        {
            for (DWORD i = 0; i < dwServicesReturned; i++)
            {
                ServiceInfo info;
                info.strName = pServices[i].lpServiceName;
                info.strDisplayName = pServices[i].lpDisplayName;
                info.dwStatus = pServices[i].ServiceStatus.dwCurrentState;
                info.dwServiceType = pServices[i].ServiceStatus.dwServiceType;
                info.bCanStop = (pServices[i].ServiceStatus.dwControlsAccepted & SERVICE_ACCEPT_STOP) != 0;
                info.bCanPause = (pServices[i].ServiceStatus.dwControlsAccepted & SERVICE_ACCEPT_PAUSE_CONTINUE) != 0;

                info.dwStartType = GetStartType(info.strName);
                GetServiceDescription(info.strName, info.strDescription);
                GetServiceDependencies(info.strName, info.vecDependencies);

                services.push_back(info);
            }
        }
        delete[] pServices;
    }

    return true;
}

bool CServiceManager::GetServiceDescription(const std::wstring& strName, std::wstring& strDesc)
{
    strDesc.clear();
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_QUERY_CONFIG);
    if (!hService) return false;

    DWORD dwBytesNeeded = 0;
    QueryServiceConfig2(hService, SERVICE_CONFIG_DESCRIPTION, NULL, 0, &dwBytesNeeded);
    if (dwBytesNeeded > 0)
    {
        LPSERVICE_DESCRIPTION pDesc = (LPSERVICE_DESCRIPTION)new BYTE[dwBytesNeeded];
        if (QueryServiceConfig2(hService, SERVICE_CONFIG_DESCRIPTION, (LPBYTE)pDesc, dwBytesNeeded, &dwBytesNeeded))
        {
            if (pDesc->lpDescription)
                strDesc = pDesc->lpDescription;
        }
        delete[] pDesc;
    }
    CloseServiceHandle(hService);
    return true;
}

bool CServiceManager::GetServiceDependencies(const std::wstring& strName, std::vector<std::wstring>& deps)
{
    deps.clear();
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_QUERY_CONFIG);
    if (!hService) return false;

    DWORD dwBytesNeeded = 0;
    QueryServiceConfig(hService, NULL, 0, &dwBytesNeeded);
    if (dwBytesNeeded > 0)
    {
        LPQUERY_SERVICE_CONFIG pConfig = (LPQUERY_SERVICE_CONFIG)new BYTE[dwBytesNeeded];
        if (QueryServiceConfig(hService, pConfig, dwBytesNeeded, &dwBytesNeeded))
        {
            if (pConfig->lpDependencies)
            {
                LPWSTR pDep = pConfig->lpDependencies;
                while (*pDep)
                {
                    deps.push_back(pDep);
                    pDep += wcslen(pDep) + 1;
                }
            }
        }
        delete[] pConfig;
    }
    CloseServiceHandle(hService);
    return true;
}

bool CServiceManager::WaitForServiceStatus(SC_HANDLE hService, DWORD dwDesiredStatus)
{
    SERVICE_STATUS_PROCESS status;
    DWORD dwBytesNeeded;
    for (int i = 0; i < 100; i++)
    {
        if (QueryServiceStatusEx(hService, SC_STATUS_PROCESS_INFO, (LPBYTE)&status,
            sizeof(status), &dwBytesNeeded))
        {
            if (status.dwCurrentState == dwDesiredStatus)
                return true;
        }
        Sleep(50);
    }
    return false;
}

bool CServiceManager::StartService(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_START | SERVICE_QUERY_STATUS);
    if (!hService) return false;
    BOOL bResult = ::StartService(hService, 0, NULL);
    if (bResult) WaitForServiceStatus(hService, SERVICE_RUNNING);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

bool CServiceManager::StopService(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_STOP | SERVICE_QUERY_STATUS);
    if (!hService) return false;
    SERVICE_STATUS status;
    BOOL bResult = ControlService(hService, SERVICE_CONTROL_STOP, &status);
    if (bResult) WaitForServiceStatus(hService, SERVICE_STOPPED);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

bool CServiceManager::PauseService(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_PAUSE_CONTINUE | SERVICE_QUERY_STATUS);
    if (!hService) return false;
    SERVICE_STATUS status;
    BOOL bResult = ControlService(hService, SERVICE_CONTROL_PAUSE, &status);
    if (bResult) WaitForServiceStatus(hService, SERVICE_PAUSED);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

bool CServiceManager::ContinueService(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_PAUSE_CONTINUE | SERVICE_QUERY_STATUS);
    if (!hService) return false;
    SERVICE_STATUS status;
    BOOL bResult = ControlService(hService, SERVICE_CONTROL_CONTINUE, &status);
    if (bResult) WaitForServiceStatus(hService, SERVICE_RUNNING);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

bool CServiceManager::RestartService(const std::wstring& strName)
{
    if (!StopService(strName)) return false;
    Sleep(500);
    return StartService(strName);
}

DWORD CServiceManager::GetStartType(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_QUERY_CONFIG);
    if (!hService) return SERVICE_DEMAND_START;

    DWORD dwStartType = SERVICE_DEMAND_START;
    DWORD dwBytesNeeded = 0;
    QueryServiceConfig(hService, NULL, 0, &dwBytesNeeded);
    if (dwBytesNeeded > 0)
    {
        LPQUERY_SERVICE_CONFIG pConfig = (LPQUERY_SERVICE_CONFIG)new BYTE[dwBytesNeeded];
        if (QueryServiceConfig(hService, pConfig, dwBytesNeeded, &dwBytesNeeded))
        {
            dwStartType = pConfig->dwStartType;
        }
        delete[] pConfig;
    }
    CloseServiceHandle(hService);
    return dwStartType;
}

bool CServiceManager::SetStartType(const std::wstring& strName, DWORD dwStartType)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), SERVICE_CHANGE_CONFIG);
    if (!hService) return false;
    BOOL bResult = ChangeServiceConfig(hService, SERVICE_NO_CHANGE, dwStartType,
        SERVICE_NO_CHANGE, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

bool CServiceManager::CreateService(const std::wstring& strName, const std::wstring& strDisplayName,
    const std::wstring& strPath, DWORD dwStartType, const std::wstring& strAccount)
{
    SC_HANDLE hService = ::CreateService(m_hSCManager, strName.c_str(), strDisplayName.c_str(),
        SERVICE_ALL_ACCESS, SERVICE_WIN32_OWN_PROCESS, dwStartType, SERVICE_ERROR_NORMAL,
        strPath.c_str(), NULL, NULL, NULL,
        strAccount.empty() ? NULL : strAccount.c_str(), NULL);
    if (hService)
    {
        CloseServiceHandle(hService);
        return true;
    }
    return false;
}

bool CServiceManager::DeleteService(const std::wstring& strName)
{
    SC_HANDLE hService = OpenService(m_hSCManager, strName.c_str(), DELETE | SERVICE_STOP);
    if (!hService) return false;
    SERVICE_STATUS status;
    ControlService(hService, SERVICE_CONTROL_STOP, &status);
    BOOL bResult = ::DeleteService(hService);
    CloseServiceHandle(hService);
    return bResult != FALSE;
}

std::wstring CServiceManager::GetStatusString(DWORD dwStatus)
{
    switch (dwStatus)
    {
    case SERVICE_STOPPED: return L"已停止";
    case SERVICE_START_PENDING: return L"正在启动";
    case SERVICE_STOP_PENDING: return L"正在停止";
    case SERVICE_RUNNING: return L"正在运行";
    case SERVICE_CONTINUE_PENDING: return L"正在继续";
    case SERVICE_PAUSE_PENDING: return L"正在暂停";
    case SERVICE_PAUSED: return L"已暂停";
    }
    return L"未知";
}

std::wstring CServiceManager::GetStartTypeString(DWORD dwStartType)
{
    switch (dwStartType)
    {
    case SERVICE_AUTO_START: return L"自动";
    case SERVICE_DEMAND_START: return L"手动";
    case SERVICE_DISABLED: return L"禁用";
    }
    return L"未知";
}

COLORREF CServiceManager::GetStatusColor(DWORD dwStatus)
{
    switch (dwStatus)
    {
    case SERVICE_RUNNING: return RGB(0, 180, 0);
    case SERVICE_STOPPED: return RGB(200, 0, 0);
    case SERVICE_PAUSED: return RGB(200, 150, 0);
    case SERVICE_START_PENDING:
    case SERVICE_STOP_PENDING:
    case SERVICE_CONTINUE_PENDING:
    case SERVICE_PAUSE_PENDING: return RGB(0, 100, 200);
    }
    return RGB(128, 128, 128);
}
