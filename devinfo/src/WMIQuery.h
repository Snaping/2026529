#pragma once

#include <windows.h>
#include <wbemcli.h>
#include <string>
#include <vector>
#include <map>
#include <variant>

class WMIQuery {
public:
    using PropertyValue = std::variant<std::wstring, long long, unsigned long long, double, bool, std::monostate>;
    using WMIObject = std::map<std::wstring, PropertyValue>;

    WMIQuery();
    ~WMIQuery();

    bool Initialize();
    void Uninitialize();

    std::vector<WMIObject> Query(const std::wstring& wmiClassName, const std::vector<std::wstring>& properties);

    static std::wstring GetString(const WMIObject& obj, const std::wstring& key, const std::wstring& defaultValue = L"");
    static long long GetInt64(const WMIObject& obj, const std::wstring& key, long long defaultValue = 0);
    static unsigned long long GetUInt64(const WMIObject& obj, const std::wstring& key, unsigned long long defaultValue = 0);
    static double GetDouble(const WMIObject& obj, const std::wstring& key, double defaultValue = 0.0);
    static bool GetBool(const WMIObject& obj, const std::wstring& key, bool defaultValue = false);

private:
    bool m_initialized;
    IWbemLocator* m_pLocator;
    IWbemServices* m_pServices;

    bool ExecuteQuery(const std::wstring& query, const std::vector<std::wstring>& properties, bool selectAll, std::vector<WMIObject>& results);
    PropertyValue GetPropertyValue(IWbemClassObject* pclsObj, const std::wstring& propertyName);
    std::wstring ConvertBSTRToString(BSTR bstr);
};
