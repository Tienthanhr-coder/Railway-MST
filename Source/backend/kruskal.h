
#ifndef KRUSKAL_H
#define KRUSKAL_H

#include <vector>

// Luu thong tin mot tuyen duong sat
struct Edge {
    int u;
    int v;
    int weight;
};

// Luu ket qua cua thuat toan MST
struct MSTResult {
    std::vector<Edge> selectedEdges;
    long long totalWeight = 0;
    bool isConnected = false;
};

// Khai bao ham Kruskal
MSTResult kruskal(int n, std::vector<Edge> edges);

#endif