#include "HardwareInfo.h"

void HardwareInfo::CollectNetworkInfo() {
    m_info.network.adapters.clear();

    auto adapterResults = m_wmi.Query(L"Win32_NetworkAdapter", {
        L"Name", L"Description", L"Manufacturer", L"MACAddress",
        L"Speed", L"NetConnectionStatus", L"NetConnectionID",
        L"PhysicalAdapter", L"AdapterType", L"ServiceName",
        L"InterfaceIndex", L"PNPDeviceID"
    });

    auto configResults = m_wmi.Query(L"Win32_NetworkAdapterConfiguration", {
        L"InterfaceIndex", L"IPAddress", L"IPSubnet",
        L"DefaultIPGateway", L"DNSServerSearchOrder",
        L"MACAddress", L"MTU", L"IPEnabled"
    });

    std::map<int, WMIQuery::WMIObject> configMap;
    for (auto& config : configResults) {
        int idx = static_cast<int>(WMIQuery::GetInt64(config, L"InterfaceIndex"));
        configMap[idx] = config;
    }

    for (auto& adapter : adapterResults) {
        bool isPhysical = WMIQuery::GetBool(adapter, L"PhysicalAdapter");
        std::wstring mac = WMIQuery::GetString(adapter, L"MACAddress");
        std::wstring name = WMIQuery::GetString(adapter, L"Name");
        std::wstring description = WMIQuery::GetString(adapter, L"Description");

        if (mac.empty()) continue;

        NetworkAdapterData adapterData;
        adapterData.name = name;
        adapterData.description = description;
        adapterData.manufacturer = WMIQuery::GetString(adapter, L"Manufacturer");
        adapterData.macAddress = mac;
        adapterData.ipAddress = L"--";
        adapterData.subnetMask = L"--";
        adapterData.defaultGateway = L"--";
        adapterData.dnsServer = L"--";
        adapterData.speedMbps = WMIQuery::GetUInt64(adapter, L"Speed") / 1000000;
        adapterData.isPhysicalAdapter = isPhysical;
        adapterData.interfaceType = WMIQuery::GetString(adapter, L"AdapterType");
        adapterData.serviceName = WMIQuery::GetString(adapter, L"ServiceName");
        adapterData.mtu = 0;

        unsigned short status = static_cast<unsigned short>(WMIQuery::GetInt64(adapter, L"NetConnectionStatus"));
        switch (status) {
            case 0: adapterData.connectionStatus = L"Disconnected"; adapterData.isConnected = false; break;
            case 1: adapterData.connectionStatus = L"Connecting"; adapterData.isConnected = false; break;
            case 2: adapterData.connectionStatus = L"Connected"; adapterData.isConnected = true; break;
            case 3: adapterData.connectionStatus = L"Disconnecting"; adapterData.isConnected = false; break;
            case 4: adapterData.connectionStatus = L"Hardware Not Present"; adapterData.isConnected = false; break;
            case 5: adapterData.connectionStatus = L"Hardware Disabled"; adapterData.isConnected = false; break;
            case 6: adapterData.connectionStatus = L"Hardware Malfunction"; adapterData.isConnected = false; break;
            case 7: adapterData.connectionStatus = L"Media Disconnected"; adapterData.isConnected = false; break;
            case 8: adapterData.connectionStatus = L"Authenticating"; adapterData.isConnected = false; break;
            case 9: adapterData.connectionStatus = L"Authentication Succeeded"; adapterData.isConnected = true; break;
            case 10: adapterData.connectionStatus = L"Authentication Failed"; adapterData.isConnected = false; break;
            case 11: adapterData.connectionStatus = L"Invalid Address"; adapterData.isConnected = false; break;
            case 12: adapterData.connectionStatus = L"Credentials Required"; adapterData.isConnected = false; break;
            default: adapterData.connectionStatus = L"Unknown"; adapterData.isConnected = false; break;
        }

        int idx = static_cast<int>(WMIQuery::GetInt64(adapter, L"InterfaceIndex"));
        auto configIt = configMap.find(idx);
        if (configIt != configMap.end()) {
            auto& config = configIt->second;
            adapterData.ipAddress = WMIQuery::GetString(config, L"IPAddress", L"--");
            adapterData.subnetMask = WMIQuery::GetString(config, L"IPSubnet", L"--");
            adapterData.defaultGateway = WMIQuery::GetString(config, L"DefaultIPGateway", L"--");
            adapterData.dnsServer = WMIQuery::GetString(config, L"DNSServerSearchOrder", L"--");
            adapterData.mtu = static_cast<unsigned int>(WMIQuery::GetInt64(config, L"MTU"));
        }

        m_info.network.adapters.push_back(adapterData);
    }
}
