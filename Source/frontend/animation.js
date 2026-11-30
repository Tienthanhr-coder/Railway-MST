"use strict";

// ==================================================
// 1. KHOI TAO DU LIEU MO PHONG
// ==================================================

let simulationData = null;
let simulationStep = 0;
let simulationTimer = null;
let simulationLoading = false;
let simulationRequestId = 0;
let simulationGraphKey = null;


// ==================================================
// 2. LAY CAC THANH PHAN HTML
// ==================================================

const simUI = {

    panel: $("simulationPanel"),
    state: $("simulationState"),

    start: $("startSimulation"),
    previous: $("previousStep"),
    next: $("nextStep"),
    auto: $("autoPlay"),
    pause: $("pauseSimulation"),
    reset: $("resetSimulation"),

    speed: $("simulationSpeed"),
    speedValue: $("speedValue"),

    progress: $("stepProgress"),
    progressBar: $("simulationProgressBar"),

    selected: $("simulationSelected"),
    weight: $("simulationWeight"),
    components: $("simulationComponents"),
    rejected: $("simulationRejected"),

    explanation: $("stepExplanation"),
    title: $("stepTitle"),
    description: $("stepDescription"),

    componentU: $("componentUValue"),
    componentV: $("componentVValue"),

    groups: $("componentGroups"),
    table: $("sortedEdgesBody")
};


// ==================================================
// 3. LAY TEN GA
// ==================================================

function simulationStationName(id) {

    const station = stations.find(
        item => item.id === id
    );

    return station
        ? station.name || "Ga " + id
        : "Ga " + id;
}


// ==================================================
// 4. NHAN DIEN DO THI HIEN TAI
// ==================================================

function getSimulationGraphKey() {

    return JSON.stringify({

        version: graphVersion,

        stations: stations.map(
            station => station.id
        ),

        edges: edges.map(edge => ({

            u: edge.u,
            v: edge.v,
            weight: edge.weight

        }))
    });
}


// ==================================================
// 5. SO SANH HAI CANH
// ==================================================

function simulationSameEdge(a, b) {

    return sameEdge(a, b) &&
        a.weight === b.weight;
}


// ==================================================
// 6. CAP NHAT TRANG THAI MO PHONG
// ==================================================

function setSimulationState(message, className = "") {

    simUI.state.textContent = message;

    simUI.state.className = "simulation-state";

    if (className) {

        simUI.state.classList.add(className);
    }
}


// ==================================================
// 7. CAP NHAT CAC NUT DIEU KHIEN
// ==================================================

function updateSimulationButtons() {

    const hasData = simulationData !== null;

    const playing = simulationTimer !== null;

    const finished = hasData &&
        simulationStep >= simulationData.stepCount;

    simUI.start.disabled =
        simulationLoading || playing;

    simUI.previous.disabled =
        simulationLoading ||
        !hasData ||
        simulationStep === 0 ||
        playing;

    simUI.next.disabled =
        simulationLoading ||
        !hasData ||
        finished ||
        playing;

    simUI.auto.disabled =
        simulationLoading ||
        !hasData ||
        finished ||
        playing;

    simUI.pause.disabled = !playing;

    simUI.reset.disabled =
        !hasData || simulationLoading;
}


// ==================================================
// 8. DUNG CHAY TU DONG
// ==================================================

function stopSimulationTimer() {

    if (simulationTimer !== null) {

        clearInterval(simulationTimer);

        simulationTimer = null;
    }
}


// ==================================================
// 9. XOA DU LIEU MO PHONG
// ==================================================

