#include "TabPages.h"
#include "resource.h"
#include <sstream>
#include <iomanip>

static const wchar_t* PAGE_CLASS_NAME = L"HWInfoTabPageClass";
static bool s_pageClassRegistered = false;

static LRESULT CALLBACK PageWndProc(HWND hWnd, UINT uMsg, WPARAM wParam, LPARAM lParam) {
    switch (uMsg) {
        case WM_ERASEBKGND: {
            HDC hdc = (HDC)wParam;
            RECT rc;
            GetClientRect(hWnd, &rc);
            FillRect(hdc, &rc, (HBRUSH)(COLOR_WINDOW + 1));
            return 1;
        }
        case WM_SHOWWINDOW: {
            DefWindowProc(hWnd, uMsg, wParam, lParam);
            HWND hChild = GetWindow(hWnd, GW_CHILD);
            while (hChild) {
                ShowWindow(hChild, wParam ? SW_SHOW : SW_HIDE);
                hChild = GetWindow(hChild, GW_HWNDNEXT);
            }
            return 0;
        }
    }
    return DefWindowProc(hWnd, uMsg, wParam, lParam);
}

static void EnsurePageClassRegistered(HINSTANCE hInst) {
    if (s_pageClassRegistered) return;
    WNDCLASSW wc = {0};
    wc.lpfnWndProc = PageWndProc;
    wc.hInstance = hInst;
    wc.lpszClassName = PAGE_CLASS_NAME;
    wc.hbrBackground = (HBRUSH)(COLOR_WINDOW + 1);
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    RegisterClassW(&wc);
    s_pageClassRegistered = true;
}

static void DestroyAllChildren(HWND hPage) {
    HWND hChild = GetWindow(hPage, GW_CHILD);
    while (hChild) {
        HWND hNext = GetWindow(hChild, GW_HWNDNEXT);
        DestroyWindow(hChild);
        hChild = hNext;
    }
}

void TabPages::AddInfoRow(HWND hDlg, int& yPos, const wchar_t* label, const wchar_t* value) {
    HINSTANCE hInst = (HINSTANCE)GetWindowLongPtr(hDlg, GWLP_HINSTANCE);

    CreateWindowExW(
        0, L"STATIC", label,
        WS_CHILD | WS_VISIBLE | SS_RIGHT | SS_CENTERIMAGE,
        20, yPos, 150, 22,
        hDlg, nullptr, hInst, nullptr
    );

    CreateWindowExW(
        WS_EX_CLIENTEDGE, L"STATIC", value,
        WS_CHILD | WS_VISIBLE | SS_LEFT | SS_CENTERIMAGE,
        180, yPos, 650, 22,
        hDlg, nullptr, hInst, nullptr
    );

    yPos += 26;
}

void TabPages::AddSeparator(HWND hDlg, int& yPos) {
    HINSTANCE hInst = (HINSTANCE)GetWindowLongPtr(hDlg, GWLP_HINSTANCE);

    CreateWindowExW(
        0, L"STATIC", L"",
        WS_CHILD | WS_VISIBLE | SS_ETCHEDHORZ,
        20, yPos, 810, 2,
        hDlg, nullptr, hInst, nullptr
    );
    yPos += 12;
}

void TabPages::CreateTabPages(HWND hParent) {
    HINSTANCE hInst = (HINSTANCE)GetWindowLongPtr(hParent, GWLP_HINSTANCE);
    EnsurePageClassRegistered(hInst);

    RECT rcTab;
    GetClientRect(hParent, &rcTab);
    TabCtrl_AdjustRect(hParent, FALSE, &rcTab);

    int pageWidth = rcTab.right - rcTab.left - 10;
    int pageHeight = rcTab.bottom - rcTab.top - 10;

    const wchar_t* titles[] = {
        L"系统信息", L"CPU 信息", L"内存信息", L"磁盘信息",
        L"主板信息", L"显卡信息", L"网卡信息", L"性能评分"
    };

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");

    for (int i = 0; i < 8; ++i) {
        HWND hPage = CreateWindowExW(
            0,
            PAGE_CLASS_NAME,
            L"",
            WS_CHILD | WS_CLIPCHILDREN,
            rcTab.left + 5, rcTab.top + 5,
            pageWidth, pageHeight,
            hParent,
            reinterpret_cast<HMENU>(IDC_SYSTEM_PAGE + i),
            hInst,
            nullptr
        );

        HWND hTitle = CreateWindowExW(
            0, L"STATIC", titles[i],
            WS_CHILD | WS_VISIBLE | SS_LEFT,
            20, 10, 300, 28,
            hPage,
            nullptr,
            hInst,
            nullptr
        );
        SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);
    }
}

