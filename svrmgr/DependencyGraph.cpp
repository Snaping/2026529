#include "DependencyGraph.h"
#include <algorithm>
#include <math.h>

CDependencyGraph::CDependencyGraph() : m_selectedNode(-1)
{
}

CDependencyGraph::~CDependencyGraph()
{
}

void CDependencyGraph::SetServices(const std::vector<ServiceInfo>& services)
{
    m_allServices = services;
}

ServiceInfo* CDependencyGraph::FindService(const std::wstring& strName)
{
    for (size_t i = 0; i < m_allServices.size(); i++)
    {
        if (m_allServices[i].strName == strName)
            return &m_allServices[i];
    }
    return NULL;
}

void CDependencyGraph::BuildGraph(const std::wstring& strServiceName)
{
    m_nodes.clear();
    m_edges.clear();
    m_selectedNode = -1;

    if (strServiceName.empty()) return;

    std::map<std::wstring, int> nameToIndex;

    ServiceInfo* pService = FindService(strServiceName);
    if (!pService) return;

    GraphNode node;
    node.strName = pService->strName;
    node.strDisplayName = pService->strDisplayName;
    node.dwStatus = pService->dwStatus;
    node.width = 140;
    node.height = 50;
    node.bSelected = true;
    m_nodes.push_back(node);
    nameToIndex[strServiceName] = 0;

    for (size_t i = 0; i < pService->vecDependencies.size(); i++)
    {
        ServiceInfo* pDep = FindService(pService->vecDependencies[i]);
        if (pDep && nameToIndex.find(pDep->strName) == nameToIndex.end())
        {
            GraphNode depNode;
            depNode.strName = pDep->strName;
            depNode.strDisplayName = pDep->strDisplayName;
            depNode.dwStatus = pDep->dwStatus;
            depNode.width = 140;
            depNode.height = 50;
            depNode.bSelected = false;
            m_nodes.push_back(depNode);
            nameToIndex[pDep->strName] = (int)m_nodes.size() - 1;

            GraphEdge edge;
            edge.from = 0;
            edge.to = (int)m_nodes.size() - 1;
            m_edges.push_back(edge);
        }
    }

    for (size_t i = 0; i < m_allServices.size(); i++)
    {
        const ServiceInfo& info = m_allServices[i];
        for (size_t j = 0; j < info.vecDependencies.size(); j++)
        {
            if (info.vecDependencies[j] == strServiceName &&
                nameToIndex.find(info.strName) == nameToIndex.end())
            {
                GraphNode depNode;
                depNode.strName = info.strName;
                depNode.strDisplayName = info.strDisplayName;
                depNode.dwStatus = info.dwStatus;
                depNode.width = 140;
                depNode.height = 50;
                depNode.bSelected = false;
                m_nodes.push_back(depNode);
                nameToIndex[info.strName] = (int)m_nodes.size() - 1;

                GraphEdge edge;
                edge.from = (int)m_nodes.size() - 1;
                edge.to = 0;
                m_edges.push_back(edge);
            }
        }
    }

    LayoutNodes();
}

void CDependencyGraph::LayoutNodes()
{
    if (m_nodes.empty()) return;

    int centerX = 300;
    int centerY = 200;
    m_nodes[0].x = centerX - m_nodes[0].width / 2;
    m_nodes[0].y = centerY - m_nodes[0].height / 2;

    int depCount = (int)m_nodes.size() - 1;
    if (depCount > 0)
    {
        float radius = 150.0f;
        for (int i = 0; i < depCount; i++)
        {
            float angle = (float)(i * 2 * 3.14159265359f / depCount);
            int x = centerX + (int)(radius * cos(angle)) - m_nodes[i + 1].width / 2;
            int y = centerY + (int)(radius * sin(angle)) - m_nodes[i + 1].height / 2;
            m_nodes[i + 1].x = x;
            m_nodes[i + 1].y = y;
        }
    }
}

void CDependencyGraph::RoundRect(HDC hDC, int x1, int y1, int x2, int y2, int r)
{
    HBRUSH hBrush = (HBRUSH)GetCurrentObject(hDC, OBJ_BRUSH);
    HPEN hPen = (HPEN)GetCurrentObject(hDC, OBJ_PEN);

    LOGPEN lp;
    GetObject(hPen, sizeof(LOGPEN), &lp);
    int penWidth = lp.lopnWidth.x;
    COLORREF penColor = lp.lopnColor;

    HRGN hRgn = CreateRoundRectRgn(x1, y1, x2, y2, r * 2, r * 2);
    FillRgn(hDC, hRgn, hBrush);

    HBRUSH hFrameBrush = CreateSolidBrush(penColor);
    HRGN hInnerRgn = CreateRoundRectRgn(x1 + penWidth, y1 + penWidth, x2 - penWidth, y2 - penWidth, (r - penWidth) * 2, (r - penWidth) * 2);
    CombineRgn(hRgn, hRgn, hInnerRgn, RGN_XOR);
    FillRgn(hDC, hRgn, hFrameBrush);

    DeleteObject(hFrameBrush);
    DeleteObject(hInnerRgn);
    DeleteObject(hRgn);
}

