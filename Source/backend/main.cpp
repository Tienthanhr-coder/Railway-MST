
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

// Luu thong tin mot tuyen duong sat
struct Edge {
    int u;
    int v;
    int weight;
};

// Sap xep cac canh theo trong so tang dan
bool compareEdge(const Edge& a, const Edge& b) {
    return a.weight < b.weight;
}

// Cau truc du lieu DSU
class DSU {
private:
    vector<int> parent;

public:
    DSU(int n) {
        parent.resize(n);

        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    int find(int x) {
        if (parent[x] == x) {
            return x;
        }

        return parent[x] = find(parent[x]);
    }

    bool unite(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);

        if (rootA == rootB) {
            return false;
        }

        parent[rootA] = rootB;
        return true;
    }
};

int main() {
    int n = 5;

    vector<Edge> edges = {
        {0, 1, 10},
        {0, 2, 20},
        {1, 2, 5},
        {1, 3, 15},
        {2, 3, 8},
        {2, 4, 12},
        {3, 4, 6}
    };

    // Buoc 1: Sap xep cac canh
    sort(edges.begin(), edges.end(), compareEdge);

    // Buoc 2: Khoi tao DSU
    DSU dsu(n);

    int totalWeight = 0;
    int selectedEdges = 0;

    cout << "CAC TUYEN DUONG SAT DUOC CHON:\n";

    // Buoc 3: Duyet tung canh
    for (const Edge& e : edges) {

        // Chi chon canh neu khong tao chu trinh
        if (dsu.unite(e.u, e.v)) {
            cout << e.u << " - " << e.v
                 << " : " << e.weight << " km\n";

            totalWeight += e.weight;
            selectedEdges++;

            // Cay khung du n - 1 canh
            if (selectedEdges == n - 1) {
                break;
            }
        }
    }

    if (selectedEdges == n - 1) {
        cout << "Tong chieu dai MST: "
             << totalWeight << " km\n";
    } else {
        cout << "Khong ton tai cay khung vi do thi khong lien thong.\n";
    }

    return 0;
}