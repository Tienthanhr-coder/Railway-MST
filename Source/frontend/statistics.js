// ==================================================
// 1. DINH DANG SO LIEU
// ==================================================

function formatNumber(value) {

    return value.toLocaleString("vi-VN");
}

function formatKm(value) {

    return formatNumber(value) + " km";
}

function formatPercent(value) {

    return value.toLocaleString("vi-VN", {

        minimumFractionDigits: 2,

        maximumFractionDigits: 2

    }) + "%";
}


// ==================================================
// 2. TINH TONG TRONG SO BAN DAU
// ==================================================

function calculateOriginalWeight() {

    return edges.reduce(

        (sum, edge) => sum + edge.weight,

        0
    );
}


// ==================================================
// 3. TINH TONG TRONG SO MST
// ==================================================

function calculateMSTWeight() {

    return mstEdges.reduce(

        (sum, edge) => sum + edge.weight,

        0
    );
}


// ==================================================
// 4. DAT LAI THONG KE KHI CHUA CO MST
// ==================================================

function resetAnalysis() {

    $("mstEdgeCount").textContent = "—";

    $("savedWeight").textContent = "—";

    $("removedEdges").textContent = "—";

    $("savedWeightDetail").textContent = "—";

    $("savingPercent").textContent = "—";

    $("mstChartValue").textContent = "—";

    $("mstBar").style.width = "0%";

    $("percentCircle").style.background = "#e2e8f0";

    $("analysisStatus").textContent =

        "Hãy chạy thuật toán Kruskal để xem kết quả.";

    $("resultMessage").textContent =

        "Chưa có kết quả MST hợp lệ.";
}


// ==================================================
// 5. CAP NHAT THONG KE NANG CAO
// ==================================================

function updateAdvancedStatistics() {

    // Tong chieu dai ban dau

    const originalWeight = calculateOriginalWeight();

    $("originalWeight").textContent =

        formatKm(originalWeight);

    $("originalChartValue").textContent =

        formatKm(originalWeight);


    // Bieu do ban dau

    $("originalBar").style.width =

        originalWeight > 0 ? "100%" : "0%";


    // Neu chua tinh MST

    if (!mstCalculated) {

        resetAnalysis();

        return;
    }


    // Tong chieu dai MST

    const mstWeight = calculateMSTWeight();


    // So canh MST

    const mstCount = mstEdges.length;


    // So canh bi loai bo

    const removedCount = edges.length - mstCount;


    // Chieu dai tiet kiem

    const saved = originalWeight - mstWeight;


    // Ty le tiet kiem

    const percent = originalWeight > 0

        ? saved / originalWeight * 100

        : 0;


    // Ty le chieu dai MST so voi ban dau

    const mstPercent = originalWeight > 0

        ? mstWeight / originalWeight * 100

        : 0;


    // Cap nhat cac o thong ke

    $("mstEdgeCount").textContent =

        formatNumber(mstCount);

    $("savedWeight").textContent =

        formatKm(saved);

    $("removedEdges").textContent =

        formatNumber(removedCount) + " tuyến";

    $("savedWeightDetail").textContent =

        formatKm(saved);

    $("savingPercent").textContent =

        originalWeight > 0

            ? formatPercent(percent)

            : "—";


    // Cap nhat bieu do thanh

    $("mstChartValue").textContent =

        formatKm(mstWeight);

    $("mstBar").style.width =

        mstPercent + "%";


    // Cap nhat bieu do tron

    $("percentCircle").style.background =

        `conic-gradient(
            #16a34a 0%,
            #16a34a ${percent}%,
            #e2e8f0 ${percent}%,
            #e2e8f0 100%
        )`;


    // Hien thi ket qua phan tich

    $("analysisStatus").textContent =

        "Đã hoàn thành thuật toán Kruskal.";

    if (originalWeight === 0) {

        $("resultMessage").textContent =

            "Đồ thị chỉ có một ga, không cần tuyến đường.";

    } else {

        $("resultMessage").textContent =

            "Mạng lưới kết nối được toàn bộ " +

            stations.length +

            " ga với tổng chiều dài nhỏ nhất là " +

            formatKm(mstWeight) +

            ". Tiết kiệm " +

            formatPercent(percent) +

            " so với tổng chiều dài các tuyến ban đầu.";
    }
}


// ==================================================
// 6. THEO DOI SU THAY DOI CUA DU LIEU
// ==================================================

const statisticsObserver = new MutationObserver(

    function () {

        updateAdvancedStatistics();
    }
);


// Theo doi so luong ga, so tuyen va ket qua MST

const observedElements = [

    "stationCount",

    "edgeCount",

    "totalWeight"
];

for (const id of observedElements) {

    statisticsObserver.observe($(id), {

        childList: true,

        characterData: true,

        subtree: true
    });
}


// ==================================================
// 7. KHOI TAO THONG KE
// ==================================================

updateAdvancedStatistics();