function clearSimulation(message = "") {

    stopSimulationTimer();

    simulationRequestId++;

    simulationData = null;

    simulationStep = 0;

    simulationGraphKey = null;

    simulationLoading = false;

    simUI.progress.textContent = "Bước 0/0";

    simUI.progressBar.style.width = "0%";

    simUI.selected.textContent = "0/0";

    simUI.weight.textContent = "0 km";

    simUI.components.textContent = "0";

    simUI.rejected.textContent = "0";

    simUI.componentU.textContent = "—";

    simUI.componentV.textContent = "—";

    simUI.explanation.className =
        "step-explanation";

    simUI.title.textContent =
        "Chưa bắt đầu mô phỏng";

    simUI.description.textContent =
        message ||
        "Hãy tạo hoặc Import đồ thị, " +
        "sau đó nhấn nút Bắt đầu.";

    simUI.groups.replaceChildren();

    const emptyGroup = document.createElement("p");

    emptyGroup.className = "empty-message";

    emptyGroup.textContent = "Chưa có dữ liệu liên thông.";

    simUI.groups.appendChild(emptyGroup);

    simUI.table.replaceChildren();

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = 5;

    cell.className = "empty-message";

    cell.textContent = "Chưa có dữ liệu.";

    row.appendChild(cell);

    simUI.table.appendChild(row);

    setSimulationState("Chưa bắt đầu");

    updateSimulationButtons();
}


// ==================================================
// 10. KIEM TRA DO THI CO THAY DOI KHONG
// ==================================================

function checkSimulationGraph() {

    if (

        simulationGraphKey !== null &&

        simulationGraphKey !== getSimulationGraphKey()

    ) {

        clearSimulation(
            "Đồ thị đã thay đổi. " +
            "Vui lòng bắt đầu mô phỏng lại."
        );

        return false;
    }

    return true;
}


// ==================================================
// 11. KIEM TRA DU LIEU TRA VE TU BACKEND
// ==================================================

function validateSimulationResult(result) {

    if (

        !result ||

        typeof result.isConnected !== "boolean" ||

        !Number.isInteger(result.vertexCount) ||

        result.vertexCount !== stations.length ||

        !Number.isInteger(result.stepCount) ||

        !Array.isArray(result.steps) ||

        !Array.isArray(result.sortedEdges) ||

        !Array.isArray(result.initialComponents) ||

        result.stepCount !== result.steps.length ||

        result.stepCount > result.sortedEdges.length

    ) {

        throw new Error(
            "Dữ liệu mô phỏng từ Backend không hợp lệ."
        );
    }

    for (const step of result.steps) {

        if (

            !step ||

            !step.edge ||

            typeof step.accepted !== "boolean" ||

            !Array.isArray(step.components)

        ) {

            throw new Error(
                "Dữ liệu bước mô phỏng không hợp lệ."
            );
        }
    }
}


// ==================================================
// 12. BAT DAU MO PHONG KRUSKAL
// ==================================================

async function startKruskalSimulation() {

    if (simulationLoading) {

        return;
    }

    if (stations.length === 0) {

        alert("Vui lòng thêm ít nhất một ga.");

        return;
    }

    if (

        stations.length > 200 ||

        edges.length > 2000

    ) {

        alert(
            "Chế độ mô phỏng chỉ hỗ trợ " +
            "tối đa 200 ga và 2000 tuyến đường."
        );

        return;
    }

    if (totalInput() > MAX) {

        alert("Tổng trọng số vượt giới hạn.");

        return;
    }

    clearSimulation();

    // Su dung dung ham cua script.js hien tai

    setMode("none");

    const requestId = ++simulationRequestId;

    simulationGraphKey = getSimulationGraphKey();

    simulationLoading = true;

    setSimulationState(
        "Đang xử lý...",
        "running"
    );

    updateSimulationButtons();

    try {

        const response = await fetch(

            "/mst/steps",

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    n: stations.length,

                    edges: edges
                })
            }
        );

        const result = await response.json();

        if (requestId !== simulationRequestId) {

            return;
        }

        if (!checkSimulationGraph()) {

            return;
        }

        if (!response.ok) {

            throw new Error(

                result.error ||

                "Không thể xử lý dữ liệu."
            );
        }

        validateSimulationResult(result);

        simulationData = result;

        simulationStep = 0;

        simulationLoading = false;

        renderSimulation();

        console.log(
            "Kruskal simulation:",
            simulationData
        );

    } catch (error) {

        if (requestId !== simulationRequestId) {

            return;
        }

        clearSimulation(error.message);

        setSimulationState(
            "Có lỗi",
            "failed"
        );

        // Khoi phuc do thi neu mo phong gap loi

        originalDrawGraph();

        console.error(error);

        alert(
            "Không thể mô phỏng: " +
            error.message
        );

    } finally {

        if (requestId === simulationRequestId) {

            simulationLoading = false;

            updateSimulationButtons();
        }
    }
}