void TabPages::ResizeTabPage(HWND hParent, int width, int height) {
    for (int i = 0; i < 8; ++i) {
        HWND hPage = GetDlgItem(hParent, IDC_SYSTEM_PAGE + i);
        if (hPage) {
            SetWindowPos(hPage, nullptr, 0, 0, width, height, SWP_NOMOVE | SWP_NOZORDER);
        }
    }
}

void TabPages::UpdateSystemPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_SYSTEM_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& sys = info.GetSystemInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"系统信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    AddInfoRow(hPage, yPos, L"操作系统名称:", sys.osName.c_str());
    AddInfoRow(hPage, yPos, L"操作系统版本:", sys.osVersion.c_str());
    AddInfoRow(hPage, yPos, L"操作系统制造商:", sys.osManufacturer.c_str());
    AddInfoRow(hPage, yPos, L"系统架构:", sys.osArchitecture.c_str());
    AddInfoRow(hPage, yPos, L"计算机名称:", sys.computerName.c_str());
    AddSeparator(hPage, yPos);
    AddInfoRow(hPage, yPos, L"硬件制造商:", sys.manufacturer.c_str());
    AddInfoRow(hPage, yPos, L"硬件型号:", sys.model.c_str());
    AddInfoRow(hPage, yPos, L"系统类型:", sys.systemType.c_str());
    AddSeparator(hPage, yPos);
    AddInfoRow(hPage, yPos, L"总物理内存:", HardwareInfo::FormatBytes(sys.totalPhysicalMemory).c_str());
    AddInfoRow(hPage, yPos, L"可用物理内存:", HardwareInfo::FormatBytes(sys.freePhysicalMemory).c_str());
    AddInfoRow(hPage, yPos, L"总虚拟内存:", HardwareInfo::FormatBytes(sys.totalVirtualMemory).c_str());
    AddInfoRow(hPage, yPos, L"可用虚拟内存:", HardwareInfo::FormatBytes(sys.freeVirtualMemory).c_str());
    AddSeparator(hPage, yPos);
    AddInfoRow(hPage, yPos, L"上次启动时间:", sys.lastBootUpTime.c_str());
    AddInfoRow(hPage, yPos, L"系统安装日期:", sys.installDate.c_str());
}

void TabPages::UpdateCPUPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_CPU_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& cpus = info.GetCPUInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"CPU 信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    if (cpus.empty()) {
        AddInfoRow(hPage, yPos, L"提示:", L"未检测到 CPU 信息");
        return;
    }

    for (size_t idx = 0; idx < cpus.size(); ++idx) {
        const auto& cpu = cpus[idx];
        if (idx > 0) AddSeparator(hPage, yPos);

        std::wostringstream oss;
        oss << L"处理器 #" << (idx + 1);
        AddInfoRow(hPage, yPos, L"序号:", oss.str().c_str());
        AddInfoRow(hPage, yPos, L"CPU 名称:", cpu.name.c_str());
        AddInfoRow(hPage, yPos, L"制造商:", cpu.manufacturer.c_str());
        AddInfoRow(hPage, yPos, L"架构:", cpu.architecture.c_str());
        AddInfoRow(hPage, yPos, L"系列:", cpu.family.c_str());
        AddSeparator(hPage, yPos);

        oss.str(L""); oss << cpu.cores << L" 个";
        AddInfoRow(hPage, yPos, L"核心数:", oss.str().c_str());

        oss.str(L""); oss << cpu.logicalProcessors << L" 个";
        AddInfoRow(hPage, yPos, L"线程数:", oss.str().c_str());

        oss.str(L""); oss << cpu.threadsPerCore;
        AddInfoRow(hPage, yPos, L"每核心线程数:", oss.str().c_str());

        oss.str(L""); oss << std::fixed << std::setprecision(0) << cpu.maxClockSpeedMHz << L" MHz";
        AddInfoRow(hPage, yPos, L"最大频率:", oss.str().c_str());

        oss.str(L""); oss << std::fixed << std::setprecision(0) << cpu.currentClockSpeedMHz << L" MHz";
        AddInfoRow(hPage, yPos, L"当前频率:", oss.str().c_str());

        oss.str(L""); oss << std::fixed << std::setprecision(1) << cpu.loadPercentage << L" %";
        AddInfoRow(hPage, yPos, L"当前使用率:", oss.str().c_str());

        AddSeparator(hPage, yPos);

        oss.str(L""); oss << cpu.l2CacheSizeKB << L" KB";
        AddInfoRow(hPage, yPos, L"L2 缓存:", oss.str().c_str());

        oss.str(L""); oss << cpu.l3CacheSizeKB << L" KB";
        AddInfoRow(hPage, yPos, L"L3 缓存:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"插槽类型:", cpu.socket.c_str());
        AddInfoRow(hPage, yPos, L"步进:", cpu.stepping.c_str());
        AddInfoRow(hPage, yPos, L"64位支持:", cpu.is64Bit ? L"是" : L"否");
        AddInfoRow(hPage, yPos, L"处理器ID:", cpu.processorId.c_str());
    }
}

