#ifndef KRUSKAL_H
#define KRUSKAL_H

#include <vector>


// ==================================================
// 1. CAU TRUC CANH
// ==================================================

struct Edge {

    int u;

    int v;

    int weight;
};


// ==================================================
// 2. KET QUA MST
// ==================================================

struct MSTResult {

    bool isConnected = false;

    int totalWeight = 0;

    std::vector<Edge> selectedEdges;
};


// ==================================================
// 3. THONG TIN MOT BUOC KRUSKAL
// ==================================================

struct KruskalStep {

    int stepNumber = 0;

    Edge edge{};

    int componentU = 0;

    int componentV = 0;

    bool accepted = false;

    int totalWeight = 0;

    int selectedCount = 0;

    int componentCount = 0;

    std::vector<std::vector<int>> components;
};


// ==================================================
// 4. KET QUA KRUSKAL CO MO PHONG
// ==================================================

struct KruskalTraceResult {

    bool isConnected = false;

    int totalWeight = 0;

    std::vector<Edge> selectedEdges;

    std::vector<Edge> sortedEdges;

    std::vector<KruskalStep> steps;
};


// ==================================================
// 5. KHAI BAO HAM KRUSKAL CU
// ==================================================

MSTResult kruskal(
    int n,
    std::vector<Edge> edges
);


// ==================================================
// 6. KHAI BAO HAM KRUSKAL MO PHONG
// ==================================================

KruskalTraceResult kruskalWithSteps(
    int n,
    std::vector<Edge> edges
);


#endif