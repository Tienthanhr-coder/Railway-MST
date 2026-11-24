
// ==================================================
// 1. KHOI TAO CANVAS VA DU LIEU
// ==================================================

const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");

let stations = [];
let edges = [];
let mstEdges = [];

let mode = "none";
let selectedStation = null;

let mstCalculated = false;
let graphVersion = 0;
let isCalculating = false;

let mapImage = null;
let mapBounds = null;
let mapLoadVersion = 0;


// ==================================================
// 2. TAO DOI TUONG CHON FILE
// ==================================================

function createFileInput(accept) {

    const input = document.createElement("input");

    input.type = "file";
    input.accept = accept;
    input.style.display = "none";

    document.body.appendChild(input);

    return input;
}

const mapInput = createFileInput(
    "image/png,image/jpeg,image/webp"
);

const jsonInput = createFileInput(
    ".json,application/json"
);


// ==================================================
// 3. HAM DOC FILE VA ANH
// ==================================================

function readImageFile(file) {

    return new Promise(function (resolve, reject) {

        const reader = new FileReader();

        reader.onload = function () {
            resolve(reader.result);
        };

        reader.onerror = function () {
            reject(new Error("Không thể đọc file ảnh."));
        };

        reader.readAsDataURL(file);
    });
}

function loadImage(source) {

    return new Promise(function (resolve, reject) {

        const image = new Image();

        image.onload = function () {
            resolve(image);
        };

        image.onerror = function () {
            reject(new Error("Ảnh bản đồ không hợp lệ."));
        };

        image.src = source;
    });
}


// ==================================================
// 4. XU LY NUT TAI BAN DO
// ==================================================

document.getElementById("loadMap")
    .addEventListener("click", function () {

        mapInput.value = "";
        mapInput.click();
    });

mapInput.addEventListener("change", async function () {

    const file = mapInput.files[0];

    if (!file) {
        return;
    }

    if (!["image/png", "image/jpeg", "image/webp"]
        .includes(file.type)) {

        alert("Vui lòng chọn ảnh PNG, JPG hoặc WebP.");
        return;
    }

    const currentLoad = ++mapLoadVersion;
    const currentVersion = graphVersion;

    try {

        const source = await readImageFile(file);
        const image = await loadImage(source);

        if (currentLoad !== mapLoadVersion ||
            currentVersion !== graphVersion) {
            return;
        }

        if (stations.length > 0 || edges.length > 0) {

            if (!confirm(
                "Thay bản đồ sẽ xóa đồ thị hiện tại. Tiếp tục?"
            )) {
                return;
            }
        }

        mapImage = image;

        stations = [];
        edges = [];

        resetMode();
        calculateMapBounds();
        resetMST();

        drawGraph();
        updateStatistics();

    } catch (error) {

        if (currentLoad === mapLoadVersion) {
            alert(error.message);
        }
    }
});


// ==================================================
// 5. TINH KICH THUOC BAN DO
// ==================================================

function calculateMapBounds() {

    if (mapImage === null) {

        mapBounds = null;
        return;
    }

    const scale = Math.min(
        canvas.width / mapImage.width,
        canvas.height / mapImage.height
    );

    const width = mapImage.width * scale;
    const height = mapImage.height * scale;

    mapBounds = {
        x: (canvas.width - width) / 2,
        y: (canvas.height - height) / 2,
        width: width,
        height: height
    };
}


// ==================================================
// 6. VE ANH BAN DO
// ==================================================

function drawMap() {

    if (mapImage === null || mapBounds === null) {
        return;
    }

    ctx.drawImage(
        mapImage,
        mapBounds.x,
        mapBounds.y,
        mapBounds.width,
        mapBounds.height
    );
}


// ==================================================
// 7. QUAN LY CHE DO THAO TAC
// ==================================================

function resetMode() {

    mode = "none";
    selectedStation = null;

    canvas.style.cursor = "default";
}

document.getElementById("addStation")
    .addEventListener("click", function () {

        mode = "addStation";
        selectedStation = null;

        canvas.style.cursor = "crosshair";

        drawGraph();
    });

document.getElementById("addEdge")
    .addEventListener("click", function () {

        mode = "addEdge";
        selectedStation = null;

        canvas.style.cursor = "pointer";

        drawGraph();
    });


// ==================================================
// 8. XU LY NHAP CHUOT TREN CANVAS
// ==================================================

canvas.addEventListener("click", function (event) {

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left - canvas.clientLeft)
        * canvas.width / canvas.clientWidth;

    const y = (event.clientY - rect.top - canvas.clientTop)
        * canvas.height / canvas.clientHeight;

    if (mode === "addStation") {

        addNewStation(x, y);

    } else if (mode === "addEdge") {

        connectStation(x, y);
    }
});