// ==================================================
// 13. LAY BUOC MO PHONG HIEN TAI
// ==================================================

function getCurrentSimulationStep() {

    if (

        simulationData === null ||

        simulationStep === 0

    ) {

        return null;
    }

    return simulationData.steps[
        simulationStep - 1
    ];
}


// ==================================================
// 14. HIEN THI CAC THANH PHAN LIEN THONG
// ==================================================

function renderSimulationGroups(components) {

    simUI.groups.replaceChildren();

    for (const component of components) {

        const group = document.createElement("div");

        group.className = "component-group";

        if (component.length > 1) {

            group.classList.add("merged");
        }

        for (const vertex of component) {

            const node = document.createElement("span");

            node.className = "component-node";

            node.textContent = vertex;

            node.title = simulationStationName(vertex);

            group.appendChild(node);
        }

        simUI.groups.appendChild(group);
    }
}


// ==================================================
// 15. TAO O DU LIEU TRONG BANG
// ==================================================

function appendSimulationCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value;

    row.appendChild(cell);
}


// ==================================================
// 16. HIEN THI DANH SACH CANH DA SAP XEP
// ==================================================

function renderSimulationTable() {

    simUI.table.replaceChildren();

    const finished =
        simulationStep >= simulationData.stepCount;

    simulationData.sortedEdges.forEach(

        (edge, index) => {

            const row = document.createElement("tr");

            let edgeStatus = "Đang chờ";

            if (index < simulationStep) {

                const step = simulationData.steps[index];

                if (step.accepted) {

                    edgeStatus = "Chấp nhận";

                    row.className = "edge-accepted";

                } else {

                    edgeStatus = "Loại bỏ - Chu trình";

                    row.className = "edge-rejected";
                }

            } else if (finished) {

                edgeStatus = "Không cần xét";

                row.className = "edge-skipped";

            } else if (index === simulationStep) {

                edgeStatus = "Tiếp theo";

                row.className = "edge-current";
            }

            appendSimulationCell(
                row,
                index + 1
            );

            appendSimulationCell(
                row,
                simulationStationName(edge.u)
            );

            appendSimulationCell(
                row,
                simulationStationName(edge.v)
            );

            appendSimulationCell(
                row,
                edge.weight + " km"
            );

            appendSimulationCell(
                row,
                edgeStatus
            );

            simUI.table.appendChild(row);
        }
    );
}


// ==================================================
// 17. GIAI THICH TUNG BUOC KRUSKAL
// ==================================================

function renderStepExplanation() {

    const step = getCurrentSimulationStep();

    simUI.explanation.className =
        "step-explanation";

    if (step === null) {

        simUI.title.textContent =
            "Khởi tạo thuật toán Kruskal";

        simUI.description.textContent =
            "Sắp xếp các cạnh theo trọng số tăng dần. " +
            "Ban đầu, mỗi đỉnh là một thành phần liên thông riêng.";

        simUI.componentU.textContent = "—";

        simUI.componentV.textContent = "—";

        return;
    }

    const edge = step.edge;

    const nameU = simulationStationName(edge.u);

    const nameV = simulationStationName(edge.v);

    simUI.componentU.textContent = step.componentU;

    simUI.componentV.textContent = step.componentV;

    if (step.accepted) {

        simUI.explanation.classList.add("accepted");

        simUI.title.textContent =

            "Chấp nhận cạnh " +

            nameU + " – " + nameV +

            " (" + edge.weight + " km)";

        simUI.description.textContent =

            "Thành phần U = " + step.componentU +

            ", Thành phần V = " + step.componentV +

            ". Hai đỉnh thuộc hai tập hợp khác nhau. " +

            "Hợp nhất hai thành phần và thêm cạnh vào cây khung.";

    } else {

        simUI.explanation.classList.add("rejected");

        simUI.title.textContent =

            "Loại bỏ cạnh " +

            nameU + " – " + nameV +

            " (" + edge.weight + " km)";

        simUI.description.textContent =

            "Thành phần U = Thành phần V = " + step.componentU +

            ". Hai đỉnh đã thuộc cùng một tập hợp. " +

            "Nếu thêm cạnh này sẽ tạo thành chu trình.";
    }
}


