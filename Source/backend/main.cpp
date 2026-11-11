
#include <iostream>
#include <vector>
using namespace std;

struct Edge {
    int u;
    int v;
    int weight;
};

int main() {
    vector<Edge> edges = {
        {0, 1, 10},
        {0, 2, 20},
        {1, 2, 5}
    };

    cout << "RAILWAY MST PROJECT\n";
    cout << "Danh sach cac tuyen duong sat:\n";

    for (const Edge& e : edges) {
        cout << e.u << " - " << e.v
             << " : " << e.weight << " km\n";
    }

    return 0;
}