void TabPages::UpdateMemoryPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_MEMORY_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& mem = info.GetMemoryInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"内存信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    std::wostringstream oss;
    oss << mem.totalCapacityGB << L" GB";
    AddInfoRow(hPage, yPos, L"总内存容量:", oss.str().c_str());

    oss.str(L""); oss << mem.usedSlots << L" / " << mem.totalSlots;
    AddInfoRow(hPage, yPos, L"已用插槽 / 总插槽:", oss.str().c_str());

    AddSeparator(hPage, yPos);

    for (size_t idx = 0; idx < mem.modules.size(); ++idx) {
        const auto& mod = mem.modules[idx];
        if (idx > 0) AddSeparator(hPage, yPos);

        oss.str(L""); oss << L"内存插槽 #" << (idx + 1) << L" - " << mod.deviceLocator;
        AddInfoRow(hPage, yPos, L"插槽:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"制造商:", mod.manufacturer.c_str());
        AddInfoRow(hPage, yPos, L"部件号:", mod.partNumber.c_str());
        AddInfoRow(hPage, yPos, L"序列号:", mod.serialNumber.c_str());

        oss.str(L""); oss << mod.capacityGB << L" GB";
        AddInfoRow(hPage, yPos, L"容量:", oss.str().c_str());

        oss.str(L""); oss << mod.speedMHz << L" MHz";
        AddInfoRow(hPage, yPos, L"标称频率:", oss.str().c_str());

        oss.str(L""); oss << mod.configuredClockSpeedMHz << L" MHz";
        AddInfoRow(hPage, yPos, L"实际运行频率:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"内存类型:", mod.memoryType.c_str());
        AddInfoRow(hPage, yPos, L"外形规格:", mod.formFactor.c_str());
        AddInfoRow(hPage, yPos, L"类型细节:", mod.typeDetail.c_str());

        oss.str(L""); oss << mod.dataWidth << L" bits";
        AddInfoRow(hPage, yPos, L"数据位宽:", oss.str().c_str());

        oss.str(L""); oss << mod.rank;
        AddInfoRow(hPage, yPos, L"Rank:", oss.str().c_str());
    }
}

void TabPages::UpdateDiskPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_DISK_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& disks = info.GetDiskInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"磁盘信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    for (size_t idx = 0; idx < disks.size(); ++idx) {
        const auto& disk = disks[idx];
        if (idx > 0) AddSeparator(hPage, yPos);

        std::wostringstream oss;
        oss << L"磁盘 #" << (idx + 1);
        AddInfoRow(hPage, yPos, L"序号:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"型号:", disk.model.c_str());
        AddInfoRow(hPage, yPos, L"制造商:", disk.manufacturer.c_str());
        AddInfoRow(hPage, yPos, L"接口类型:", disk.interfaceType.c_str());
        AddInfoRow(hPage, yPos, L"存储介质:", disk.mediaType.c_str());
        AddInfoRow(hPage, yPos, L"磁盘类型:", disk.isSSD ? L"固态硬盘 (SSD)" : L"机械硬盘 (HDD)");

        oss.str(L""); oss << disk.totalSizeGB << L" GB";
        AddInfoRow(hPage, yPos, L"总容量:", oss.str().c_str());

        oss.str(L""); oss << disk.freeSpaceGB << L" GB";
        AddInfoRow(hPage, yPos, L"可用空间:", oss.str().c_str());

        oss.str(L""); oss << disk.partitions;
        AddInfoRow(hPage, yPos, L"分区数:", oss.str().c_str());

        AddSeparator(hPage, yPos);
        AddInfoRow(hPage, yPos, L"序列号:", disk.serialNumber.c_str());
        AddInfoRow(hPage, yPos, L"固件版本:", disk.firmwareRevision.c_str());
        AddInfoRow(hPage, yPos, L"健康状态:", disk.status.c_str());

        oss.str(L""); oss << disk.cylinders;
        AddInfoRow(hPage, yPos, L"柱面数:", oss.str().c_str());

        oss.str(L""); oss << disk.heads;
        AddInfoRow(hPage, yPos, L"磁头数:", oss.str().c_str());

        oss.str(L""); oss << disk.sectorsPerTrack;
        AddInfoRow(hPage, yPos, L"每磁道扇区数:", oss.str().c_str());

        oss.str(L""); oss << disk.bytesPerSector;
        AddInfoRow(hPage, yPos, L"每扇区字节数:", oss.str().c_str());
    }
}

