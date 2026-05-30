#pragma once

#include <windows.h>
#include <commctrl.h>
#include <string>
#include <vector>
#include <mutex>
#include "SerialPort.h"
#include "resource.h"

struct AppConfig {
    bool hexSend = false;
    bool hexRecv = false;
    bool showTimestamp = false;
    bool autoScroll = true;
};

class MainWindow {
public:
    MainWindow();
    ~MainWindow();

    bool Create(HINSTANCE hInstance);
    void Show(int nCmdShow);

    static LRESULT CALLBACK WindowProc(HWND hwnd, UINT uMsg, WPARAM wParam, LPARAM lParam);

private:
    LRESULT HandleMessage(UINT uMsg, WPARAM wParam, LPARAM lParam);

    void OnCreate();
    void OnSize(WPARAM wParam, int width, int height);
    void OnCommand(WPARAM wParam, LPARAM lParam);
    void OnPaint();
    void OnDrawItem(DRAWITEMSTRUCT* dis);
    void OnClose();
    void OnDestroy();
    HBRUSH OnCtlColor(HDC hdc, HWND hwnd, int ctrlType);

    void DrawButton(DRAWITEMSTRUCT* dis);
    void DrawCheckBox(DRAWITEMSTRUCT* dis);

    void CreateControls();
    void RefreshPortList();
    void OpenPort();
    void ClosePort();
    void SendData();
    void SendFile();
    void ClearReceive();
    void ClearSend();
    void SaveReceive();

    void AppendReceiveData(const BYTE* data, DWORD size);
    void OnSerialError(const std::wstring& error);

    std::wstring BytesToHexString(const BYTE* data, DWORD size);
    std::vector<BYTE> HexStringToBytes(const std::wstring& hexStr);
    std::wstring GetTimestamp();

    void UpdateStatusBar(const std::wstring& text);
    void UpdateUIState();

    void LayoutControls(int width, int height);

private:
    HWND m_hwnd;
    HINSTANCE m_hInstance;

    HWND m_hLabelPort;
    HWND m_hLabelBaud;
    HWND m_hLabelData;
    HWND m_hLabelStop;
    HWND m_hLabelParity;
    HWND m_hComboPort;
    HWND m_hComboBaudRate;
    HWND m_hComboDataBits;
    HWND m_hComboStopBits;
    HWND m_hComboParity;
    HWND m_hBtnOpen;
    HWND m_hBtnClose;
    HWND m_hBtnRefresh;
    HWND m_hEditSend;
    HWND m_hEditRecv;
    HWND m_hBtnSend;
    HWND m_hBtnClearRecv;
    HWND m_hBtnClearSend;
    HWND m_hBtnSaveRecv;
    HWND m_hBtnSendFile;
    HWND m_hChkHexSend;
    HWND m_hChkHexRecv;
    HWND m_hChkTimestamp;
    HWND m_hChkAutoScroll;
    HWND m_hStatusBar;
    HWND m_hLabelRecv;
    HWND m_hLabelSend;

    SerialPort m_serial;
    AppConfig m_config;
    std::wstring m_receiveBuffer;
    std::mutex m_mutex;

    COLORREF m_crBg;
    COLORREF m_crFg;
    COLORREF m_crSend;
    COLORREF m_crRecv;
    COLORREF m_crBtnBg;
    COLORREF m_crBtnBgHover;
    COLORREF m_crBtnBorder;
    COLORREF m_crBtnTextDisabled;
    HBRUSH m_hBgBrush;

    int m_nConfigBarH;
    int m_nRightPanelW;
};
