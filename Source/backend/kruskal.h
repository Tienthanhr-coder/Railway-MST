#ifndef KRUSKAL_H
#define KRUSKAL_H

#include <vector>
using namespace std;


// ==================================================
// 1. CAU TRUC CANH
// ==================================================

struct Edge {
    int u;
    int v;
    int weight;
};


// ==================================================
// 2. KET QUA CAY KHUNG NHO NHAT
// ==================================================

struct MSTResult {
    bool isConnected = false;
    int totalWeight = 0;
    vector<Edge> selectedEdges;
};


// ==================================================
// 3. THONG TIN MOT BUOC KRUSKAL
// ==================================================

struct KruskalStep {
    int stepNumber = 0;
    Edge edge;

    int componentU = 0;
    int componentV = 0;

    bool accepted = false;

    int totalWeight = 0;
    int selectedCount = 0;
    int componentCount = 0;

    vector<vector<int>> components;
};


// ==================================================
// 4. KET QUA KRUSKAL CO MO PHONG
// ==================================================

struct KruskalTraceResult {
    bool isConnected = false;
    int totalWeight = 0;

    vector<Edge> selectedEdges;
    vector<Edge> sortedEdges;
    vector<KruskalStep> steps;
};


// ==================================================
// 5. KHAI BAO HAM KRUSKAL THONG THUONG
// ==================================================

MSTResult kruskal(int n, vector<Edge> edges);


// ==================================================
// 6. KHAI BAO HAM KRUSKAL CO MO PHONG
// ==================================================

KruskalTraceResult kruskalWithSteps(int n, vector<Edge> edges);


#endif
