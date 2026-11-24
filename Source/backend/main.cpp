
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
    int n, m;

    cout << "Nhap so luong ga: ";
    cin >> n;

    cout << "Nhap so luong tuyen duong sat: ";
    cin >> m;

    if (n <= 0 || m < 0) {
        cout << "Du lieu khong hop le.\n";
        return 1;
    }

    vector<Edge> edges;

    for (int i = 0; i < m; i++) {
        Edge e;

        cout << "Nhap tuyen duong thu " << i + 1 << ": ";
        cin >> e.u >> e.v >> e.weight;

        if (!cin || e.u < 0 || e.u >= n ||
            e.v < 0 || e.v >= n || e.weight < 0) {
            cout << "Tuyen duong khong hop le.\n";
            return 1;
        }

        edges.push_back(e);
    }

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