// ==================================================
// 9. KIEM TRA VI TRI DAT GA
// ==================================================

function isInsideMap(x, y) {

    if (mapBounds === null) {

        return (
            x >= 0 &&
            y >= 0 &&
            x <= canvas.width &&
            y <= canvas.height
        );
    }

    return (
        x >= mapBounds.x &&
        y >= mapBounds.y &&
        x <= mapBounds.x + mapBounds.width &&
        y <= mapBounds.y + mapBounds.height
    );
}


// ==================================================
// 10. THEM GA MOI
// ==================================================

function addNewStation(x, y) {

    if (!isInsideMap(x, y)) {
        return;
    }

    for (const station of stations) {

        const distance = Math.hypot(
            station.x - x,
            station.y - y
        );

        if (distance < 36) {
            return;
        }
    }

    stations.push({
        id: stations.length,
        x: x,
        y: y
    });

    resetMST();

    drawGraph();
    updateStatistics();
}


// ==================================================
// 11. TIM GA TAI VI TRI CHUOT
// ==================================================

function findStation(x, y) {

    for (const station of stations) {

        const distance = Math.hypot(
            station.x - x,
            station.y - y
        );

        if (distance <= 18) {
            return station;
        }
    }

    return null;
}


// ==================================================
// 12. KIEM TRA HAI CANH GIONG NHAU
// ==================================================

function sameEdge(edge1, edge2) {

    return (
        (edge1.u === edge2.u &&
         edge1.v === edge2.v) ||

        (edge1.u === edge2.v &&
         edge1.v === edge2.u)
    );
}


// ==================================================
// 13. NOI HAI GA
// ==================================================

function connectStation(x, y) {

    const station = findStation(x, y);

    if (station === null) {
        return;
    }

    if (selectedStation === null) {

        selectedStation = station;

        drawGraph();
        return;
    }

    if (selectedStation.id === station.id) {

        alert("Không thể nối một ga với chính nó.");
        return;
    }

    const newEdge = {
        u: selectedStation.id,
        v: station.id
    };

    if (edges.some(edge => sameEdge(edge, newEdge))) {

        alert("Tuyến đường này đã tồn tại.");
        return;
    }

    const input = prompt(
        "Nhập chiều dài tuyến đường từ ga " +
        selectedStation.id +
        " đến ga " +
        station.id +
        " (km):"
    );

    if (input === null) {

        selectedStation = null;

        drawGraph();
        return;
    }

    const weight = Number(input);

    if (
        !Number.isSafeInteger(weight) ||
        weight <= 0 ||
        weight > 2147483647
    ) {

        alert("Chiều dài phải là số nguyên dương hợp lệ.");
        return;
    }

    edges.push({
        u: selectedStation.id,
        v: station.id,
        weight: weight
    });

    selectedStation = null;

    resetMST();

    drawGraph();
    updateStatistics();
}


// ==================================================
// 14. VE GA
// ==================================================

function drawStation(station) {

    ctx.beginPath();

    ctx.arc(
        station.x,
        station.y,
        18,
        0,
        Math.PI * 2
    );

    if (
        selectedStation !== null &&
        selectedStation.id === station.id
    ) {

        ctx.fillStyle = "#ea580c";

    } else {

        ctx.fillStyle = "#2563eb";
    }

    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Ve ID
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
        station.id,
        station.x,
        station.y
    );

    // Ve ten ga
    const label = "Ga " + station.id;

    ctx.font = "bold 14px Arial";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;

    ctx.strokeText(
        label,
        station.x,
        station.y + 32
    );

    ctx.fillStyle = "#334155";

    ctx.fillText(
        label,
        station.x,
        station.y + 32
    );
}


// ==================================================
// 15. KIEM TRA CANH THUOC MST
// ==================================================

function isMSTEdge(edge) {

    return mstEdges.some(function (mstEdge) {

        return sameEdge(edge, mstEdge) &&
            edge.weight === mstEdge.weight;
    });
}


// ==================================================
// 16. VE TUYEN DUONG
// ==================================================

function drawEdge(edge) {

    const stationU = stations[edge.u];
    const stationV = stations[edge.v];

    const selected = isMSTEdge(edge);

    ctx.beginPath();

    ctx.moveTo(stationU.x, stationU.y);
    ctx.lineTo(stationV.x, stationV.y);

    if (!mstCalculated) {

        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 3;
        ctx.setLineDash([]);

    } else if (selected) {

        ctx.strokeStyle = "#16a34a";
        ctx.lineWidth = 5;
        ctx.setLineDash([]);

    } else {

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
    }

    ctx.stroke();
    ctx.setLineDash([]);

    // Tinh trung diem
    const midX = (stationU.x + stationV.x) / 2;
    const midY = (stationU.y + stationV.y) / 2;

    const label = edge.weight + " km";

    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textWidth = ctx.measureText(label).width;

    ctx.fillStyle =
        mstCalculated && selected
            ? "#dcfce7"
            : "#ffffff";

    ctx.fillRect(
        midX - textWidth / 2 - 5,
        midY - 22,
        textWidth + 10,
        20
    );

    ctx.fillStyle =
        mstCalculated && selected
            ? "#15803d"
            : "#334155";

    ctx.fillText(
        label,
        midX,
        midY - 12
    );
}


