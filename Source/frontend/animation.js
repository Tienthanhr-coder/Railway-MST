"use strict"; // Bật chế độ kiểm tra nghiêm ngặt của JavaScript.

// ==================================================
// 1. KHOI TAO DU LIEU MO PHONG
// ==================================================

let simulationData = null; // Dữ liệu mô phỏng nhận được từ backend C++.
let simulationStep = 0; // Số bước đã hiển thị; 0 là trạng thái ban đầu.
let simulationTimer = null; // Mã bộ hẹn giờ chạy mô phỏng tự động.
let simulationLoading = false; // Cờ cho biết đang chờ phản hồi từ server.
let simulationRequestId = 0; // Mã yêu cầu dùng để bỏ qua phản hồi cũ.
let simulationGraphKey = null; // Lưu phiên bản cấu trúc đồ thị khi bắt đầu mô phỏng.


// ==================================================
// 2. LAY CAC THANH PHAN HTML
// ==================================================

const simUI = { // Đối tượng lưu các thành phần HTML của bảng mô phỏng.

    panel: $("simulationPanel"), // Khu vực chứa toàn bộ phần mô phỏng.
    state: $("simulationState"), // Nhãn trạng thái mô phỏng.

    start: $("startSimulation"), // Nút bắt đầu.
    previous: $("previousStep"), // Nút quay lại bước trước.
    next: $("nextStep"), // Nút chuyển sang bước tiếp theo.
    auto: $("autoPlay"), // Nút chạy tự động.
    pause: $("pauseSimulation"), // Nút tạm dừng.
    reset: $("resetSimulation"), // Nút làm lại từ đầu.

    speed: $("simulationSpeed"), // Thanh chỉnh tốc độ.
    speedValue: $("speedValue"), // Nhãn hiển thị thời gian mỗi bước.

    progress: $("stepProgress"), // Nhãn số bước hiện tại.
    progressBar: $("simulationProgressBar"), // Thanh tiến trình.

    selected: $("simulationSelected"), // Vùng hiển thị số cạnh được chọn.
    weight: $("simulationWeight"), // Vùng hiển thị tổng trọng số tích lũy.
    components: $("simulationComponents"), // Vùng hiển thị số thành phần liên thông.
    rejected: $("simulationRejected"), // Vùng hiển thị số cạnh bị loại.

    explanation: $("stepExplanation"), // Hộp giải thích bước hiện tại.
    title: $("stepTitle"), // Tiêu đề giải thích.
    description: $("stepDescription"), // Nội dung giải thích.

    componentU: $("componentUValue"), // Vùng hiển thị tên ga đầu.
    componentV: $("componentVValue"), // Vùng hiển thị tên ga cuối.

    groups: $("componentGroups"), // Khu vực hiển thị các nhóm đỉnh.
    table: $("sortedEdgesBody") // Phần thân bảng cạnh đã sắp xếp.
};

// ==================================================
// 3. LAY TEN GA
// ==================================================

function simulationStationName(id) { // Lấy tên của một ga theo chỉ số.
    // ID luôn trùng với chỉ số trong mảng stations.
    if (id >= 0 && id < stations.length && stations[id].id === id) { // Kiểm tra chỉ số ga còn hợp lệ.
        return stations[id].name || "Ga " + id; // Trả tên ga, nếu chưa có tên thì trả tên mặc định.
    }
    return "Ga " + id; // Dùng tên mặc định khi không tìm thấy ga.
}

// ==================================================
// 4. NHAN DIEN DO THI HIEN TAI
// ==================================================

function getSimulationGraphKey() { // Lấy mã phiên bản đồ thị để phát hiện dữ liệu đã thay đổi.
    // graphVersion tăng mỗi khi thay đổi đỉnh, cạnh hoặc trọng số.
    return graphVersion; // Trả về phiên bản cấu trúc đồ thị.
}


// ==================================================
// 5. SO SANH HAI CANH
// ==================================================

function simulationSameEdge(a, b) { // So sánh hai cạnh mô phỏng, gồm đầu mút và trọng số.

    return sameEdge(a, b) &&
        a.weight === b.weight;
}

// ==================================================
// 6. CAP NHAT TRANG THAI MO PHONG
// ==================================================

function setSimulationState(message, className = "") { // Hàm cập nhật nhãn trạng thái.

    simUI.state.textContent = message; // Gán nội dung thông báo.

    simUI.state.className = "simulation-state";

    if (className) { // Nếu có lớp CSS biểu diễn trạng thái.
        simUI.state.classList.add(className); // Gắn lớp CSS để hiển thị màu trạng thái.
    }
}


