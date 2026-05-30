#pragma once
#include "ServiceManager.h"
#include <vector>
#include <map>

struct GraphNode
{
    std::wstring strName;
    std::wstring strDisplayName;
    int x, y;
    int width, height;
    DWORD dwStatus;
    bool bSelected;
};

struct GraphEdge
{
    int from, to;
};

class CDependencyGraph
{
public:
    CDependencyGraph();
    ~CDependencyGraph();

    void SetServices(const std::vector<ServiceInfo>& services);
    void BuildGraph(const std::wstring& strServiceName);
    void Draw(HDC hDC, const RECT& rc);
    void OnMouseMove(int x, int y);
    void OnClick(int x, int y);
    std::wstring GetSelectedService() const;

private:
    std::vector<ServiceInfo> m_allServices;
    std::vector<GraphNode> m_nodes;
    std::vector<GraphEdge> m_edges;
    int m_selectedNode;

    void LayoutNodes();
    ServiceInfo* FindService(const std::wstring& strName);
    void DrawNode(HDC hDC, const GraphNode& node);
    void DrawEdge(HDC hDC, const GraphNode& from, const GraphNode& to);
    void RoundRect(HDC hDC, int x1, int y1, int x2, int y2, int r);
};
