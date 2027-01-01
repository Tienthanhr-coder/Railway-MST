#include <iostream>
#include <vector>
#include <exception>
#include "kruskal.h"

using namespace std;

int main() {
    int n, m;

    cout << "Nhap so luong ga: ";
    if (!(cin >> n) || n <= 0 || n > 10000) {
        cout << "So luong ga khong hop le.\n";
        return 1;
    }

    cout << "Nhap so luong tuyen duong sat: ";
    if (!(cin >> m) || m < 0 || m > 100000) {
        cout << "So luong tuyen duong khong hop le.\n";
        return 1;
    }

    vector<Edge> edges;

    // Nhap danh sach cac canh
    for (int i = 0; i < m; i++) {
        Edge e;

        cout << "Nhap tuyen duong thu " << i + 1 << ": ";
        cin >> e.u >> e.v >> e.weight;

        if (!cin || e.u < 0 || e.u >= n ||
            e.v < 0 || e.v >= n || e.u == e.v || e.weight <= 0) {
            cout << "Tuyen duong khong hop le.\n";
            return 1;
        }

        edges.push_back(e);
    }

    // Goi thuat toan Kruskal
    MSTResult result;
    try {
        result = kruskal(n, edges);
    } catch (const exception& e) {
        cout << "Loi: " << e.what() << "\n";
        return 1;
    }

    // Xuat ket qua
    cout << "CAC TUYEN DUONG SAT DUOC CHON:\n";

    for (int i = 0; i < (int)result.selectedEdges.size(); i++) {
        Edge e = result.selectedEdges[i];
        cout << e.u << " - " << e.v
             << " : " << e.weight << " km\n";
    }

    if (result.isConnected) {
        cout << "Tong chieu dai MST: "
             << result.totalWeight << " km\n";
    } else {
        cout << "Khong ton tai cay khung vi do thi khong lien thong.\n";
    }

    return 0;
}
