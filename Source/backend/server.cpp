#include <iostream>
#include <vector>
#include <limits>
#include <stdexcept>
#include <utility>

#include <httplib.h>
#include <nlohmann/json.hpp>

#include "kruskal.h"

using namespace std;

using json = nlohmann::json;


// ==================================================
// 1. CHUYEN MOT CANH SANG JSON
// ==================================================

json edgeToJson(const Edge& edge) {

    return {

        {"u", edge.u},

        {"v", edge.v},

        {"weight", edge.weight}
    };
}


// ==================================================
// 2. CHUYEN DANH SACH CANH SANG JSON
// ==================================================

json edgesToJson(const vector<Edge>& edges) {

    json result = json::array();

    for (const Edge& edge : edges) {

        result.push_back(
            edgeToJson(edge)
        );
    }

    return result;
}


// ==================================================
// 3. TRA VE THONG BAO LOI
// ==================================================

void sendError(
    httplib::Response& res,
    int status,
    const string& message
) {

    json output = {

        {"error", message}
    };

    res.status = status;

    res.set_content(

        output.dump(4),

        "application/json"
    );
}


// ==================================================
// 4. DOC SO NGUYEN AN TOAN TU JSON
// ==================================================

int readInt(const json& value) {

    if (!value.is_number_integer()) {

        throw invalid_argument(
            "Gia tri phai la so nguyen."
        );
    }

    if (value.is_number_unsigned()) {

        auto number =
            value.get<unsigned long long>();

        if (
            number >
            static_cast<unsigned long long>(
                numeric_limits<int>::max()
            )
        ) {

            throw invalid_argument(
                "Gia tri vuot gioi han int."
            );
        }

        return static_cast<int>(number);
    }

    auto number = value.get<long long>();

    if (
        number < numeric_limits<int>::min() ||
        number > numeric_limits<int>::max()
    ) {

        throw invalid_argument(
            "Gia tri vuot gioi han int."
        );
    }

    return static_cast<int>(number);
}


// ==================================================
// 5. DOC VA KIEM TRA DU LIEU DO THI
// ==================================================

void readGraph(
    const json& input,
    int& n,
    vector<Edge>& edges,
    bool recordSteps
) {

    if (!input.is_object()) {

        throw invalid_argument(
            "Du lieu JSON khong hop le."
        );
    }


    // DOC SO DINH

    n = readInt(
        input.at("n")
    );

    if (n <= 0) {

        throw invalid_argument(
            "So dinh phai lon hon 0."
        );
    }


    // KIEM TRA DANH SACH CANH

    const json& edgeList =
        input.at("edges");

    if (!edgeList.is_array()) {

        throw invalid_argument(
            "Danh sach canh khong hop le."
        );
    }


    // GIOI HAN KICH THUOC DO THI

    if (
        n > 10000 ||
        edgeList.size() > 100000
    ) {

        throw invalid_argument(
            "Do thi vuot gioi han xu ly."
        );
    }


    // GIOI HAN RIENG CHO CHE DO MO PHONG

    if (
        recordSteps &&
        (
            n > 200 ||
            edgeList.size() > 2000
        )
    ) {

        throw invalid_argument(
            "Che do mo phong chi ho tro "
            "toi da 200 dinh va 2000 canh."
        );
    }


    // DOC CAC CANH

    edges.clear();

    edges.reserve(
        edgeList.size()
    );

    long long totalWeight = 0;

    for (const auto& item : edgeList) {

        Edge edge;

        edge.u = readInt(
            item.at("u")
        );

        edge.v = readInt(
            item.at("v")
        );

        edge.weight = readInt(
            item.at("weight")
        );


        // KIEM TRA DINH VA TRONG SO

        if (
            edge.u < 0 ||
            edge.u >= n ||
            edge.v < 0 ||
            edge.v >= n ||
            edge.u == edge.v ||
            edge.weight < 0
        ) {

            throw invalid_argument(
                "Canh khong hop le."
            );
        }


        // KIEM TRA TRAN SO NGUYEN

        totalWeight += edge.weight;

        if (
            totalWeight >
            numeric_limits<int>::max()
        ) {

            throw overflow_error(
                "Tong trong so vuot gioi han int."
            );
        }

        edges.push_back(edge);
    }
}


// ==================================================
// 6. CHUYEN MOT BUOC KRUSKAL SANG JSON
// ==================================================

json stepToJson(const KruskalStep& step) {

    return {

        {
            "stepNumber",
            step.stepNumber
        },

        {
            "edge",
            edgeToJson(step.edge)
        },

        {
            "componentU",
            step.componentU
        },

        {
            "componentV",
            step.componentV
        },

        {
            "accepted",
            step.accepted
        },

        {
            "totalWeight",
            step.totalWeight
        },

        {
            "selectedCount",
            step.selectedCount
        },

        {
            "componentCount",
            step.componentCount
        },

        {
            "components",
            step.components
        },

        {
            "reason",
            step.accepted
                ? "DIFFERENT_COMPONENTS"
                : "CYCLE"
        }
    };
}