// ==================================================
// 18. VE ANH BAN DO GOC
// ==================================================

function drawSimulationMap() {

    if (mapImage && mapBounds) {

        ctx.drawImage(

            mapImage,

            mapBounds.x,

            mapBounds.y,

            mapBounds.width,

            mapBounds.height
        );
    }
}


// ==================================================
// 19. VE GA DUONG SAT
// ==================================================

function drawSimulationStation(station) {

    ctx.save();

    ctx.beginPath();

    ctx.arc(

        station.x,

        station.y,

        18,

        0,

        Math.PI * 2
    );

    ctx.fillStyle = "#2563eb";

    ctx.fill();

    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 3;

    ctx.stroke();

    ctx.fillStyle = "#ffffff";

    ctx.font = "bold 16px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText(

        station.id,

        station.x,

        station.y
    );

    ctx.restore();
}


// ==================================================
// 20. VE TEN GA
// ==================================================

function drawSimulationStationLabel(station) {

    ctx.save();

    ctx.font = "bold 14px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    const width = Math.min(

        ctx.measureText(station.name).width,

        canvas.width - 16

    ) + 12;

    const x = Math.max(

        width / 2,

        Math.min(

            canvas.width - width / 2,

            station.x
        )
    );

    const y =

        station.y + 46 > canvas.height

            ? station.y - 34

            : station.y + 34;

    ctx.fillStyle = "#fffffff2";

    ctx.fillRect(

        x - width / 2,

        y - 12,

        width,

        24
    );

    ctx.fillStyle = "#102747";

    ctx.fillText(

        station.name,

        x,

        y,

        width - 12
    );

    ctx.restore();
}


// ==================================================
// 21. VE TUYEN DUONG MO PHONG
// ==================================================

function drawSimulationEdge(edge, color, width, dashed) {

    const u = stations[edge.u];

    const v = stations[edge.v];

    if (!u || !v) {

        return;
    }

    ctx.save();

    ctx.beginPath();

    ctx.moveTo(u.x, u.y);

    ctx.lineTo(v.x, v.y);

    ctx.strokeStyle = color;

    ctx.lineWidth = width;

    ctx.setLineDash(
        dashed ? [8, 6] : []
    );

    ctx.stroke();

    ctx.restore();
}


// ==================================================
// 22. VE TRONG SO CANH
// ==================================================

function drawSimulationWeight(edge, color) {

    ctx.save();

    // Tai su dung ham edgeLabel cua script.js

    const label = edgeLabel(edge);

    ctx.font = "bold 14px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(

        label.x - label.w / 2,

        label.y - 11,

        label.w,

        22
    );

    ctx.fillStyle = color;

    ctx.fillText(

        label.text,

        label.x,

        label.y
    );

    ctx.restore();
}


// ==================================================
// 23. XAC DINH MAU SAC CUA CANH
// ==================================================

function getSimulationEdgeStyle(edge) {

    const processed = simulationData.steps

        .slice(0, simulationStep)

        .find(step =>

            simulationSameEdge(step.edge, edge)
        );

    // Canh da duoc xet

    if (processed) {

        // Canh duoc chap nhan

        if (processed.accepted) {

            return {

                color: "#16a34a",

                width: 5,

                dashed: false
            };
        }

        // Canh bi loai vi tao chu trinh

        return {

            color: "#dc2626",

            width: 4,

            dashed: true
        };
    }

    // Thuat toan da ket thuc

    const finished =
        simulationStep >= simulationData.stepCount;

    if (finished) {

        return {

            color: "#94a3b8",

            width: 2,

            dashed: true
        };
    }

    // Canh sap duoc xet

    const next =
        simulationData.steps[simulationStep];

    if (

        next &&

        simulationSameEdge(next.edge, edge)

    ) {

        return {

            color: "#d97706",

            width: 4,

            dashed: false
        };
    }

    // Canh dang cho

    return {

        color: "#64748b",

        width: 2,

        dashed: false
    };
}


// ==================================================
// 24. VE TOAN BO DO THI MO PHONG
// ==================================================

