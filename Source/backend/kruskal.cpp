#include "kruskal.h"
#include "dsu.h"

#include <algorithm>
#include <limits>
#include <stdexcept>
#include <utility>


// ==================================================
// 1. KIEM TRA DU LIEU DO THI
// ==================================================

static void validateGraph(
    int n,
    const std::vector<Edge>& edges
) {

    if (n <= 0) {

        throw std::invalid_argument(
            "So dinh khong hop le."
        );
    }

    long long total = 0;

    for (const Edge& edge : edges) {

        if (
            edge.u < 0 ||
            edge.u >= n ||
            edge.v < 0 ||
            edge.v >= n ||
            edge.weight < 0
        ) {

            throw std::invalid_argument(
                "Canh khong hop le."
            );
        }

        total += edge.weight;

        if (
            total >
            std::numeric_limits<int>::max()
        ) {

            throw std::overflow_error(
                "Tong trong so vuot gioi han int."
            );
        }
    }
}


// ==================================================
// 2. HAM SO SANH CANH
// ==================================================

static bool compareEdges(
    const Edge& a,
    const Edge& b
) {

    if (a.weight != b.weight) {

        return a.weight < b.weight;
    }

    if (a.u != b.u) {

        return a.u < b.u;
    }

    return a.v < b.v;
}


// ==================================================
// 3. KRUSKAL CORE
// ==================================================

static KruskalTraceResult runKruskal(
    int n,
    std::vector<Edge> edges,
    bool recordSteps
) {

    validateGraph(n, edges);

    KruskalTraceResult result;


    // Sap xep cac canh tang dan

    std::sort(
        edges.begin(),
        edges.end(),
        compareEdges
    );


    // Luu danh sach canh da sap xep

    if (recordSteps) {

        result.sortedEdges = edges;
    }


    // Khoi tao DSU

    DSU dsu(n);

    int stepNumber = 0;


    // Duyet cac canh

    for (const Edge& edge : edges) {


        // Dung khi da du n - 1 canh

        if (
            result.selectedEdges.size() ==
            static_cast<std::size_t>(n - 1)
        ) {

            break;
        }


        // Tim goc cua hai dinh

        int rootU = dsu.find(edge.u);

        int rootV = dsu.find(edge.v);


        // Kiem tra va hop nhat

        bool accepted = dsu.unite(
            edge.u,
            edge.v
        );


        // Neu canh duoc chap nhan

        if (accepted) {

            result.selectedEdges.push_back(
                edge
            );

            result.totalWeight += edge.weight;
        }


        // Ghi lai tung buoc neu can

        if (recordSteps) {

            KruskalStep step;

            step.stepNumber = ++stepNumber;

            step.edge = edge;

            step.rootU = rootU;

            step.rootV = rootV;

            step.accepted = accepted;

            step.totalWeight =
                result.totalWeight;

            step.selectedCount =
                static_cast<int>(
                    result.selectedEdges.size()
                );

            step.componentCount =
                dsu.getComponentCount();

            step.components =
                dsu.getComponents();


            // Luu buoc vao ket qua

            result.steps.push_back(
                std::move(step)
            );
        }
    }


    // Kiem tra tinh lien thong

    result.isConnected =

        dsu.getComponentCount() == 1;


    return result;
}


// ==================================================
// 4. KRUSKAL THONG THUONG
// ==================================================

MSTResult kruskal(
    int n,
    std::vector<Edge> edges
) {

    KruskalTraceResult coreResult =

        runKruskal(
            n,
            std::move(edges),
            false
        );

    MSTResult result;

    result.isConnected =
        coreResult.isConnected;

    result.totalWeight =
        coreResult.totalWeight;

    result.selectedEdges =
        std::move(coreResult.selectedEdges);

    return result;
}


// ==================================================
// 5. KRUSKAL CO GHI LAI TUNG BUOC
// ==================================================

KruskalTraceResult kruskalWithSteps(
    int n,
    std::vector<Edge> edges
) {

    return runKruskal(
        n,
        std::move(edges),
        true
    );
}