#include "WMIQuery.h"
#include <comdef.h>
#include <atlbase.h>

#pragma comment(lib, "wbemuuid.lib")

WMIQuery::WMIQuery()
    : m_initialized(false)
    , m_pLocator(nullptr)
    , m_pServices(nullptr)
{
}

WMIQuery::~WMIQuery() {
    Uninitialize();
}

bool WMIQuery::Initialize() {
    if (m_initialized) return true;

    HRESULT hres = CoInitializeEx(0, COINIT_MULTITHREADED);
    if (FAILED(hres)) {
        return false;
    }

    hres = CoInitializeSecurity(
        NULL,
        -1,
        NULL,
        NULL,
        RPC_C_AUTHN_LEVEL_DEFAULT,
        RPC_C_IMP_LEVEL_IMPERSONATE,
        NULL,
        EOAC_NONE,
        NULL
    );

    if (FAILED(hres)) {
        CoUninitialize();
        return false;
    }

    hres = CoCreateInstance(
        CLSID_WbemLocator,
        0,
        CLSCTX_INPROC_SERVER,
        IID_IWbemLocator,
        (LPVOID*)&m_pLocator
    );

    if (FAILED(hres)) {
        CoUninitialize();
        return false;
    }

    hres = m_pLocator->ConnectServer(
        _bstr_t(L"ROOT\\CIMV2"),
        NULL,
        NULL,
        0,
        NULL,
        0,
        0,
        &m_pServices
    );

    if (FAILED(hres)) {
        m_pLocator->Release();
        CoUninitialize();
        return false;
    }

    hres = CoSetProxyBlanket(
        m_pServices,
        RPC_C_AUTHN_WINNT,
        RPC_C_AUTHZ_NONE,
        NULL,
        RPC_C_AUTHN_LEVEL_CALL,
        RPC_C_IMP_LEVEL_IMPERSONATE,
        NULL,
        EOAC_NONE
    );

    if (FAILED(hres)) {
        m_pServices->Release();
        m_pLocator->Release();
        CoUninitialize();
        return false;
    }

    m_initialized = true;
    return true;
}

void WMIQuery::Uninitialize() {
    if (m_pServices) {
        m_pServices->Release();
        m_pServices = nullptr;
    }
    if (m_pLocator) {
        m_pLocator->Release();
        m_pLocator = nullptr;
    }
    if (m_initialized) {
        CoUninitialize();
        m_initialized = false;
    }
}

std::vector<WMIQuery::WMIObject> WMIQuery::Query(const std::wstring& wmiClassName, const std::vector<std::wstring>& properties) {
    std::vector<WMIObject> results;

    if (!m_initialized) return results;

    if (properties.empty()) {
        ExecuteQuery(L"SELECT * FROM " + wmiClassName, properties, true, results);
    } else {
        std::wstring query = L"SELECT ";
        for (size_t i = 0; i < properties.size(); ++i) {
            if (i > 0) query += L", ";
            query += properties[i];
        }
        query += L" FROM " + wmiClassName;

        if (!ExecuteQuery(query, properties, false, results)) {
            results.clear();
            ExecuteQuery(L"SELECT * FROM " + wmiClassName, properties, true, results);
        }
    }

    return results;
}

bool WMIQuery::ExecuteQuery(const std::wstring& query, const std::vector<std::wstring>& properties, bool selectAll, std::vector<WMIObject>& results) {
    IEnumWbemClassObject* pEnumerator = NULL;
    HRESULT hres = m_pServices->ExecQuery(
        bstr_t(L"WQL"),
        bstr_t(query.c_str()),
        WBEM_FLAG_FORWARD_ONLY | WBEM_FLAG_RETURN_IMMEDIATELY,
        NULL,
        &pEnumerator
    );

    if (FAILED(hres)) return false;

    IWbemClassObject* pclsObj = NULL;
    ULONG uReturn = 0;

    while (pEnumerator) {
        HRESULT hr = pEnumerator->Next(WBEM_INFINITE, 1, &pclsObj, &uReturn);
        if (0 == uReturn) break;

        WMIObject obj;
        if (selectAll) {
            SAFEARRAY* psaNames = NULL;
            hr = pclsObj->GetNames(NULL, WBEM_FLAG_ALWAYS, NULL, &psaNames);
            if (SUCCEEDED(hr) && psaNames) {
                LONG lLower, lUpper;
                SafeArrayGetLBound(psaNames, 1, &lLower);
                SafeArrayGetUBound(psaNames, 1, &lUpper);
                for (LONG i = lLower; i <= lUpper; ++i) {
                    BSTR bstrName = NULL;
                    SafeArrayGetElement(psaNames, &i, &bstrName);
                    if (bstrName) {
                        std::wstring name = ConvertBSTRToString(bstrName);
                        if (name.substr(0, 2) != L"__") {
                            obj[name] = GetPropertyValue(pclsObj, name);
                        }
                        SysFreeString(bstrName);
                    }
                }
                SafeArrayDestroy(psaNames);
            }
        } else {
            for (const auto& prop : properties) {
                obj[prop] = GetPropertyValue(pclsObj, prop);
            }
        }

        results.push_back(obj);
        pclsObj->Release();
    }

    pEnumerator->Release();
    return true;
}