function drawSimulationGraph() {

    if (simulationData === null) {

        return;
    }

    ctx.save();

    try {

        // Xoa hinh anh cu tren Canvas

        ctx.clearRect(

            0,

            0,

            canvas.width,

            canvas.height
        );

        // Ve lai anh ban do

        drawSimulationMap();

        // Ve cac tuyen duong

        for (const edge of edges) {

            const style = getSimulationEdgeStyle(edge);

            drawSimulationEdge(

                edge,

                style.color,

                style.width,

                style.dashed
            );
        }

        // Ve trong so cac tuyen

        for (const edge of edges) {

            const style = getSimulationEdgeStyle(edge);

            drawSimulationWeight(

                edge,

                style.color
            );
        }

        // Ve cac ga

        for (const station of stations) {

            drawSimulationStation(station);
        }

        // Ve ten ga

        for (const station of stations) {

            drawSimulationStationLabel(station);
        }

    } finally {

        ctx.restore();
    }
}


// ==================================================
// 25. CAP NHAT TOAN BO GIAO DIEN MO PHONG
// ==================================================

function renderSimulation() {

    if (simulationData === null) {

        return;
    }

    if (!checkSimulationGraph()) {

        originalDrawGraph();

        return;
    }

    const step = getCurrentSimulationStep();

    const totalSteps = simulationData.stepCount;

    const requiredEdges =
        simulationData.vertexCount - 1;

    const finished =
        simulationStep >= totalSteps;

    const selectedCount = step

        ? step.selectedCount

        : 0;

    const totalWeight = step

        ? step.totalWeight

        : 0;

    const components = step

        ? step.components

        : simulationData.initialComponents;

    const rejectedCount = simulationData.steps

        .slice(0, simulationStep)

        .filter(item => !item.accepted)

        .length;

    // Tien trinh

    simUI.progress.textContent =

        "Bước " + simulationStep +

        "/" + totalSteps;

    const progressPercent = totalSteps === 0

        ? 100

        : simulationStep / totalSteps * 100;

    simUI.progressBar.style.width =

        progressPercent + "%";

    // Thong ke

    simUI.selected.textContent =

        selectedCount + "/" + requiredEdges;

    simUI.weight.textContent =

        totalWeight + " km";

    simUI.components.textContent =

        components.length;

    simUI.rejected.textContent =

        rejectedCount;

    // Cap nhat thanh phan lien thong va bang du lieu

    renderSimulationGroups(components);

    renderSimulationTable();

    renderStepExplanation();

    // Ve lai do thi

    drawSimulationGraph();

    // Kiem tra trang thai ket thuc

    if (finished) {

        stopSimulationTimer();

        if (simulationData.isConnected) {

            setSimulationState(

                "Hoàn thành",

                "completed"
            );

            simUI.description.textContent +=

                " Thuật toán kết thúc. " +

                "MST có tổng trọng số " +

                simulationData.totalWeight +

                " km.";

        } else {

            setSimulationState(

                "Không liên thông",

                "failed"
            );

            simUI.description.textContent +=

                " Đồ thị không liên thông. " +

                "Không tồn tại cây khung nhỏ nhất. " +

                "Kết quả hiện tại là rừng khung nhỏ nhất.";
        }

    } else if (simulationTimer !== null) {

        setSimulationState(

            "Đang chạy tự động",

            "running"
        );

    } else {

        setSimulationState(

            simulationStep === 0

                ? "Sẵn sàng"

                : "Đang mô phỏng",

            "running"
        );
    }

    updateSimulationButtons();
}


// ==================================================
// 26. BUOC TIEP THEO
// ==================================================

function nextSimulationStep() {

    if (

        simulationData === null ||

        !checkSimulationGraph()

    ) {

        originalDrawGraph();

        return;
    }

    if (simulationStep < simulationData.stepCount) {

        simulationStep++;

        renderSimulation();
    }
}


// ==================================================
// 27. QUAY LAI BUOC TRUOC
// ==================================================

function previousSimulationStep() {

    if (

        simulationData === null ||

        !checkSimulationGraph()

    ) {

        originalDrawGraph();

        return;
    }

    stopSimulationTimer();

    if (simulationStep > 0) {

        simulationStep--;

        renderSimulation();
    }
}


