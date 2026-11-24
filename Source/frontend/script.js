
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
// 2. QUAN LY CONG CU VA HUONG DAN
// ==================================================

function setStatus(message) {

    document.getElementById("toolStatus")
        .textContent = message;
}

function setMode(newMode) {

    mode = newMode;
    selectedStation = null;

    const tools = [
        "addStation",
        "addEdge",
        "renameStation"
    ];

    for (const tool of tools) {

        document.getElementById(tool)
            .classList.toggle("active", tool === mode);
    }

    switch (mode) {

        case "addStation":

            canvas.style.cursor = "crosshair";

            setStatus(
                "Nhấp vào bản đồ để tạo ga mới."
            );

            break;

        case "addEdge":

            canvas.style.cursor = "pointer";

            setStatus(
                "Chọn ga thứ nhất để tạo tuyến đường."
            );

            break;

        case "renameStation":

            canvas.style.cursor = "pointer";

            setStatus(
                "Nhấp vào ga mà bạn muốn đổi tên."
            );

            break;

        default:

            canvas.style.cursor = "default";

            setStatus(
                "Chọn công cụ để bắt đầu."
            );

            break;
    }

    drawGraph();
}

function resetMode() {

    setMode("none");
}


// ==================================================
// 3. TAO DOI TUONG CHON FILE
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
// 4. DOC FILE ANH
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
// 5. TAI BAN DO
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

        if (
            currentLoad !== mapLoadVersion ||
            currentVersion !== graphVersion
        ) {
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

        calculateMapBounds();
        resetMST();
        resetMode();

        drawGraph();
        updateStatistics();

        setStatus("Đã tải bản đồ thành công.");

    } catch (error) {

        if (currentLoad === mapLoadVersion) {
            alert(error.message);
        }
    }
});


// ==================================================
// 6. TINH KICH THUOC BAN DO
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
// 7. XU LY CAC NUT CONG CU
// ==================================================

document.getElementById("addStation")
    .addEventListener("click", function () {

        setMode("addStation");
    });

document.getElementById("addEdge")
    .addEventListener("click", function () {

        setMode("addEdge");
    });

document.getElementById("renameStation")
    .addEventListener("click", function () {

        setMode("renameStation");
    });


// ==================================================
// 8. XU LY NHAP CHUOT
// ==================================================