WMIQuery::PropertyValue WMIQuery::GetPropertyValue(IWbemClassObject* pclsObj, const std::wstring& propertyName) {
    VARIANT vtProp;
    VariantInit(&vtProp);

    HRESULT hr = pclsObj->Get(propertyName.c_str(), 0, &vtProp, 0, 0);
    if (FAILED(hr)) {
        VariantClear(&vtProp);
        return std::monostate{};
    }

    PropertyValue result;

    switch (vtProp.vt) {
        case VT_NULL:
        case VT_EMPTY:
            result = std::monostate{};
            break;
        case VT_BSTR:
            result = ConvertBSTRToString(vtProp.bstrVal);
            break;
        case VT_I4:
            result = static_cast<long long>(vtProp.lVal);
            break;
        case VT_UI4:
            result = static_cast<unsigned long long>(vtProp.ulVal);
            break;
        case VT_I8:
            result = vtProp.llVal;
            break;
        case VT_UI8:
            result = vtProp.ullVal;
            break;
        case VT_R8:
            result = vtProp.dblVal;
            break;
        case VT_R4:
            result = static_cast<double>(vtProp.fltVal);
            break;
        case VT_BOOL:
            result = vtProp.boolVal != VARIANT_FALSE;
            break;
        default:
            if (vtProp.vt & VT_ARRAY) {
                result = std::wstring(L"[Array]");
            } else {
                result = std::monostate{};
            }
            break;
    }

    VariantClear(&vtProp);
    return result;
}

std::wstring WMIQuery::ConvertBSTRToString(BSTR bstr) {
    if (!bstr) return L"";
    return std::wstring(bstr, SysStringLen(bstr));
}

std::wstring WMIQuery::GetString(const WMIObject& obj, const std::wstring& key, const std::wstring& defaultValue) {
    auto it = obj.find(key);
    if (it == obj.end()) return defaultValue;
    if (std::holds_alternative<std::wstring>(it->second)) {
        return std::get<std::wstring>(it->second);
    }
    return defaultValue;
}

long long WMIQuery::GetInt64(const WMIObject& obj, const std::wstring& key, long long defaultValue) {
    auto it = obj.find(key);
    if (it == obj.end()) return defaultValue;
    if (std::holds_alternative<long long>(it->second)) {
        return std::get<long long>(it->second);
    }
    if (std::holds_alternative<unsigned long long>(it->second)) {
        return static_cast<long long>(std::get<unsigned long long>(it->second));
    }
    if (std::holds_alternative<double>(it->second)) {
        return static_cast<long long>(std::get<double>(it->second));
    }
    if (std::holds_alternative<std::wstring>(it->second)) {
        const std::wstring& str = std::get<std::wstring>(it->second);
        if (!str.empty()) {
            try {
                size_t pos = 0;
                long long val = std::stoll(str, &pos);
                if (pos > 0) return val;
            } catch (...) {
            }
        }
    }
    return defaultValue;
}

unsigned long long WMIQuery::GetUInt64(const WMIObject& obj, const std::wstring& key, unsigned long long defaultValue) {
    auto it = obj.find(key);
    if (it == obj.end()) return defaultValue;
    if (std::holds_alternative<unsigned long long>(it->second)) {
        return std::get<unsigned long long>(it->second);
    }
    if (std::holds_alternative<long long>(it->second)) {
        return static_cast<unsigned long long>(std::get<long long>(it->second));
    }
    if (std::holds_alternative<double>(it->second)) {
        return static_cast<unsigned long long>(std::get<double>(it->second));
    }
    if (std::holds_alternative<std::wstring>(it->second)) {
        const std::wstring& str = std::get<std::wstring>(it->second);
        if (!str.empty()) {
            try {
                size_t pos = 0;
                unsigned long long val = std::stoull(str, &pos);
                if (pos > 0) return val;
            } catch (...) {
            }
        }
    }
    return defaultValue;
}

double WMIQuery::GetDouble(const WMIObject& obj, const std::wstring& key, double defaultValue) {
    auto it = obj.find(key);
    if (it == obj.end()) return defaultValue;
    if (std::holds_alternative<double>(it->second)) {
        return std::get<double>(it->second);
    }
    if (std::holds_alternative<long long>(it->second)) {
        return static_cast<double>(std::get<long long>(it->second));
    }
    if (std::holds_alternative<unsigned long long>(it->second)) {
        return static_cast<double>(std::get<unsigned long long>(it->second));
    }
    if (std::holds_alternative<std::wstring>(it->second)) {
        const std::wstring& str = std::get<std::wstring>(it->second);
        if (!str.empty()) {
            try {
                size_t pos = 0;
                double val = std::stod(str, &pos);
                if (pos > 0) return val;
            } catch (...) {
            }
        }
    }
    return defaultValue;
}

bool WMIQuery::GetBool(const WMIObject& obj, const std::wstring& key, bool defaultValue) {
    auto it = obj.find(key);
    if (it == obj.end()) return defaultValue;
    if (std::holds_alternative<bool>(it->second)) {
        return std::get<bool>(it->second);
    }
    return defaultValue;
}