// ==================================================
// 28. CHAY TU DONG
// ==================================================

function autoPlaySimulation() {

    if (

        simulationData === null ||

        !checkSimulationGraph()

    ) {

        originalDrawGraph();

        return;
    }

    if (

        simulationStep >= simulationData.stepCount

    ) {

        return;
    }

    stopSimulationTimer();

    const delay = Number(simUI.speed.value);

    simulationTimer = setInterval(

        nextSimulationStep,

        delay
    );

    setSimulationState(

        "Đang chạy tự động",

        "running"
    );

    updateSimulationButtons();
}


// ==================================================
// 29. TAM DUNG MO PHONG
// ==================================================

function pauseKruskalSimulation() {

    stopSimulationTimer();

    setSimulationState("Tạm dừng");

    updateSimulationButtons();
}


// ==================================================
// 30. LAM LAI TU DAU
// ==================================================

function resetKruskalSimulation() {

    if (

        simulationData === null ||

        !checkSimulationGraph()

    ) {

        originalDrawGraph();

        return;
    }

    stopSimulationTimer();

    simulationStep = 0;

    renderSimulation();
}


// ==================================================
// 31. THAY DOI TOC DO MO PHONG
// ==================================================

function updateSimulationSpeed() {

    const delay = Number(simUI.speed.value);

    simUI.speedValue.textContent =

        (delay / 1000).toFixed(1) +

        " giây/bước";

    if (simulationTimer !== null) {

        autoPlaySimulation();
    }
}

simUI.speed.addEventListener(

    "input",

    updateSimulationSpeed
);


// ==================================================
// 32. DANG KY CAC NUT DIEU KHIEN
// ==================================================

simUI.start.addEventListener(

    "click",

    startKruskalSimulation
);

simUI.next.addEventListener(

    "click",

    nextSimulationStep
);

simUI.previous.addEventListener(

    "click",

    previousSimulationStep
);

simUI.auto.addEventListener(

    "click",

    autoPlaySimulation
);

simUI.pause.addEventListener(

    "click",

    pauseKruskalSimulation
);

simUI.reset.addEventListener(

    "click",

    resetKruskalSimulation
);


// ==================================================
// 33. MO KHU VUC MO PHONG
// ==================================================

$("openSimulation").addEventListener(

    "click",

    () => {

        simUI.panel.scrollIntoView({

            behavior: "smooth",

            block: "start"
        });
    }
);


// ==================================================
// 34. KET NOI VOI HAM VE DO THI GOC
// ==================================================

const originalDrawGraph = drawGraph;

drawGraph = function () {

    // Neu do thi thay doi thi huy mo phong

    if (!checkSimulationGraph()) {

        originalDrawGraph();

        return;
    }

    // Neu dang mo phong thi ve theo buoc hien tai

    if (simulationData !== null) {

        drawSimulationGraph();

        return;
    }

    // Neu khong mo phong thi ve do thi binh thuong

    originalDrawGraph();
};


// ==================================================
// 35. THOAT CHE DO MO PHONG
// ==================================================

function exitKruskalSimulation() {

    if (

        simulationData !== null ||

        simulationLoading

    ) {

        clearSimulation(

            "Đã thoát chế độ mô phỏng."
        );

        originalDrawGraph();
    }
}


// ==================================================
// 36. THOAT MO PHONG KHI CHON CONG CU KHAC
// ==================================================

const simulationExitTools = [

    "loadMap",

    "addStation",

    "addEdge",

    "renameStation",

    "moveStation",

    "editEdge",

    "deleteStation",

    "deleteEdge",

    "clearMap",

    "importData",

    "runMST"
];

for (const toolId of simulationExitTools) {

    const tool = $(toolId);

    if (tool) {

        tool.addEventListener(

            "click",

            exitKruskalSimulation,

            true
        );
    }
}


// ==================================================
// 37. THOAT MO PHONG BANG PHIM ESC
// ==================================================

document.addEventListener(

    "keydown",

    event => {

        if (event.key === "Escape") {

            exitKruskalSimulation();
        }
    }
);


// ==================================================
// 38. KHOI TAO GIAO DIEN
// ==================================================

clearSimulation();

updateSimulationSpeed();