canvas.addEventListener("click", function (event) {

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left - canvas.clientLeft)
        * canvas.width / canvas.clientWidth;

    const y = (event.clientY - rect.top - canvas.clientTop)
        * canvas.height / canvas.clientHeight;

    switch (mode) {

        case "addStation":

            addNewStation(x, y);
            break;

        case "addEdge":

            connectStation(x, y);
            break;

        case "renameStation":

            renameStation(x, y);
            break;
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
// 10. KIEM TRA TEN GA
// ==================================================

function normalizeStationName(name, id) {

    if (typeof name !== "string") {
        return "Ga " + id;
    }

    const value = name.trim();

    if (value === "") {
        return "Ga " + id;
    }

    return value.slice(0, 60);
}


// ==================================================
// 11. THEM GA MOI
// ==================================================

function addNewStation(x, y) {

    if (!isInsideMap(x, y)) {

        setStatus(
            "Vui lòng đặt ga bên trong bản đồ."
        );

        return;
    }

    for (const station of stations) {

        const distance = Math.hypot(
            station.x - x,
            station.y - y
        );

        if (distance < 36) {

            setStatus(
                "Vị trí này quá gần một ga đã tồn tại."
            );

            return;
        }
    }

    const id = stations.length;

    const input = prompt(
        "Nhập tên ga đường sắt:",
        "Ga " + id
    );

    if (input === null) {
        return;
    }

    const name = normalizeStationName(input, id);

    const station = {

        id: id,

        name: name,

        x: x,

        y: y
    };

    stations.push(station);

    resetMST();

    drawGraph();
    updateStatistics();

    setStatus(
        "Đã thêm ga " + name +
        ". Nhấp vào bản đồ để thêm ga tiếp theo."
    );
}


// ==================================================
// 12. TIM GA TAI VI TRI CHUOT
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
// 13. DOI TEN GA
// ==================================================

function renameStation(x, y) {

    const station = findStation(x, y);

    if (station === null) {

        setStatus("Vui lòng nhấp vào một ga.");

        return;
    }

    const input = prompt(

        "Nhập tên mới cho ga:",

        station.name
    );

    if (input === null) {
        return;
    }

    const oldName = station.name;

    station.name = normalizeStationName(
        input,
        station.id
    );

    // Thay doi ten khong lam thay doi MST
    graphVersion++;

    drawGraph();

    setStatus(

        "Đã đổi tên " +

        oldName +

        " thành " +

        station.name + "."
    );
}


// ==================================================
// 14. KIEM TRA HAI CANH GIONG NHAU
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
// 15. NOI HAI GA
// ==================================================

function connectStation(x, y) {

    const station = findStation(x, y);

    if (station === null) {
        return;
    }

    // Chon ga thu nhat
    if (selectedStation === null) {

        selectedStation = station;

        setStatus(

            "Đã chọn " +

            station.name +

            ". Hãy chọn ga thứ hai."
        );

        drawGraph();

        return;
    }

    // Khong noi ga voi chinh no
    if (selectedStation.id === station.id) {

        alert("Không thể nối một ga với chính nó.");

        return;
    }

    const newEdge = {

        u: selectedStation.id,

        v: station.id
    };

    // Kiem tra canh trung lap
    if (edges.some(edge => sameEdge(edge, newEdge))) {

        alert("Tuyến đường này đã tồn tại.");

        return;
    }

    const input = prompt(

        "Nhập chiều dài tuyến đường từ " +

        selectedStation.name +

        " đến " +

        station.name +

        " (km):"
    );

    if (input === null) {

        selectedStation = null;

        setStatus("Chọn ga thứ nhất.");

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

    setStatus(

        "Đã tạo tuyến đường " +

        weight +

        " km. Chọn ga để tạo tuyến tiếp theo."
    );
}


// ==================================================
// 16. VE GA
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

    // Ve ID ga
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(

        station.id,

        station.x,

        station.y
    );
}


// ==================================================
// 17. VE TEN GA
// ==================================================

function drawStationLabel(station) {

    const label = station.name;

    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textWidth = Math.min(
        ctx.measureText(label).width,
        canvas.width - 16
    );

    const boxWidth = textWidth + 12;
    const boxHeight = 24;

    // Gioi han nhan trong Canvas
    const labelX = Math.max(

        boxWidth / 2,

        Math.min(
            canvas.width - boxWidth / 2,
            station.x
        )
    );

    let labelY = station.y + 34;

    // Neu gan mep duoi thi ve ten o phia tren
    if (labelY + boxHeight / 2 > canvas.height) {

        labelY = station.y - 34;
    }

    // Nen trang
    ctx.fillStyle = "#fffffff2";

    ctx.fillRect(

        labelX - boxWidth / 2,

        labelY - boxHeight / 2,

        boxWidth,

        boxHeight
    );

    // Ten ga
    ctx.fillStyle = "#102747";

    ctx.fillText(

        label,

        labelX,

        labelY,

        textWidth
    );
}


// ==================================================
// 18. KIEM TRA CANH THUOC MST
// ==================================================

function isMSTEdge(edge) {

    return mstEdges.some(function (mstEdge) {

        return sameEdge(edge, mstEdge) &&

            edge.weight === mstEdge.weight;
    });
}


// ==================================================
// 19. VE TUYEN DUONG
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
}


// ==================================================
// 20. VE TRONG SO TUYEN DUONG
// ==================================================

function drawEdgeLabel(edge) {

    const stationU = stations[edge.u];
    const stationV = stations[edge.v];

    const selected = isMSTEdge(edge);

    const dx = stationV.x - stationU.x;
    const dy = stationV.y - stationU.y;

    const length = Math.hypot(dx, dy);

    const midX = (stationU.x + stationV.x) / 2;
    const midY = (stationU.y + stationV.y) / 2;

    // Dich nhan vuong goc voi tuyen duong
    const offset = 17;

    let labelX = midX;
    let labelY = midY;

    if (length > 0) {

        labelX += (-dy / length) * offset;
        labelY += (dx / length) * offset;
    }

    const label = edge.weight + " km";

    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textWidth = ctx.measureText(label).width;

    const boxWidth = textWidth + 12;

    labelX = Math.max(

        boxWidth / 2,

        Math.min(
            canvas.width - boxWidth / 2,
            labelX
        )
    );

    labelY = Math.max(

        11,

        Math.min(canvas.height - 11, labelY)
    );

    ctx.fillStyle =

        mstCalculated && selected

            ? "#dcfce7"

            : "#ffffff";

    ctx.fillRect(

        labelX - boxWidth / 2,

        labelY - 11,

        boxWidth,

        22
    );

    ctx.fillStyle =

        mstCalculated && selected

            ? "#15803d"

            : "#334155";

    ctx.fillText(

        label,

        labelX,

        labelY
    );
}


// ==================================================
// 21. VE LAI TOAN BO DO THI
// ==================================================

function drawGraph() {

    ctx.clearRect(

        0,

        0,

        canvas.width,

        canvas.height
    );

    // Lop 1: Ban do
    drawMap();

    // Lop 2: Tuyen duong
    for (const edge of edges) {

        drawEdge(edge);
    }

    // Lop 3: Trong so
    for (const edge of edges) {

        drawEdgeLabel(edge);
    }

    // Lop 4: Ga
    for (const station of stations) {

        drawStation(station);
    }

    // Lop 5: Ten ga
    for (const station of stations) {

        drawStationLabel(station);
    }
}


// ==================================================
// 22. CAP NHAT THONG KE
// ==================================================

function updateStatistics() {

    document.getElementById("stationCount")
        .textContent = stations.length;

    document.getElementById("edgeCount")
        .textContent = edges.length;
}


// ==================================================
// 23. DAT LAI KET QUA MST
// ==================================================

function resetMST() {

    mstEdges = [];

    mstCalculated = false;

    graphVersion++;

    document.getElementById("totalWeight")
        .textContent = "0 km";
}


// ==================================================
// 24. TIM CAY KHUNG NHO NHAT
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

    setStatus("Đang chạy thuật toán Kruskal...");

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

            setStatus("Đồ thị không liên thông.");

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

        setStatus(

            "Đã tìm thấy MST gồm " +

            mstEdges.length +

            " tuyến đường, tổng chiều dài " +

            result.totalWeight +

            " km."
        );

        console.log("Ket qua MST:", result);

    } catch (error) {

        if (currentVersion === graphVersion) {

            resetMST();

            drawGraph();

            console.error(error);

            setStatus("Không thể tính MST.");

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
// 25. XOA TOAN BO DU LIEU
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

        resetMST();
        resetMode();

        drawGraph();
        updateStatistics();

        setStatus("Đã xóa toàn bộ dữ liệu đồ thị.");
    });