// ==================================================
// 17. VE LAI TOAN BO DO THI
// ==================================================

function drawGraph() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawMap();

    for (const edge of edges) {
        drawEdge(edge);
    }

    for (const station of stations) {
        drawStation(station);
    }
}


// ==================================================
// 18. CAP NHAT THONG KE
// ==================================================

function updateStatistics() {

    document.getElementById("stationCount")
        .textContent = stations.length;

    document.getElementById("edgeCount")
        .textContent = edges.length;
}


// ==================================================
// 19. DAT LAI KET QUA MST
// ==================================================

function resetMST() {

    mstEdges = [];
    mstCalculated = false;

    graphVersion++;

    document.getElementById("totalWeight")
        .textContent = "0 km";
}


// ==================================================
// 20. TIM CAY KHUNG NHO NHAT
// ==================================================

document.getElementById("runMST")
    .addEventListener("click", runMST);

async function runMST() {

    if (isCalculating) {
        return;
    }

    if (stations.length === 0) {

        alert("Vui lòng thêm ga trước.");
        return;
    }

    if (edges.length < stations.length - 1) {

        alert("Không đủ tuyến đường để tạo cây khung.");
        return;
    }

    const totalInputWeight = edges.reduce(
        (sum, edge) => sum + edge.weight,
        0
    );

    if (totalInputWeight > 2147483647) {

        alert("Tổng chiều dài vượt giới hạn xử lý.");
        return;
    }

    const data = {
        n: stations.length,
        edges: edges
    };

    const currentVersion = graphVersion;

    const runButton = document.getElementById("runMST");
    const originalText = runButton.textContent;

    isCalculating = true;

    runButton.disabled = true;
    runButton.textContent = "Đang tính toán...";

    try {

        const response = await fetch("/mst", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (currentVersion !== graphVersion) {
            return;
        }

        if (!response.ok) {

            throw new Error(
                result.error || "Lỗi xử lý từ Server."
            );
        }

        if (!result.isConnected) {

            resetMST();
            drawGraph();

            alert(
                "Đồ thị không liên thông. " +
                "Không tồn tại cây khung nhỏ nhất."
            );

            return;
        }

        mstEdges = result.selectedEdges;
        mstCalculated = true;

        resetMode();

        document.getElementById("totalWeight")
            .textContent = result.totalWeight + " km";

        drawGraph();

        console.log("Ket qua MST:", result);

    } catch (error) {

        if (currentVersion === graphVersion) {

            resetMST();
            drawGraph();

            console.error(error);

            alert(
                "Không thể tính MST: " +
                error.message
            );
        }

    } finally {

        isCalculating = false;

        runButton.disabled = false;
        runButton.textContent = originalText;
    }
}


// ==================================================
// 21. XOA DU LIEU
// ==================================================

document.getElementById("clearMap")
    .addEventListener("click", function () {

        if (!confirm(
            "Bạn có muốn xóa toàn bộ ga và tuyến đường không?"
        )) {
            return;
        }

        mapLoadVersion++;

        stations = [];
        edges = [];

        resetMode();
        resetMST();

        drawGraph();
        updateStatistics();
    });


// ==================================================
// 22. EXPORT JSON
// ==================================================

document.getElementById("exportData")
    .addEventListener("click", exportJSON);

function exportJSON() {

    const projectData = {

        version: 1,

        projectName: "Railway-MST",

        canvasWidth: canvas.width,

        canvasHeight: canvas.height,

        mapImage: mapImage !== null
            ? mapImage.src
            : null,

        stations: stations,

        edges: edges
    };

    // Chuyen Object thanh chuoi JSON
    const jsonText = JSON.stringify(
        projectData,
        null,
        4
    );

    // Tao file JSON
    const blob = new Blob(
        [jsonText],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    // Tao lien ket tai file
    const link = document.createElement("a");

    link.href = url;
    link.download = "railway-map.json";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(function () {
        URL.revokeObjectURL(url);
    }, 1000);
}


// ==================================================
// 23. KIEM TRA DU LIEU JSON
// ==================================================

function validateProject(data) {

    if (!data || typeof data !== "object") {

        throw new Error("File JSON không hợp lệ.");
    }

    if (data.version !== 1 ||
        data.projectName !== "Railway-MST") {

        throw new Error("Định dạng đồ án không được hỗ trợ.");
    }

    if (
        data.canvasWidth !== canvas.width ||
        data.canvasHeight !== canvas.height
    ) {

        throw new Error("Kích thước Canvas không tương thích.");
    }

    if (
        !Array.isArray(data.stations) ||
        !Array.isArray(data.edges)
    ) {

        throw new Error("Thiếu danh sách ga hoặc tuyến đường.");
    }

    // Kiem tra anh ban do
    if (data.mapImage !== null) {

        if (
            typeof data.mapImage !== "string" ||
            !/^data:image\/(png|jpeg|webp);base64,/i
                .test(data.mapImage)
        ) {

            throw new Error("Dữ liệu ảnh không hợp lệ.");
        }
    }

    // Kiem tra cac ga
    for (let i = 0; i < data.stations.length; i++) {

        const station = data.stations[i];

        if (
            !station ||
            station.id !== i ||
            !Number.isFinite(station.x) ||
            !Number.isFinite(station.y) ||
            station.x < 0 ||
            station.y < 0 ||
            station.x > canvas.width ||
            station.y > canvas.height
        ) {

            throw new Error("Dữ liệu ga không hợp lệ.");
        }
    }

    // Kiem tra cac tuyen duong
    const edgeKeys = new Set();

    let totalWeight = 0;

    for (const edge of data.edges) {

        if (
            !edge ||
            !Number.isInteger(edge.u) ||
            !Number.isInteger(edge.v) ||
            !Number.isSafeInteger(edge.weight) ||
            edge.u < 0 ||
            edge.v < 0 ||
            edge.u >= data.stations.length ||
            edge.v >= data.stations.length ||
            edge.u === edge.v ||
            edge.weight <= 0 ||
            edge.weight > 2147483647
        ) {

            throw new Error("Dữ liệu tuyến đường không hợp lệ.");
        }

        const key =
            Math.min(edge.u, edge.v) + "-" +
            Math.max(edge.u, edge.v);

        if (edgeKeys.has(key)) {

            throw new Error("File chứa tuyến đường trùng lặp.");
        }

        edgeKeys.add(key);

        totalWeight += edge.weight;

        if (totalWeight > 2147483647) {

            throw new Error("Tổng chiều dài vượt giới hạn xử lý.");
        }
    }
}


// ==================================================
// 24. IMPORT JSON
// ==================================================

document.getElementById("importData")
    .addEventListener("click", function () {

        jsonInput.value = "";
        jsonInput.click();
    });

jsonInput.addEventListener("change", async function () {

    const file = jsonInput.files[0];

    if (!file) {
        return;
    }

    const currentLoad = ++mapLoadVersion;
    const currentVersion = graphVersion;

    try {

        // Doc noi dung file
        const jsonText = await file.text();

        // Chuyen JSON thanh Object
        const data = JSON.parse(jsonText);

        // Kiem tra du lieu
        validateProject(data);

        // Khoi phuc anh ban do
        let importedImage = null;

        if (data.mapImage !== null) {

            importedImage = await loadImage(
                data.mapImage
            );
        }

        if (currentLoad !== mapLoadVersion ||
            currentVersion !== graphVersion) {
            return;
        }

        // Kiem tra toa do ga tren anh
        if (importedImage !== null) {

            const scale = Math.min(
                canvas.width / importedImage.width,
                canvas.height / importedImage.height
            );

            const width = importedImage.width * scale;
            const height = importedImage.height * scale;

            const x = (canvas.width - width) / 2;
            const y = (canvas.height - height) / 2;

            for (const station of data.stations) {

                if (
                    station.x < x - 0.001 ||
                    station.y < y - 0.001 ||
                    station.x > x + width + 0.001 ||
                    station.y > y + height + 0.001
                ) {

                    throw new Error(
                        "Có ga nằm ngoài vùng bản đồ."
                    );
                }
            }
        }

        // Xac nhan thay the du lieu hien tai
        if (
            stations.length > 0 ||
            edges.length > 0 ||
            mapImage !== null
        ) {

            if (!confirm(
                "Bạn có muốn thay thế dữ liệu hiện tại không?"
            )) {
                return;
            }
        }

        // Khoi phuc du lieu do thi
        stations = data.stations;
        edges = data.edges;
        mapImage = importedImage;

        resetMode();

        calculateMapBounds();
        resetMST();

        drawGraph();
        updateStatistics();

        alert("Import dữ liệu thành công!");

    } catch (error) {

        if (currentLoad === mapLoadVersion &&
            currentVersion === graphVersion) {

            console.error(error);

            alert(
                "Không thể Import JSON: " +
                error.message
            );
        }
    }
});


// ==================================================
// 25. KHOI TAO GIAO DIEN
// ==================================================

drawGraph();
updateStatistics();