void TabPages::UpdateMotherboardPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_MOTHERBOARD_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& mb = info.GetMotherboardInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"主板信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    AddInfoRow(hPage, yPos, L"主板制造商:", mb.manufacturer.c_str());
    AddInfoRow(hPage, yPos, L"主板型号:", mb.product.c_str());
    AddInfoRow(hPage, yPos, L"主板版本:", mb.version.c_str());
    AddInfoRow(hPage, yPos, L"主板序列号:", mb.serialNumber.c_str());

    AddSeparator(hPage, yPos);

    AddInfoRow(hPage, yPos, L"BIOS 制造商:", mb.biosManufacturer.c_str());
    AddInfoRow(hPage, yPos, L"BIOS 版本:", mb.biosVersion.c_str());
    AddInfoRow(hPage, yPos, L"BIOS 发布日期:", mb.biosReleaseDate.c_str());
    AddInfoRow(hPage, yPos, L"SMBIOS 版本:", mb.biosSMBIOSVersion.c_str());
    AddInfoRow(hPage, yPos, L"BIOS 描述:", mb.biosDescription.c_str());
}

void TabPages::UpdateGPUPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_GPU_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& gpus = info.GetGPUInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"显卡信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    if (gpus.empty()) {
        AddInfoRow(hPage, yPos, L"提示:", L"未检测到显卡信息");
        return;
    }

    for (size_t idx = 0; idx < gpus.size(); ++idx) {
        const auto& gpu = gpus[idx];
        if (idx > 0) AddSeparator(hPage, yPos);

        std::wostringstream oss;
        oss << L"显卡 #" << (idx + 1) << (gpu.isPrimary ? L" (主显卡)" : L"");
        AddInfoRow(hPage, yPos, L"序号:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"显卡名称:", gpu.name.c_str());
        AddInfoRow(hPage, yPos, L"制造商:", gpu.manufacturer.c_str());
        AddInfoRow(hPage, yPos, L"显示处理器:", gpu.videoProcessor.c_str());
        AddInfoRow(hPage, yPos, L"显示架构:", gpu.videoArchitecture.c_str());

        oss.str(L"");
        if (gpu.adapterRAMBytes > 0) {
            double mbVal = static_cast<double>(gpu.adapterRAMBytes) / (1024.0 * 1024.0);
            oss << gpu.adapterRAMGB << L" GB (" << std::fixed << std::setprecision(0) << mbVal << L" MB)";
        } else {
            oss << L"N/A";
        }
        AddInfoRow(hPage, yPos, L"显存容量:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"显存类型:", gpu.videoMemoryType.c_str());

        AddSeparator(hPage, yPos);

        oss.str(L"");
        oss << gpu.currentHorizontalResolution << L" x " << gpu.currentVerticalResolution;
        AddInfoRow(hPage, yPos, L"当前分辨率:", oss.str().c_str());

        oss.str(L""); oss << gpu.currentBitsPerPixel << L" bits";
        AddInfoRow(hPage, yPos, L"颜色深度:", oss.str().c_str());

        oss.str(L""); oss << gpu.currentRefreshRate << L" Hz";
        AddInfoRow(hPage, yPos, L"当前刷新率:", oss.str().c_str());

        oss.str(L""); oss << gpu.minRefreshRate << L" ~ " << gpu.maxRefreshRate << L" Hz";
        AddInfoRow(hPage, yPos, L"刷新率范围:", oss.str().c_str());

        AddSeparator(hPage, yPos);

        AddInfoRow(hPage, yPos, L"驱动版本:", gpu.driverVersion.c_str());
        AddInfoRow(hPage, yPos, L"驱动日期:", gpu.driverDate.c_str());
        AddInfoRow(hPage, yPos, L"DAC 类型:", gpu.adapterDACType.c_str());
        AddInfoRow(hPage, yPos, L"状态:", gpu.status.c_str());
    }
}

void TabPages::UpdateNetworkPage(HWND hParent, const HardwareInfo& info) {
    HWND hPage = GetDlgItem(hParent, IDC_NETWORK_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    const auto& net = info.GetNetworkInfo();
    int yPos = 50;

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hTitle = CreateWindowExW(0, L"STATIC", L"网卡信息",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr,
        (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE), nullptr);
    SendMessage(hTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    for (size_t idx = 0; idx < net.adapters.size(); ++idx) {
        const auto& nic = net.adapters[idx];
        if (idx > 0) AddSeparator(hPage, yPos);

        std::wostringstream oss;
        oss << L"网卡 #" << (idx + 1);
        AddInfoRow(hPage, yPos, L"序号:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"名称:", nic.name.c_str());
        AddInfoRow(hPage, yPos, L"描述:", nic.description.c_str());
        AddInfoRow(hPage, yPos, L"制造商:", nic.manufacturer.c_str());
        AddInfoRow(hPage, yPos, L"物理适配器:", nic.isPhysicalAdapter ? L"是" : L"否");
        AddSeparator(hPage, yPos);

        AddInfoRow(hPage, yPos, L"MAC 地址:", nic.macAddress.c_str());
        AddInfoRow(hPage, yPos, L"IP 地址:", nic.ipAddress.c_str());
        AddInfoRow(hPage, yPos, L"子网掩码:", nic.subnetMask.c_str());
        AddInfoRow(hPage, yPos, L"默认网关:", nic.defaultGateway.c_str());
        AddInfoRow(hPage, yPos, L"DNS 服务器:", nic.dnsServer.c_str());
        AddSeparator(hPage, yPos);

        oss.str(L""); oss << nic.speedMbps << L" Mbps";
        AddInfoRow(hPage, yPos, L"连接速度:", oss.str().c_str());

        AddInfoRow(hPage, yPos, L"连接状态:", nic.connectionStatus.c_str());
        AddInfoRow(hPage, yPos, L"已连接:", nic.isConnected ? L"是" : L"否");
        AddInfoRow(hPage, yPos, L"接口类型:", nic.interfaceType.c_str());

        if (nic.mtu > 0) {
            oss.str(L""); oss << nic.mtu;
            AddInfoRow(hPage, yPos, L"MTU:", oss.str().c_str());
        }
    }
}

void TabPages::UpdatePerformancePage(HWND hParent, const HardwareInfo& info, const PerformanceScores& scores) {
    HWND hPage = GetDlgItem(hParent, IDC_PERFORMANCE_PAGE);
    if (!hPage) return;

    DestroyAllChildren(hPage);

    int yPos = 50;
    HINSTANCE hInst = (HINSTANCE)GetWindowLongPtr(hPage, GWLP_HINSTANCE);

    HFONT hTitleFont = CreateFontW(18, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");
    HWND hPageTitle = CreateWindowExW(0, L"STATIC", L"性能评分",
        WS_CHILD | WS_VISIBLE | SS_LEFT, 20, 10, 300, 28, hPage, nullptr, hInst, nullptr);
    SendMessage(hPageTitle, WM_SETFONT, (WPARAM)hTitleFont, TRUE);

    HFONT hBigFont = CreateFontW(36, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");

    HFONT hGradeFont = CreateFontW(72, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");

    HFONT hDescFont = CreateFontW(14, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_SWISS, L"微软雅黑");

    HWND hScoreLabel = CreateWindowExW(
        0, L"STATIC", L"总性能评分",
        WS_CHILD | WS_VISIBLE | SS_CENTER,
        50, yPos, 350, 30,
        hPage, nullptr, hInst, nullptr
    );

    std::wostringstream oss;
    oss << std::fixed << std::setprecision(1) << scores.totalScore;
    HWND hScoreValue = CreateWindowExW(
        0, L"STATIC", oss.str().c_str(),
        WS_CHILD | WS_VISIBLE | SS_CENTER,
        50, yPos + 30, 350, 50,
        hPage, nullptr, hInst, nullptr
    );
    SendMessage(hScoreValue, WM_SETFONT, (WPARAM)hBigFont, TRUE);

    HWND hGradeLabel = CreateWindowExW(
        0, L"STATIC", L"等级",
        WS_CHILD | WS_VISIBLE | SS_CENTER,
        450, yPos, 350, 30,
        hPage, nullptr, hInst, nullptr
    );

    HWND hGradeValue = CreateWindowExW(
        0, L"STATIC", scores.grade.c_str(),
        WS_CHILD | WS_VISIBLE | SS_CENTER,
        450, yPos + 20, 350, 80,
        hPage, nullptr, hInst, nullptr
    );
    SendMessage(hGradeValue, WM_SETFONT, (WPARAM)hGradeFont, TRUE);

    yPos += 120;

    HWND hDesc = CreateWindowExW(
        0, L"STATIC", scores.description.c_str(),
        WS_CHILD | WS_VISIBLE | SS_CENTER,
        50, yPos, 750, 30,
        hPage, nullptr, hInst, nullptr
    );
    SendMessage(hDesc, WM_SETFONT, (WPARAM)hDescFont, TRUE);

    yPos += 50;
    AddSeparator(hPage, yPos);

    struct ProgressItem {
        const wchar_t* label;
        int value;
        int id;
        COLORREF color;
    };

    ProgressItem items[] = {
        { L"CPU 性能", scores.cpuPercent, IDC_PROGRESS_CPU, RGB(0, 122, 204) },
        { L"GPU 性能", scores.gpuPercent, IDC_PROGRESS_GPU, RGB(0, 153, 0) },
        { L"内存性能", scores.memoryPercent, IDC_PROGRESS_MEM, RGB(204, 102, 0) },
        { L"磁盘性能", scores.diskPercent, IDC_PROGRESS_DISK, RGB(153, 0, 153) }
    };

    for (int i = 0; i < 4; ++i) {
        CreateWindowExW(
            0, L"STATIC", items[i].label,
            WS_CHILD | WS_VISIBLE | SS_LEFT | SS_CENTERIMAGE,
            100, yPos, 100, 25,
            hPage, nullptr, hInst, nullptr
        );

        HWND hProgress = CreateWindowExW(
            0, PROGRESS_CLASS, L"",
            WS_CHILD | WS_VISIBLE | PBS_SMOOTH,
            210, yPos, 450, 25,
            hPage, reinterpret_cast<HMENU>(items[i].id),
            hInst, nullptr
        );
        SendMessage(hProgress, PBM_SETRANGE, 0, MAKELPARAM(0, 100));
        SendMessage(hProgress, PBM_SETPOS, items[i].value, 0);
        SendMessage(hProgress, PBM_SETBARCOLOR, 0, items[i].color);

        std::wostringstream valStr;
        valStr << items[i].value << L" / 100";
        CreateWindowExW(
            0, L"STATIC", valStr.str().c_str(),
            WS_CHILD | WS_VISIBLE | SS_LEFT | SS_CENTERIMAGE,
            670, yPos, 80, 25,
            hPage, nullptr, hInst, nullptr
        );

        yPos += 40;
    }

    yPos += 20;
    AddSeparator(hPage, yPos);

    AddInfoRow(hPage, yPos, L"CPU 分数:", std::to_wstring((int)scores.cpuScore).c_str());
    AddInfoRow(hPage, yPos, L"GPU 分数:", std::to_wstring((int)scores.gpuScore).c_str());
    AddInfoRow(hPage, yPos, L"内存分数:", std::to_wstring((int)scores.memoryScore).c_str());
    AddInfoRow(hPage, yPos, L"磁盘分数:", std::to_wstring((int)scores.diskScore).c_str());

    std::wostringstream totalOss;
    totalOss << std::fixed << std::setprecision(2) << scores.totalScore;
    AddInfoRow(hPage, yPos, L"综合分数:", totalOss.str().c_str());
    AddInfoRow(hPage, yPos, L"性能等级:", scores.grade.c_str());
}