// ==================================================
// 7. CAP NHAT CAC NUT DIEU KHIEN
// ==================================================

function updateSimulationButtons() { // Cập nhật việc bật hoặc tắt từng nút điều khiển.

    const hasData = simulationData !== null;

    const playing = simulationTimer !== null;

    const finished = hasData &&
        simulationStep >= simulationData.stepCount;

    simUI.start.disabled = simulationLoading || playing; // Khóa nút bắt đầu khi đang tải hoặc đang chạy tự động.

    simUI.previous.disabled = simulationLoading || !hasData || simulationStep === 0 || playing; // Khóa bước trước nếu chưa có dữ liệu, ở bước 0 hoặc đang chạy.

    simUI.next.disabled = simulationLoading || !hasData || finished || playing; // Khóa bước tiếp nếu đã hoàn thành hoặc đang chạy.

    simUI.auto.disabled = simulationLoading || !hasData || finished || playing; // Khóa chạy tự động nếu không còn bước nào hoặc đang tải.

    simUI.pause.disabled = !playing; // Chỉ bật tạm dừng khi đang chạy tự động.

    simUI.reset.disabled = !hasData || simulationLoading; // Chỉ có thể làm lại khi có dữ liệu và không đang tải.
}


// ==================================================
// 8. DUNG CHAY TU DONG
// ==================================================

function stopSimulationTimer() { // Hàm dừng bộ hẹn giờ chạy tự động.

    if (simulationTimer !== null) { // Nếu bộ hẹn giờ đang hoạt động.

        clearInterval(simulationTimer);

        simulationTimer = null;
    }
}


// ==================================================
// 9. XOA DU LIEU MO PHONG
// ==================================================

