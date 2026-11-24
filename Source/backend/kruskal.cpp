
#include "kruskal.h"
#include "dsu.h"
#include <algorithm>

// Sap xep cac canh theo trong so tang dan
bool compareEdge(const Edge& a, const Edge& b) {
    return a.weight < b.weight;
}

MSTResult kruskal(int n, std::vector<Edge> edges) {

    MSTResult result;

    if (n <= 0) {
        return result;
    }

    // Buoc 1: Sap xep cac canh
    std::sort(edges.begin(), edges.end(), compareEdge);

    // Buoc 2: Khoi tao DSU
    DSU dsu(n);

    // Buoc 3: Duyet tung canh
    for (const Edge& e : edges) {

        // Chi chon canh neu khong tao chu trinh
        if (dsu.unite(e.u, e.v)) {

            result.selectedEdges.push_back(e);
            result.totalWeight += e.weight;

            // Cay khung du n - 1 canh
            if (static_cast<int>(result.selectedEdges.size()) == n - 1) {
                break;
            }
        }
    }

    // Buoc 4: Kiem tra tinh lien thong
    result.isConnected =
        (static_cast<int>(result.selectedEdges.size()) == n - 1);

    return result;
}