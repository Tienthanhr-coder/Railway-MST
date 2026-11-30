#include <iostream>
#include <vector>
#include "kruskal.h"

using namespace std;


int main() {


    // ==================================================
    // 1. KHOI TAO DO THI
    // ==================================================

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


    // ==================================================
    // 2. CHAY KRUSKAL
    // ==================================================

    KruskalTraceResult result =

        kruskalWithSteps(n, edges);


    // ==================================================
    // 3. HIEN THI CAC CANH DA SAP XEP
    // ==================================================

    cout << "\nDANH SACH CANH DA SAP XEP\n";

    for (const Edge& edge : result.sortedEdges) {

        cout
            << edge.u
            << " - "
            << edge.v
            << " : "
            << edge.weight
            << " km\n";
    }


    // ==================================================
    // 4. HIEN THI TUNG BUOC
    // ==================================================

    cout << "\nCAC BUOC THUC HIEN KRUSKAL\n";

    for (const KruskalStep& step : result.steps) {

        cout << "\nBuoc " << step.stepNumber << "\n";

        cout
            << "Canh: "
            << step.edge.u
            << " - "
            << step.edge.v
            << "\n";

        cout
            << "Trong so: "
            << step.edge.weight
            << " km\n";

        cout
            << "Thành phần U: "
            << step.componentU
            << "\n";

        cout
            << "Thành phần V: "
            << step.componentV
            << "\n";

        cout
            << "Trang thai: "
            << (
                step.accepted
                    ? "CHAP NHAN"
                    : "LOAI BO - TAO CHU TRINH"
            )
            << "\n";

        cout
            << "Tong trong so: "
            << step.totalWeight
            << " km\n";

        cout
            << "So canh da chon: "
            << step.selectedCount
            << "\n";

        cout
            << "So thanh phan lien thong: "
            << step.componentCount
            << "\n";


        // Hien thi cac thanh phan lien thong

        cout << "Cac thanh phan lien thong: ";

        for (const auto& group : step.components) {

            cout << "{ ";

            for (int vertex : group) {

                cout << vertex << " ";
            }

            cout << "} ";
        }

        cout << "\n";
    }


    // ==================================================
    // 5. HIEN THI KET QUA CUOI CUNG
    // ==================================================

    cout << "\nKET QUA CUOI CUNG\n";

    cout
        << "Lien thong: "
        << (
            result.isConnected
                ? "YES"
                : "NO"
        )
        << "\n";

    cout
        << "Tong trong so: "
        << result.totalWeight
        << " km\n";

    cout
        << "So canh duoc chon: "
        << result.selectedEdges.size()
        << "\n";

    return 0;
}