function clearSimulation(message = "") { // Xóa các biến và trạng thái mô phỏng hiện tại.

    stopSimulationTimer();

    simulationRequestId++;

    simulationData = null;

    simulationStep = 0;

    simulationGraphKey = null;

    simulationLoading = false;

    simUI.progress.textContent = "Bước 0/0"; // Đưa thông tin tiến trình về bước 0.

    simUI.progressBar.style.width = "0%";

    simUI.selected.textContent = "0/0"; // Đặt số cạnh được chọn về 0.

    simUI.weight.textContent = "0 km"; // Đặt tổng trọng số về 0 km.

    simUI.components.textContent = "0"; // Đặt số nhóm về 0 khi chưa có dữ liệu.

    simUI.rejected.textContent = "0"; // Đặt số cạnh loại bỏ về 0.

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

function checkSimulationGraph() { // Kiểm tra đồ thị có còn giống lúc bắt đầu mô phỏng.

    if (simulationGraphKey !== null && simulationGraphKey !== getSimulationGraphKey()) { // So sánh phiên bản đồ thị hiện tại với phiên bản đã lưu.

        clearSimulation(
            "Đồ thị đã thay đổi. " +
            "Vui lòng bắt đầu mô phỏng lại."
        );

        return false; // Trả về false nếu cấu trúc đồ thị thay đổi.
    }

    return true; // Trả về true nếu dữ liệu vẫn phù hợp.
}


// ==================================================
// 11. KIEM TRA DU LIEU TRA VE TU BACKEND
// ==================================================

function validateSimulationResult(result) { // Kiểm tra cấu trúc dữ liệu mà backend trả về.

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

    for (let i = 0; i < result.steps.length; i++) { // Duyệt các bước trong dữ liệu nhận được.
        const step = result.steps[i];

        if (!step || !step.edge || typeof step.accepted !== "boolean" || !Array.isArray(step.components)) { // Kiểm tra từng bước có cạnh, trạng thái và các nhóm liên thông.
            throw new Error(
                "Dữ liệu bước mô phỏng không hợp lệ."
            );
        }
    }
}

// ==================================================
// 12. BAT DAU MO PHONG KRUSKAL
// ==================================================

async function startKruskalSimulation() { // Hàm bất đồng bộ gửi yêu cầu bắt đầu mô phỏng.

    if (simulationLoading) { // Ngăn gửi yêu cầu mới nếu đang tải.
        return;
    }

    if (stations.length === 0) { // Cần có ít nhất một nhà ga.
        alert("Vui lòng thêm ít nhất một ga.");

        return;
    }

    if (stations.length > 200 || edges.length > 2000) { // Giới hạn kích thước đồ thị mô phỏng.

        alert("Chế độ mô phỏng chỉ hỗ trợ " + "tối đa 200 ga và 2000 tuyến đường.");

        return;
    }

    if (totalInput() > MAX) { // Kiểm tra tổng trọng số không vượt giới hạn int.
        alert("Tổng trọng số vượt giới hạn.");

        return;
    }

    clearSimulation(); // Xóa mô phỏng cũ để bắt đầu lại.

    // Su dung dung ham cua script.js hien tai

    setMode("none"); // Hủy công cụ đang sử dụng trên đồ thị gốc.

    const requestId = ++simulationRequestId; // Tạo mã yêu cầu mới để phân biệt với phản hồi cũ.

    simulationGraphKey = getSimulationGraphKey(); // Lưu phiên bản của đồ thị đang mô phỏng.

    simulationLoading = true; // Đánh dấu đang tải dữ liệu.
    setSimulationState("Đang xử lý...","running");

    updateSimulationButtons(); // Cập nhật các nút điều khiển.

    try {

        const response = await fetch( // Gọi API backend và chờ kết quả.

            "/mst/steps", // Địa chỉ API trả về dữ liệu từng bước Kruskal.

            {

                method: "POST", // Phương thức gửi dữ liệu HTTP POST.

                headers: {

                    "Content-Type": "application/json" // Khai báo dữ liệu gửi đi dạng JSON.
                },

                body: JSON.stringify({ // Chuyển dữ liệu đồ thị thành chuỗi JSON.

                    n: stations.length, // Gửi số đỉnh.

                    edges: edges // Gửi danh sách các cạnh.
                })
            }
        );

        const result = await response.json(); // Phân tích JSON trả về từ server thành đối tượng JavaScript.

        if (requestId !== simulationRequestId) { // Bỏ phản hồi nếu đã có yêu cầu mô phỏng mới.

            return;
        }

        if (!checkSimulationGraph()) { // Dừng nếu cấu trúc đồ thị vừa thay đổi.

            return;
        }

        if (!response.ok) { // Kiểm tra yêu cầu HTTP có thành công không.

            throw new Error(

                result.error ||

                "Không thể xử lý dữ liệu."
            );
        }

        validateSimulationResult(result); // Kiểm tra tính hợp lệ của kết quả nhận được.

        simulationData = result; // Lưu toàn bộ kết quả vào biến mô phỏng.

        simulationStep = 0; // Bắt đầu tại bước 0, trước khi xét bất kỳ cạnh nào.

        simulationLoading = false; // Kết thúc trạng thái chờ server.

        renderSimulation(); // Cập nhật giao diện mô phỏng ban đầu.

        console.log(
            "Kruskal simulation:",
            simulationData
        );

    } catch (error) { // Xử lý ngoại lệ khi gọi server hoặc đọc dữ liệu.

        if (requestId !== simulationRequestId) { // Bỏ lỗi từ yêu cầu mô phỏng cũ.

            return;
        }

        clearSimulation(error.message); // Xóa dữ liệu và hiển thị thông báo lỗi.

        setSimulationState(
            "Có lỗi",
            "failed"
        );

        // Khoi phuc do thi neu mo phong gap loi

        originalDrawGraph(); // Khôi phục hình vẽ đồ thị thông thường.

        console.error(error); // Ghi lỗi vào console trình duyệt để theo dõi.

        alert(
            "Không thể mô phỏng: " +
            error.message
        );

    } finally { // Khối luôn thực hiện dù thành công hay lỗi.

        if (requestId === simulationRequestId) { // Chỉ thay đổi trạng thái nếu đây vẫn là yêu cầu đang hoạt động.
            simulationLoading = false;

            updateSimulationButtons(); // Cập nhật lại các nút điều khiển.
        }
    }
}

// ==================================================
// 13. LAY BUOC MO PHONG HIEN TAI
// ==================================================

function getCurrentSimulationStep() { // Lấy dữ liệu ở bước mô phỏng hiện tại.

    if (simulationData === null || simulationStep === 0) { // Nếu chưa có dữ liệu hoặc chưa xét cạnh nào.
        return null; // Trả về null vì đang ở trạng thái ban đầu.
    }

    return simulationData.steps[
        simulationStep - 1
    ];
}


// ==================================================
// 14. HIEN THI CAC THANH PHAN LIEN THONG
// ==================================================

function renderSimulationGroups(components) { // Vẽ các nhóm đỉnh liên thông trên giao diện.

    simUI.groups.replaceChildren();

    for (let i = 0; i < components.length; i++) { // Duyệt từng thành phần liên thông.
        const component = components[i];

        const group = document.createElement("div");

        group.className = "component-group";

        if (component.length > 1) { // Nếu nhóm đã chứa nhiều hơn một đỉnh.
            group.classList.add("merged"); // Thêm kiểu hiển thị dành cho nhóm đã hợp nhất.
        }

        for (let j = 0; j < component.length; j++) { // Duyệt từng đỉnh trong nhóm.
            const vertex = component[j];

            const node = document.createElement("span");

            node.className = "component-node";

            node.textContent = vertex; // Hiển thị chỉ số đỉnh.

            node.title = simulationStationName(vertex);

            group.appendChild(node);
        }

        simUI.groups.appendChild(group);
    }
}


// ==================================================
// 15. TAO O DU LIEU TRONG BANG
// ==================================================

function appendSimulationCell(row, value) { // Hàm tạo một ô mới trong bảng kết quả.

    const cell = document.createElement("td");

    cell.textContent = value; // Gán giá trị văn bản cho ô, không chèn HTML.

    row.appendChild(cell);
}


// ==================================================
// 16. HIEN THI DANH SACH CANH DA SAP XEP
// ==================================================

function renderSimulationTable() { // Cập nhật bảng các cạnh theo thứ tự trọng số.

    simUI.table.replaceChildren(); // Xóa các dòng kết quả đã hiển thị trước đó.

    const finished = simulationStep >= simulationData.stepCount; // Kiểm tra xem đã đến bước cuối chưa.

    for (let index = 0; index < simulationData.sortedEdges.length; index++) { // Duyệt tất cả cạnh đã sắp xếp.
        const edge = simulationData.sortedEdges[index]; // Lấy cạnh tại vị trí index.

            const row = document.createElement("tr"); // Tạo một hàng HTML mới.

            let edgeStatus = "Đang chờ"; // Mặc định cạnh chưa được xử lý.

            if (index < simulationStep) { // Nếu cạnh nằm trong các bước đã thực hiện.

                const step = simulationData.steps[index]; // Lấy dữ liệu lần xét cạnh tương ứng.

                if (step.accepted) { // Nếu cạnh đã được Kruskal chọn.

                    edgeStatus = "Chấp nhận"; // Gán trạng thái chấp nhận.

                    row.className = "edge-accepted"; // Dùng lớp CSS hiển thị cạnh được chọn.

                } else {

                    edgeStatus = "Loại bỏ - Chu trình"; // Ghi lý do loại bỏ là tạo chu trình.

                    row.className = "edge-rejected"; // Dùng lớp CSS dành cho cạnh bị loại.
                }

            } else if (finished) { // Nếu đã kết thúc nhưng cạnh chưa được xét.

                edgeStatus = "Không cần xét"; // Đánh dấu các cạnh không cần xét sau khi hoàn thành.

                row.className = "edge-skipped";

            } else if (index === simulationStep) { // Nếu cạnh nằm ở bước kế tiếp.

                edgeStatus = "Tiếp theo"; // Hiển thị trạng thái tiếp theo, không dùng màu cam.

            }

            appendSimulationCell(
                row,
                index + 1 // Hiển thị số thứ tự hàng bắt đầu từ 1.
            );

            appendSimulationCell(
                row,
                simulationStationName(edge.u) // Chuyển chỉ số ga đầu thành tên ga.
            );

            appendSimulationCell(
                row,
                simulationStationName(edge.v) // Chuyển chỉ số ga cuối thành tên ga.
            );

            appendSimulationCell(
                row,
                edge.weight + " km" // Hiển thị chiều dài theo km.
            );

            appendSimulationCell(
                row,
                edgeStatus // Hiển thị trạng thái cạnh.
            );

            simUI.table.appendChild(row); // Thêm hàng vừa xây dựng vào bảng.
    }
}

// ==================================================
// 17. GIAI THICH TUNG BUOC KRUSKAL
// ==================================================


function renderStepExplanation() { // Hàm hiển thị lời giải thích ở bước hiện tại.

    const step = getCurrentSimulationStep();

    simUI.explanation.className = "step-explanation";

    if (step === null) { // Nếu chưa xét cạnh, giải thích trạng thái khởi tạo.

        simUI.title.textContent = "Khởi tạo thuật toán Kruskal";

        simUI.description.textContent = "Sắp xếp các cạnh theo trọng số tăng dần. Ban đầu, mỗi đỉnh là một thành phần liên thông riêng.";

        simUI.componentU.textContent = "—";
        simUI.componentV.textContent = "—";

        return;
    }

    const edge = step.edge;

    const nameU = simulationStationName(edge.u);
    const nameV = simulationStationName(edge.v);

    // Hien thi ten hai ga dang xet

    simUI.componentU.textContent = nameU;
    simUI.componentV.textContent = nameV;

    // Kiem tra trang thai cua canh

    if (step.accepted) { // Nếu cạnh được backend chấp nhận.
        simUI.explanation.classList.add("accepted"); // Đổi hộp giải thích sang trạng thái chấp nhận.

        simUI.title.textContent = "Chấp nhận tuyến đường " + nameU + " – " + nameV + " (" + edge.weight + " km)";

        simUI.description.textContent = "Hai ga thuộc hai thành phần liên thông khác nhau. Tuyến đường được chọn vì không tạo thành chu trình.";

    } else {
        simUI.explanation.classList.add("rejected"); // Đổi hộp giải thích sang trạng thái loại bỏ.

        simUI.title.textContent = "Loại bỏ tuyến đường " + nameU + " – " + nameV + " (" + edge.weight + " km)";

        simUI.description.textContent = "Hai ga đã được kết nối thông qua các tuyến đường được chọn trước đó. Nếu thêm tuyến đường này sẽ tạo thành chu trình.";
    }
}

// ==================================================
// 18. VE ANH BAN DO GOC
// ==================================================

function drawSimulationMap() { // Vẽ ảnh bản đồ gốc trong chế độ mô phỏng.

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

function drawSimulationStation(station) { // Vẽ hình tròn đại diện cho ga.

    ctx.save();

    ctx.beginPath();

    ctx.arc(station.x, station.y, 18, 0, Math.PI * 2);

    ctx.fillStyle = "#2563eb";

    ctx.fill();

    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 3;

    ctx.stroke();

    ctx.fillStyle = "#ffffff";

    ctx.font = "bold 16px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText(station.id, station.x, station.y);

    ctx.restore();
}

// ==================================================
// 20. VE TEN GA
// ==================================================

function drawSimulationStationLabel(station) { // Vẽ tên của ga trên Canvas.

    ctx.save();

    ctx.font = "bold 14px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    const width = Math.min(ctx.measureText(station.name).width, canvas.width - 16) + 12;

    const x = Math.max(width / 2, Math.min(canvas.width - width / 2, station.x));

    const y = station.y + 46 > canvas.height ? station.y - 34 : station.y + 34;

    ctx.fillStyle = "#fffffff2";

    ctx.fillRect(x - width / 2, y - 12, width, 24);

    ctx.fillStyle = "#102747";

    ctx.fillText( station.name, x, y, width - 12);

    ctx.restore();
}

// ==================================================
// 21. VE TUYEN DUONG MO PHONG
// ==================================================

function drawSimulationEdge(edge, color, width, dashed) { // Vẽ cạnh với màu sắc, độ rộng và kiểu nét được truyền vào.

    const u = stations[edge.u];

    const v = stations[edge.v];

    if (!u || !v) { // Bỏ qua cạnh nếu không tìm thấy đủ hai đầu mút.
        return;
    }

    ctx.save();

    ctx.beginPath();

    ctx.moveTo(u.x, u.y);

    ctx.lineTo(v.x, v.y);

    ctx.strokeStyle = color;

    ctx.lineWidth = width;

    ctx.setLineDash(dashed ? [8, 6] : []);

    ctx.stroke();

    ctx.restore();
}

// ==================================================
// 22. VE TRONG SO CANH
// ==================================================

function drawSimulationWeight(edge, color) { // Vẽ trọng số của tuyến đường.

    ctx.save();

    // Tai su dung ham edgeLabel cua script.js

    const label = edgeLabel(edge);

    ctx.font = "bold 14px Arial";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(label.x - label.w / 2, label.y - 11, label.w, 22);

    ctx.fillStyle = color;

    ctx.fillText(label.text, label.x, label.y);

    ctx.restore();
}

// ==================================================
// 23. XAC DINH MAU SAC CUA CANH
// ==================================================

function getSimulationEdgeStyle(edge) { // Xác định kiểu hiển thị cạnh theo kết quả tại bước hiện tại.

    let processed = null;
    for (let i = 0; i < simulationStep; i++) { // Duyệt những bước mà người dùng đã xem.
        if (simulationSameEdge(simulationData.steps[i].edge, edge)) { // So sánh cạnh của bước đó với cạnh cần vẽ.
            processed = simulationData.steps[i];
            break;
        }
    }

    // Canh da duoc xet

    if (processed) { // Nếu đã tìm thấy bước xử lý cạnh.

        // Canh duoc chap nhan

        if (processed.accepted) { // Nếu cạnh được chấp nhận.
            return {color: "#16a34a", width: 5, dashed: false}; // Dùng nét liền màu xanh cho cạnh trong cây khung.
        }

        // Canh bi loai vi tao chu trinh

        return {color: "#dc2626",width: 4, dashed: true}; // Dùng nét đứt đỏ cho cạnh bị loại vì tạo chu trình.
    }

    // Thuat toan da ket thuc

    const finished = simulationStep >= simulationData.stepCount;

    if (finished) { // Nếu mô phỏng đã kết thúc.
        return {color: "#94a3b8", width: 2, dashed: true}; // Dùng nét đứt xám cho cạnh chưa cần xét.
    }


    // Canh dang cho

    return {color: "#64748b", width: 2, dashed: false}; // Dùng nét xám liền cho các tuyến ban đầu chưa được xử lý.
}

// ==================================================
// 24. VE TOAN BO DO THI MO PHONG
// ==================================================

function drawSimulationGraph() { // Vẽ lại toàn bộ đồ thị theo trạng thái mô phỏng.

    if (simulationData === null) { // Nếu không có dữ liệu mô phỏng.
        return;
    }

    ctx.save();

    try {

        // Xoa hinh anh cu tren Canvas

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Ve lai anh ban do

        drawSimulationMap();

        // Tinh mau va kieu net mot lan cho moi canh.
        const edgeStyles = [];
        // Ve cac tuyen duong
        for (let i = 0; i < edges.length; i++) { // Duyệt từng cạnh để tính kiểu hiển thị.
            const edge = edges[i];
            const style = getSimulationEdgeStyle(edge);
            edgeStyles.push(style); // Lưu kiểu hiển thị của cạnh để dùng khi vẽ nhãn.

            drawSimulationEdge(edge, style.color, style.width, style.dashed);
        }

        // Ve trong so cac tuyen

        for (let i = 0; i < edges.length; i++) { // Duyệt cạnh để hiển thị trọng số.
            const edge = edges[i];
            const style = edgeStyles[i];

            drawSimulationWeight(edge, style.color);
        }

        // Ve cac ga

        for (let i = 0; i < stations.length; i++) { // Duyệt các ga để vẽ các điểm.
            const station = stations[i];
            drawSimulationStation(station);
        }

        // Ve ten ga

        for (let i = 0; i < stations.length; i++) { // Duyệt các ga để vẽ tên.
            const station = stations[i];
            drawSimulationStationLabel(station);
        }

    } finally {
        ctx.restore();
    }
}

// ==================================================
// 25. CAP NHAT TOAN BO GIAO DIEN MO PHONG
// ==================================================

function renderSimulation() { // Cập nhật tiến trình, thống kê, giải thích và hình vẽ mô phỏng.

    if (simulationData === null) { // Không cập nhật nếu chưa có dữ liệu.
        return;
    }

    if (!checkSimulationGraph()) { // Kiểm tra phiên bản đồ thị trước khi hiển thị kết quả.
        originalDrawGraph();

        return;
    }

    const step = getCurrentSimulationStep(); // Lấy dữ liệu bước hiện tại.

    const totalSteps = simulationData.stepCount; // Lấy tổng số bước thuật toán đã thực hiện.

    const requiredEdges = simulationData.vertexCount - 1; // Số cạnh cần thiết của MST là n - 1.

    const finished = simulationStep >= totalSteps; // Kiểm tra đã hiển thị hết các bước hay chưa.

    const selectedCount = step ? step.selectedCount : 0; // Lấy số cạnh đã chọn; ở bước 0 là 0.

    const totalWeight = step ? step.totalWeight : 0; // Lấy tổng trọng số hiện tại; ở bước 0 là 0.

    const components = step ? step.components : simulationData.initialComponents; // Lấy các nhóm sau bước hiện tại hoặc nhóm ban đầu.

    let rejectedCount = 0; // Khởi tạo bộ đếm các cạnh bị loại.
    for (let i = 0; i < simulationStep; i++) { // Duyệt các bước đã hiển thị.
        if (!simulationData.steps[i].accepted) { // Kiểm tra cạnh ở bước này có bị loại không.
            rejectedCount++; // Tăng số cạnh bị loại thêm một.
        }
    }

    // Tien trinh

    simUI.progress.textContent = "Bước " + simulationStep + "/" + totalSteps; // Hiển thị số bước hiện tại trên tổng số bước.

    const progressPercent = totalSteps === 0 ? 100 : simulationStep / totalSteps * 100; // Tính phần trăm tiến trình; nếu không có bước thì hoàn thành 100%.

    simUI.progressBar.style.width = progressPercent + "%"; // Cập nhật độ dài thanh tiến trình.

    // Thong ke

    simUI.selected.textContent = selectedCount + "/" + requiredEdges; // Hiển thị số cạnh hiện tại trên số cạnh cần thiết.

    simUI.weight.textContent = totalWeight + " km"; // Hiển thị tổng trọng số tích lũy theo km.

    simUI.components.textContent = components.length; // Hiển thị số thành phần liên thông còn lại.

    simUI.rejected.textContent = rejectedCount; // Hiển thị số cạnh bị loại.

    // Cap nhat thanh phan lien thong va bang du lieu

    renderSimulationGroups(components); // Vẽ danh sách nhóm đỉnh.

    renderSimulationTable(); // Cập nhật bảng các cạnh.

    renderStepExplanation(); // Hiển thị lý do chọn hoặc loại cạnh.

    // Ve lai do thi

    drawSimulationGraph(); // Vẽ đồ thị tương ứng với bước đang xem.

    // Kiem tra trang thai ket thuc

    if (finished) { // Nếu đã hiển thị hết các bước.

        stopSimulationTimer(); // Dừng bộ hẹn giờ để không chạy quá bước cuối.

        if (simulationData.isConnected) { // Nếu đồ thị liên thông.

            setSimulationState("Hoàn thành", "completed"); // Hiển thị trạng thái hoàn thành tìm MST.

            simUI.description.textContent += " Thuật toán kết thúc. " + "MST có tổng trọng số " + simulationData.totalWeight + " km."; // Bổ sung tổng chiều dài cây khung nhỏ nhất vào lời giải thích.

        } else {

            setSimulationState( "Không liên thông", "failed"); // Nếu không liên thông thì hiển thị trạng thái thất bại.

            simUI.description.textContent += " Đồ thị không liên thông. " + "Không tồn tại cây khung nhỏ nhất. " + "Kết quả hiện tại là rừng khung nhỏ nhất."; // Giải thích kết quả chỉ là rừng khung, không tồn tại MST toàn đồ thị.
        }

    } else if (simulationTimer !== null) {

        setSimulationState( "Đang chạy tự động", "running"); // Hiển thị trạng thái đang chạy tự động.

    } else {

        setSimulationState(simulationStep === 0 ? "Sẵn sàng" : "Đang mô phỏng", "running"); // Hiển thị trạng thái sẵn sàng hoặc đang mô phỏng thủ công.
    }

    updateSimulationButtons(); // Cập nhật trạng thái các nút.
}


// ==================================================
// 26. BUOC TIEP THEO
// ==================================================

function nextSimulationStep() { // Hàm chuyển sang bước kế tiếp.

    if (simulationData === null || !checkSimulationGraph()) { // Không thực hiện nếu chưa có dữ liệu hoặc đồ thị đã thay đổi.
        originalDrawGraph();

        return;
    }

    if (simulationStep < simulationData.stepCount) { // Chỉ chuyển bước nếu chưa tới bước cuối.
        simulationStep++;

        renderSimulation();
    }
}

// ==================================================
// 27. QUAY LAI BUOC TRUOC
// ==================================================

function previousSimulationStep() { // Hàm quay lại bước trước.

    if (simulationData === null || !checkSimulationGraph()) {
        originalDrawGraph();

        return;
    }

    stopSimulationTimer();

    if (simulationStep > 0) { // Chỉ giảm bước nếu số bước lớn hơn 0.
        simulationStep--;

        renderSimulation();
    }
}

// ==================================================
// 28. CHAY TU DONG
// ==================================================

function autoPlaySimulation() { // Hàm chạy tự động theo tốc độ đã chọn.

    if (simulationData === null || !checkSimulationGraph()) {
        originalDrawGraph();

        return;
    }

    if (simulationStep >= simulationData.stepCount) { // Không chạy tiếp khi đã hoàn thành.
        return;
    }

    stopSimulationTimer();

    const delay = Number(simUI.speed.value);

    simulationTimer = setInterval(nextSimulationStep, delay);

    setSimulationState( "Đang chạy tự động", "running");

    updateSimulationButtons();
}

// ==================================================
// 29. TAM DUNG MO PHONG
// ==================================================

function pauseKruskalSimulation() { // Hàm tạm dừng mô phỏng tự động.

    stopSimulationTimer();

    setSimulationState("Tạm dừng");

    updateSimulationButtons();
}

// ==================================================
// 30. LAM LAI TU DAU
// ==================================================

function resetKruskalSimulation() { // Hàm đưa mô phỏng trở về trạng thái ban đầu.

    if (simulationData === null || !checkSimulationGraph()) {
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

function updateSimulationSpeed() { // Hàm cập nhật tốc độ chạy tự động.

    const delay = Number(simUI.speed.value);

    simUI.speedValue.textContent = (delay / 1000).toFixed(1) + " giây/bước"; // Chuyển mili giây sang giây để hiển thị.

    if (simulationTimer !== null) { // Nếu đang chạy tự động thì cập nhật bộ hẹn giờ.
        autoPlaySimulation();
    }
}

simUI.speed.addEventListener("input",updateSimulationSpeed); // Lắng nghe thay đổi thanh tốc độ.


// ==================================================
// 32. DANG KY CAC NUT DIEU KHIEN
// ==================================================

simUI.start.addEventListener("click", startKruskalSimulation); // Gắn nút bắt đầu với hàm gọi API mô phỏng.

simUI.next.addEventListener("click", nextSimulationStep); // Gắn nút bước tiếp theo với hàm tăng bước.

simUI.previous.addEventListener("click", previousSimulationStep); // Gắn nút bước trước với hàm giảm bước.

simUI.auto.addEventListener("click", autoPlaySimulation); // Gắn nút chạy tự động với hàm tự động.

simUI.pause.addEventListener("click", pauseKruskalSimulation); // Gắn nút tạm dừng với hàm dừng.

simUI.reset.addEventListener("click", resetKruskalSimulation); // Gắn nút làm lại với hàm đặt về bước đầu.

// ==================================================
// 33. MO KHU VUC MO PHONG
// ==================================================

$("openSimulation").addEventListener("click", function () {simUI.panel.scrollIntoView({behavior: "smooth", block: "start"});}); // Khi mở mô phỏng, cuộn trang đến bảng mô phỏng.

// ==================================================
// 34. KET NOI VOI HAM VE DO THI GOC
// ==================================================

const originalDrawGraph = drawGraph; // Lưu hàm vẽ đồ thị gốc trước khi bổ sung chế độ mô phỏng.

drawGraph = function () {

    // Neu do thi thay doi thi huy mo phong

    if (!checkSimulationGraph()) { // Kiểm tra đồ thị có thay đổi hay không.
        originalDrawGraph();

        return;
    }

    // Neu dang mo phong thi ve theo buoc hien tai

    if (simulationData !== null) { // Nếu đang có dữ liệu mô phỏng thì dùng hình vẽ mô phỏng.
        drawSimulationGraph();

        return;
    }

    // Neu khong mo phong thi ve do thi binh thuong

    originalDrawGraph();
};

// ==================================================
// 35. THOAT CHE DO MO PHONG
// ==================================================

function exitKruskalSimulation() { // Hàm thoát khỏi chế độ mô phỏng.

    if (simulationData !== null || simulationLoading) { // Xóa mô phỏng khi đang có dữ liệu hoặc đang tải.
        clearSimulation("Đã thoát chế độ mô phỏng.");

        originalDrawGraph();
    }
}

// ==================================================
// 36. THOAT MO PHONG KHI CHON CONG CU KHAC
// ==================================================

const simulationExitTools = ["loadMap", "removeMap", "addStation", "addEdge", "renameStation", "moveStation", "editEdge", "deleteStation", "deleteEdge", "clearMap", "importData", "runMST"]; // Danh sách nút công cụ cần thoát mô phỏng khi được chọn.

for (let i = 0; i < simulationExitTools.length; i++) { // Duyệt từng công cụ.
    const toolId = simulationExitTools[i];

    const tool = $(toolId);

    if (tool) {
        tool.addEventListener("click", exitKruskalSimulation,true); // Gắn sự kiện thoát mô phỏng trước sự kiện xử lý nút.
    }
}

// ==================================================
// 37. THOAT MO PHONG BANG PHIM ESC
// ==================================================

document.addEventListener("keydown", function (event) {if (event.key === "Escape") {exitKruskalSimulation();}}); // Thoát mô phỏng khi người dùng nhấn Escape.

// ==================================================
// 38. KHOI TAO GIAO DIEN
// ==================================================

clearSimulation();

updateSimulationSpeed();
