
#include <iostream>
#include <vector>
#include <httplib.h>
#include <nlohmann/json.hpp>
#include "kruskal.h"

using namespace std;
using json = nlohmann::json;

int main() {

    httplib::Server server;

    // API kiem tra Server
    if (!server.set_mount_point("/", "./Source/frontend")) {
        cerr << "Khong tim thay thu muc frontend.\n";
        return 1;
    }

    // API tinh cay khung nho nhat
    server.Post("/mst", [](const httplib::Request& req,
                           httplib::Response& res) {

        try {

            // Buoc 1: Doc JSON tu Request
            json input = json::parse(req.body);

            int n = input.at("n").get<int>();

            vector<Edge> edges;

            // Kiem tra so luong ga
            if (n <= 0 || !input.at("edges").is_array()) {
                res.status = 400;

                res.set_content(
                    R"({"error":"Du lieu khong hop le"})",
                    "application/json"
                );

                return;
            }

            // Buoc 2: Chuyen JSON thanh vector<Edge>
            for (const auto& item : input["edges"]) {

                Edge e;

                e.u = item.at("u").get<int>();
                e.v = item.at("v").get<int>();
                e.weight = item.at("weight").get<int>();

                // Kiem tra tuyen duong
                if (e.u < 0 || e.u >= n ||
                    e.v < 0 || e.v >= n ||
                    e.weight < 0) {

                    res.status = 400;

                    res.set_content(
                        R"({"error":"Tuyen duong khong hop le"})",
                        "application/json"
                    );

                    return;
                }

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

            // Buoc 5: Tra ket qua ve Frontend
            res.set_content(
                output.dump(4),
                "application/json"
            );

        } catch (const json::exception&) {

            res.status = 400;

            res.set_content(
                R"({"error":"JSON khong hop le"})",
                "application/json"
            );
        }
    });

    cout << "Server dang chay tai http://localhost:8080\n";

    if (!server.listen("127.0.0.1", 8080)) {
        cerr << "Khong the khoi dong Server.\n";
        return 1;
    }

    return 0;
}