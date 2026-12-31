#include "kruskal.h"
#include "components.h"

#include <algorithm>
#include <climits>
#include <stdexcept>

using namespace std;


// ==================================================
// 1. KIEM TRA DU LIEU DO THI
// ==================================================

void validateGraph(int n, const vector<Edge>& edges) {

    // Kiem tra so luong dinh

    if (n <= 0) {
        throw invalid_argument("So dinh khong hop le.");
    }

    long long total = 0;
    vector<long long> edgeKeys;
    int edgeCount = (int)edges.size();

    // Kiem tra tung canh cua do thi

    for (int i = 0; i < edgeCount; i++) {

        int u = edges[i].u;
        int v = edges[i].v;
        int weight = edges[i].weight;

        // Kiem tra chi so dinh va trong so

        if (u < 0 || u >= n || v < 0 || v >= n || u == v || weight <= 0) {
            throw invalid_argument("Canh khong hop le.");
        }

        // Cạnh vô hướng (u, v) và (v, u) có cùng mã.
        int a = min(u, v);
        int b = max(u, v);
        edgeKeys.push_back((long long)a * n + b);

        total = total + weight;

        // Kiem tra tong trong so co vuot gioi han int

        if (total > INT_MAX) {
            throw overflow_error("Tong trong so vuot gioi han int.");
        }
    }

    // Sap xep ma canh de phat hien canh trung lap.
    sort(edgeKeys.begin(), edgeKeys.end());
    for (int i = 1; i < edgeCount; i++) {
        if (edgeKeys[i] == edgeKeys[i - 1]) {
            throw invalid_argument("Canh trung lap.");
        }
    }
}


// ==================================================
// 2. HAM SO SANH HAI CANH
// ==================================================

bool compareEdges(Edge a, Edge b) {

    // So sanh trong so

    if (a.weight != b.weight) {
        return a.weight < b.weight;
    }

    // Neu trong so bang nhau, so sanh dinh u

    if (a.u != b.u) {
        return a.u < b.u;
    }

    // Neu dinh u bang nhau, so sanh dinh v

    return a.v < b.v;
}


// ==================================================
// 3. THUC HIEN THUAT TOAN KRUSKAL
// ==================================================

KruskalTraceResult runKruskal(int n, vector<Edge> edges, bool recordSteps) {

    // Buoc 1: Kiem tra du lieu do thi

    validateGraph(n, edges);

    KruskalTraceResult result;


    // Buoc 2: Sap xep cac canh theo trong so tang dan

    sort(edges.begin(), edges.end(), compareEdges);

    // Luu danh sach canh da sap xep neu mo phong

    if (recordSteps == true) {
        result.sortedEdges = edges;
    }


    // Buoc 3: Khoi tao cac thanh phan lien thong

    Components components(n);

    int stepNumber = 0;
    int edgeCount = (int)edges.size();


    // Buoc 4: Lan luot xet cac canh

    for (int i = 0; i < edgeCount; i++) {

        // Dung khi da chon du n - 1 canh

        if ((int)result.selectedEdges.size() == n - 1) {
            break;
        }

        // Lay canh dang xet

        Edge edge = edges[i];

        int u = edge.u;
        int v = edge.v;

        // Lay nhan thanh phan lien thong cua hai dinh

        int componentU = components.find(u);
        int componentV = components.find(v);

        // Kiem tra chu trinh va hop nhat thanh phan

        bool accepted = components.unite(u, v);

        // Neu canh khong tao thanh chu trinh

        if (accepted == true) {

            // Them canh vao cay khung

            result.selectedEdges.push_back(edge);

            // Cong trong so cua canh

            result.totalWeight = result.totalWeight + edge.weight;
        }


        // Buoc 5: Ghi nhan trang thai cua tung buoc

        if (recordSteps == true) {

            KruskalStep step;

            stepNumber++;

            step.stepNumber = stepNumber;

            step.edge = edge;

            step.componentU = componentU;
            step.componentV = componentV;

            step.accepted = accepted;

            step.totalWeight = result.totalWeight;

            step.selectedCount = result.selectedEdges.size();

            step.componentCount = components.getComponentCount();

            step.components = components.getComponents();

            // Them buoc hien tai vao danh sach

            result.steps.push_back(step);
        }
    }


    // Buoc 6: Kiem tra tinh lien thong cua do thi

    if (components.getComponentCount() == 1) {
        result.isConnected = true;
    }
    else {
        result.isConnected = false;
    }


    // Buoc 7: Tra ve ket qua

    return result;
}


// ==================================================
// 4. KRUSKAL THONG THUONG
// ==================================================

MSTResult kruskal(int n, vector<Edge> edges) {

    // Thuc hien Kruskal, khong ghi lai tung buoc

    KruskalTraceResult coreResult = runKruskal(n, edges, false);

    MSTResult result;

    result.isConnected = coreResult.isConnected;
    result.totalWeight = coreResult.totalWeight;
    result.selectedEdges = coreResult.selectedEdges;

    return result;
}


// ==================================================
// 5. KRUSKAL CO GHI LAI TUNG BUOC
// ==================================================

KruskalTraceResult kruskalWithSteps(int n, vector<Edge> edges) {

    // Thuc hien Kruskal va ghi lai tung buoc

    return runKruskal(n, edges, true);
}