// ==================================================
// 7. HAM XU LY API /mst
// ==================================================

void handleMST(
    const httplib::Request& req,
    httplib::Response& res
) {

    try {

        json input =
            json::parse(req.body);

        int n;

        vector<Edge> edges;


        // DOC DU LIEU

        readGraph(
            input,
            n,
            edges,
            false
        );


        // CHAY KRUSKAL THONG THUONG

        MSTResult result =

            kruskal(
                n,
                std::move(edges)
            );


        // TAO JSON KET QUA

        json output = {

            {
                "isConnected",
                result.isConnected
            },

            {
                "totalWeight",
                result.totalWeight
            },

            {
                "selectedEdges",
                edgesToJson(
                    result.selectedEdges
                )
            }
        };


        // TRA KET QUA VE FRONTEND

        res.set_content(

            output.dump(4),

            "application/json"
        );

    } catch (const json::exception&) {

        sendError(
            res,
            400,
            "JSON khong hop le."
        );

    } catch (const invalid_argument& e) {

        sendError(
            res,
            400,
            e.what()
        );

    } catch (const overflow_error& e) {

        sendError(
            res,
            400,
            e.what()
        );

    } catch (const exception& e) {

        cerr << e.what() << "\n";

        sendError(
            res,
            500,
            "Loi xu ly tu Server."
        );
    }
}


// ==================================================
// 8. HAM XU LY API /mst/steps
// ==================================================

void handleMSTSteps(
    const httplib::Request& req,
    httplib::Response& res
) {

    try {

        json input =
            json::parse(req.body);

        int n;

        vector<Edge> edges;


        // DOC DU LIEU

        readGraph(
            input,
            n,
            edges,
            true
        );


        // CHAY KRUSKAL CO GHI LAI TUNG BUOC

        KruskalTraceResult result =

            kruskalWithSteps(
                n,
                std::move(edges)
            );


        // TAO DANH SACH CAC BUOC

        json steps = json::array();

        for (
            const KruskalStep& step :
            result.steps
        ) {

            steps.push_back(
                stepToJson(step)
            );
        }


        // KHOI TAO CAC THANH PHAN LIEN THONG

        json initialComponents =
            json::array();

        for (int i = 0; i < n; i++) {

            initialComponents.push_back(

                json::array({i})
            );
        }


        // TAO JSON KET QUA

        json output = {

            {
                "vertexCount",
                n
            },

            {
                "edgeCount",
                result.sortedEdges.size()
            },

            {
                "isConnected",
                result.isConnected
            },

            {
                "totalWeight",
                result.totalWeight
            },

            {
                "selectedEdges",
                edgesToJson(
                    result.selectedEdges
                )
            },

            {
                "sortedEdges",
                edgesToJson(
                    result.sortedEdges
                )
            },

            {
                "initialComponents",
                initialComponents
            },

            {
                "stepCount",
                result.steps.size()
            },

            {
                "steps",
                steps
            }
        };


        // TRA KET QUA VE FRONTEND

        res.set_content(

            output.dump(4),

            "application/json"
        );

    } catch (const json::exception&) {

        sendError(
            res,
            400,
            "JSON khong hop le."
        );

    } catch (const invalid_argument& e) {

        sendError(
            res,
            400,
            e.what()
        );

    } catch (const overflow_error& e) {

        sendError(
            res,
            400,
            e.what()
        );

    } catch (const exception& e) {

        cerr << e.what() << "\n";

        sendError(
            res,
            500,
            "Loi xu ly tu Server."
        );
    }
}


// ==================================================
// 9. KHOI TAO HTTP SERVER
// ==================================================

int main() {

    httplib::Server server;


    // GIOI HAN KICH THUOC HTTP REQUEST

    server.set_payload_max_length(
        10 * 1024 * 1024
    );


    // KET NOI THU MUC FRONTEND

    if (!server.set_mount_point(

        "/",

        "./Source/frontend"
    )) {

        cerr
            << "Khong tim thay thu muc frontend.\n";

        return 1;
    }


    // DANG KY API MST THONG THUONG

    server.Post(

        "/mst",

        handleMST
    );


    // DANG KY API MO PHONG KRUSKAL

    server.Post(

        "/mst/steps",

        handleMSTSteps
    );


    // HIEN THI THONG TIN SERVER

    cout << "\n";

    cout << "====================================\n";

    cout << "       RAILWAY MST SERVER\n";

    cout << "====================================\n";

    cout << "URL: http://localhost:8080\n";

    cout << "POST /mst\n";

    cout << "POST /mst/steps\n";

    cout << "====================================\n";


    // KHOI DONG SERVER

    if (!server.listen(

        "127.0.0.1",

        8080
    )) {

        cerr
            << "Khong the khoi dong Server.\n";

        return 1;
    }

    return 0;
}