// ==================================================
// 26. EXPORT JSON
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

    const jsonText = JSON.stringify(

        projectData,

        null,

        4
    );

    const blob = new Blob(

        [jsonText],

        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "railway-map.json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(function () {

        URL.revokeObjectURL(url);

    }, 1000);

    setStatus("Đã yêu cầu tải xuống file JSON.");
}


// ==================================================
// 27. KIEM TRA DU LIEU JSON
// ==================================================

function validateProject(data) {

    if (!data || typeof data !== "object") {

        throw new Error("File JSON không hợp lệ.");
    }

    if (

        data.version !== 1 ||

        data.projectName !== "Railway-MST"
    ) {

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

    // Kiem tra danh sach ga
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

    // Kiem tra danh sach canh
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
// 28. IMPORT JSON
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

        const jsonText = await file.text();

        const data = JSON.parse(jsonText);

        validateProject(data);

        let importedImage = null;

        if (data.mapImage !== null) {

            importedImage = await loadImage(

                data.mapImage
            );
        }

        if (

            currentLoad !== mapLoadVersion ||

            currentVersion !== graphVersion
        ) {

            return;
        }

        // Kiem tra toa do ga tren ban do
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

        // Xac nhan thay the du lieu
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

        // Khoi phuc ga va ten ga
        stations = data.stations.map(function (station) {

            return {

                id: station.id,

                name: normalizeStationName(

                    station.name,

                    station.id
                ),

                x: station.x,

                y: station.y
            };
        });

        edges = data.edges.map(function (edge) {

            return {

                u: edge.u,

                v: edge.v,

                weight: edge.weight
            };
        });

        mapImage = importedImage;

        calculateMapBounds();

        resetMST();

        resetMode();

        drawGraph();

        updateStatistics();

        setStatus("Import dữ liệu thành công!");

        alert("Import dữ liệu thành công!");

    } catch (error) {

        if (

            currentLoad === mapLoadVersion &&

            currentVersion === graphVersion
        ) {

            console.error(error);

            alert(

                "Không thể Import JSON: " +

                error.message
            );
        }
    }
});


// ==================================================
// 29. HUY CONG CU BANG PHIM ESC
// ==================================================

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        resetMode();
    }
});


// ==================================================
// 30. KHOI TAO GIAO DIEN
// ==================================================

resetMode();

drawGraph();

updateStatistics();