void CDependencyGraph::DrawNode(HDC hDC, const GraphNode& node)
{
    COLORREF color = CServiceManager::GetStatusColor(node.dwStatus);
    HBRUSH hBrush = CreateSolidBrush(color);
    COLORREF borderColor = node.bSelected ? RGB(0, 0, 150) : RGB(100, 100, 100);
    HPEN hPen = CreatePen(PS_SOLID, node.bSelected ? 3 : 1, borderColor);

    HBRUSH hOldBrush = (HBRUSH)SelectObject(hDC, hBrush);
    HPEN hOldPen = (HPEN)SelectObject(hDC, hPen);

    RoundRect(hDC, node.x, node.y, node.x + node.width, node.y + node.height, 8);

    SelectObject(hDC, hOldBrush);
    SelectObject(hDC, hOldPen);
    DeleteObject(hBrush);
    DeleteObject(hPen);

    SetBkMode(hDC, TRANSPARENT);
    SetTextColor(hDC, RGB(255, 255, 255));

    HFONT hFont = CreateFont(16, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_DONTCARE, L"微软雅黑");
    HFONT hOldFont = (HFONT)SelectObject(hDC, hFont);

    RECT textRect = { node.x, node.y + 12, node.x + node.width, node.y + 30 };
    DrawTextW(hDC, node.strDisplayName.c_str(), -1, &textRect,
        DT_CENTER | DT_SINGLELINE | DT_VCENTER | DT_END_ELLIPSIS);

    HFONT hStatusFont = CreateFont(13, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
        DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
        DEFAULT_QUALITY, DEFAULT_PITCH | FF_DONTCARE, L"微软雅黑");
    SelectObject(hDC, hStatusFont);

    RECT statusRect = { node.x, node.y + 30, node.x + node.width, node.y + 45 };
    DrawTextW(hDC, CServiceManager::GetStatusString(node.dwStatus).c_str(), -1, &statusRect,
        DT_CENTER | DT_SINGLELINE | DT_VCENTER);

    SelectObject(hDC, hOldFont);
    DeleteObject(hFont);
    DeleteObject(hStatusFont);
}

void CDependencyGraph::DrawEdge(HDC hDC, const GraphNode& from, const GraphNode& to)
{
    int x1 = from.x + from.width / 2;
    int y1 = from.y + from.height / 2;
    int x2 = to.x + to.width / 2;
    int y2 = to.y + to.height / 2;

    HPEN hPen = CreatePen(PS_SOLID, 2, RGB(100, 100, 200));
    HPEN hOldPen = (HPEN)SelectObject(hDC, hPen);

    MoveToEx(hDC, x1, y1, NULL);
    LineTo(hDC, x2, y2);

    float angle = atan2((float)(y2 - y1), (float)(x2 - x1));
    float arrowSize = 10.0f;

    POINT points[3];
    points[0].x = x2;
    points[0].y = y2;
    points[1].x = x2 - (int)(arrowSize * cos(angle - 3.14159f / 6));
    points[1].y = y2 - (int)(arrowSize * sin(angle - 3.14159f / 6));
    points[2].x = x2 - (int)(arrowSize * cos(angle + 3.14159f / 6));
    points[2].y = y2 - (int)(arrowSize * sin(angle + 3.14159f / 6));

    HBRUSH hBrush = CreateSolidBrush(RGB(100, 100, 200));
    Polygon(hDC, points, 3);

    SelectObject(hDC, hOldPen);
    DeleteObject(hPen);
    DeleteObject(hBrush);
}

void CDependencyGraph::Draw(HDC hDC, const RECT& rc)
{
    HBRUSH hBgBrush = CreateSolidBrush(RGB(245, 245, 250));
    FillRect(hDC, &rc, hBgBrush);
    DeleteObject(hBgBrush);

    for (size_t i = 0; i < m_edges.size(); i++)
    {
        if (m_edges[i].from < (int)m_nodes.size() && m_edges[i].to < (int)m_nodes.size())
        {
            DrawEdge(hDC, m_nodes[m_edges[i].from], m_nodes[m_edges[i].to]);
        }
    }

    for (size_t i = 0; i < m_nodes.size(); i++)
    {
        DrawNode(hDC, m_nodes[i]);
    }

    if (m_nodes.empty())
    {
        SetBkMode(hDC, TRANSPARENT);
        SetTextColor(hDC, RGB(150, 150, 150));

        HFONT hFont = CreateFont(20, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
            DEFAULT_CHARSET, OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS,
            DEFAULT_QUALITY, DEFAULT_PITCH | FF_DONTCARE, L"微软雅黑");
        HFONT hOldFont = (HFONT)SelectObject(hDC, hFont);

        RECT textRect = { rc.left, rc.top + 50, rc.right, rc.top + 100 };
        DrawTextW(hDC, L"选择一个服务查看依赖关系", -1, &textRect,
            DT_CENTER | DT_SINGLELINE | DT_VCENTER);

        SelectObject(hDC, hOldFont);
        DeleteObject(hFont);
    }
}

void CDependencyGraph::OnMouseMove(int x, int y)
{
}

void CDependencyGraph::OnClick(int x, int y)
{
    for (size_t i = 0; i < m_nodes.size(); i++)
    {
        if (x >= m_nodes[i].x && x <= m_nodes[i].x + m_nodes[i].width &&
            y >= m_nodes[i].y && y <= m_nodes[i].y + m_nodes[i].height)
        {
            for (size_t j = 0; j < m_nodes.size(); j++)
                m_nodes[j].bSelected = false;
            m_nodes[i].bSelected = true;
            m_selectedNode = (int)i;
            return;
        }
    }
}

std::wstring CDependencyGraph::GetSelectedService() const
{
    if (m_selectedNode >= 0 && m_selectedNode < (int)m_nodes.size())
        return m_nodes[m_selectedNode].strName;
    return L"";
}
