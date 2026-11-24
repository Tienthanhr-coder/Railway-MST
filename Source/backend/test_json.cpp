
#include <iostream>
#include <vector>
#include <nlohmann/json.hpp>
#include "kruskal.h"

using namespace std;
using json = nlohmann::json;

int main() {

    // Buoc 1: Tao du lieu JSON dau vao
    json input = {
        {"n", 5},
        {"edges", json::array({
            {{"u", 0}, {"v", 1}, {"weight", 10}},
            {{"u", 0}, {"v", 2}, {"weight", 20}},
            {{"u", 1}, {"v", 2}, {"weight", 5}},
            {{"u", 1}, {"v", 3}, {"weight", 15}},
            {{"u", 2}, {"v", 3}, {"weight", 8}},
            {{"u", 2}, {"v", 4}, {"weight", 12}},
            {{"u", 3}, {"v", 4}, {"weight", 6}}
        })}
    };

    // Buoc 2: Doc du lieu tu JSON
    int n = input["n"].get<int>();

    vector<Edge> edges;

    for (const auto& item : input["edges"]) {
        Edge e;

        e.u = item["u"].get<int>();
        e.v = item["v"].get<int>();
        e.weight = item["weight"].get<int>();

        edges.push_back(e);
    }

    // Buoc 3: Goi thuat toan Kruskal
    MSTResult result = kruskal(n, edges);

    // Buoc 4: Tao JSON ket qua
    json output;

    output["isConnected"] = result.isConnected;
    output["totalWeight"] = result.totalWeight;
    output["selectedEdges"] = json::array();

    for (const Edge& e : result.selectedEdges) {
        output["selectedEdges"].push_back({
            {"u", e.u},
            {"v", e.v},
            {"weight", e.weight}
        });
    }

    // Buoc 5: Xuat ket qua JSON
    cout << output.dump(4) << endl;

    return 0;
}