// ==================================================
// 1. KHOI TAO DU LIEU
// ==================================================

function $(id) { // Hàm viết tắt để tìm phần tử HTML theo id.
    return document.getElementById(id); // Trả về phần tử trùng id được truyền vào.
}

const canvas = $('graphCanvas'); // Lấy vùng Canvas dùng để vẽ đồ thị.
const ctx = canvas.getContext('2d'); // Lấy công cụ vẽ 2D của Canvas.

const MAX = 2147483647; // Giới hạn số nguyên int của backend C++.

let stations = []; // Danh sách nhà ga (đỉnh của đồ thị).
let edges = []; // Danh sách tuyến đường (cạnh của đồ thị).
let mstEdges = []; // Danh sách cạnh được Kruskal chọn.

let mapImage = null; // Ảnh bản đồ nền, ban đầu chưa có.
let mapBounds = null; // Vị trí và kích thước ảnh bản đồ trên Canvas.

let mode = 'none'; // Công cụ hiện tại; none nghĩa là chưa chọn.
let selectedStation = null; // Lưu ga thứ nhất khi nối hai ga.
let drag = null; // Lưu thông tin thao tác kéo ga.

let mstCalculated = false; // Cho biết đã tính được cây khung nhỏ nhất hay chưa.
let isCalculating = false; // Ngăn người dùng gửi nhiều yêu cầu tính MST cùng lúc.

let graphVersion = 0; // Phiên bản cấu trúc đồ thị, dùng để nhận biết kết quả cũ.
let dataVersion = 0; // Phiên bản dữ liệu, dùng để nhận biết dữ liệu đã thay đổi.
let loadVersion = 0; // Phiên bản thao tác nạp, tránh áp dụng kết quả nạp cũ.


// ==================================================
// 2. HUONG DAN SU DUNG CONG CU
// ==================================================

const messages = { // Đối tượng lưu hướng dẫn ứng với từng công cụ.

    none: 'Chọn công cụ để bắt đầu.',

    addStation: 'Nhấp vào bản đồ để thêm ga.',

    addEdge: 'Chọn ga thứ nhất.',

    renameStation: 'Nhấp vào ga cần đổi tên.',

    moveStation: 'Giữ chuột trái và kéo ga.',

    editEdge: 'Nhấp vào tuyến hoặc trọng số cần sửa.',

    deleteStation: 'Nhấp vào ga cần xóa.',

    deleteEdge: 'Nhấp vào tuyến hoặc trọng số cần xóa.'
};

const toolKeys = Object.keys(messages); // Lấy danh sách tên tất cả công cụ.

function status(text) { // Hàm hiển thị hướng dẫn hoặc trạng thái.

    $('toolStatus').textContent = text; // Đặt nội dung chữ của bảng trạng thái.
}


// ==================================================
// 3. QUAN LY TRANG THAI CONG CU
// ==================================================

function setMode(value) { // Hàm chuyển sang một công cụ khác.

    drag = null; // Hủy thao tác kéo đang thực hiện.

    mode = value; // Gán tên công cụ mới.

    selectedStation = null; // Bỏ lựa chọn ga cũ.

    for (let i = 0; i < toolKeys.length; i++) { // Duyệt từng công cụ để cập nhật trạng thái nút.
        const key = toolKeys[i]; // Lấy tên công cụ thứ i.

        if (key !== 'none') { // Bỏ qua trạng thái none vì không có nút tương ứng.

            $(key).classList.toggle(
                'active', // Tên lớp CSS dùng để làm nổi bật nút.
                key === mode // Chỉ bật lớp active khi nút ứng với công cụ hiện tại.
            );
        }
    }

    if (mode === 'moveStation') { // Khi chọn công cụ di chuyển ga.
        canvas.style.cursor = 'grab'; // Hiển thị con trỏ hình bàn tay để kéo ga.
    } else if (mode === 'addStation') {
        canvas.style.cursor = 'crosshair'; // Hiển thị con trỏ chữ thập để đặt ga.
    } else if (mode === 'none') {
        canvas.style.cursor = 'default'; // Trả con trỏ về trạng thái mặc định.
    } else {
        canvas.style.cursor = 'pointer';
    }

    status(messages[mode]); // Hiển thị thông báo hướng dẫn của công cụ đã chọn.

    drawGraph(); // Vẽ lại đồ thị sau khi thay đổi công cụ.
}

for (let i = 0; i < toolKeys.length; i++) { // Duyệt danh sách các công cụ.
        const key = toolKeys[i];

    if (key !== 'none') {

        $(key).onclick = function () { setMode(key); }; // Gắn sự kiện nhấp nút để chuyển công cụ.
    }
}


// ==================================================
// 4. CAP NHAT KET QUA VA THONG KE
// ==================================================

function resetMST() { // Hàm xóa kết quả MST cũ khi đồ thị thay đổi.

    mstEdges = []; // Làm rỗng danh sách cạnh MST.

    mstCalculated = false; // Đánh dấu chưa có kết quả tính MST.

    graphVersion++; // Tăng phiên bản cấu trúc đồ thị.

    dataVersion++; // Tăng phiên bản dữ liệu.

    $('totalWeight').textContent = '0 km'; // Đặt tổng chiều dài MST về 0 trên giao diện.

    $('mstEdgeCount').textContent = '—'; // Chưa có số cạnh MST để hiển thị.
}


function updateStatistics() { // Hàm cập nhật các thẻ thống kê.

    $('stationCount').textContent = stations.length; // Hiển thị số ga hiện tại.

    $('edgeCount').textContent = edges.length; // Hiển thị số tuyến đường hiện tại.

    let originalWeight = 0; // Khởi tạo tổng chiều dài các tuyến ban đầu.

    for (let i = 0; i < edges.length; i++) { // Duyệt tất cả các cạnh.

        originalWeight += edges[i].weight; // Cộng trọng số từng cạnh vào tổng.
    }

    $('originalWeight').textContent =
        originalWeight + ' km'; // Hiển thị tổng chiều dài ban đầu theo km.

    if (mstCalculated) { // Nếu đã chạy thành công thuật toán.

        $('mstEdgeCount').textContent =
            mstEdges.length; // Hiển thị số cạnh được chọn trong MST.

    } else {

        $('mstEdgeCount').textContent = '—'; // Hiển thị dấu gạch nếu chưa tính MST.
    }
}


function changed() { // Hàm dùng khi thêm, xóa hoặc sửa cấu trúc đồ thị.

    resetMST(); // Bỏ kết quả MST không còn phù hợp.

    updateStatistics(); // Tính lại các thông số thống kê.

    drawGraph(); // Vẽ đồ thị mới.
}





// ==================================================
// 5. XU LY TEN GA
// ==================================================

function nameOf(name, id) { // Chuẩn hóa tên ga; nếu tên rỗng thì dùng tên mặc định.

    return typeof name === 'string' && name.trim()

        ? name.trim().slice(0, 60)

        : 'Ga ' + id;
}


// ==================================================
// 6. TINH KICH THUOC BAN DO
// ==================================================

function boundsFor(image) { // Tính kích thước và vị trí ảnh nền để vừa Canvas.

    if (!image) { // Nếu chưa có ảnh bản đồ.

        return null; // Không có giới hạn ảnh cần tính.
    }

    const scale = Math.min( // Chọn hệ số thu phóng nhỏ nhất để ảnh vừa cả hai chiều.

        canvas.width / image.width, // Tỉ lệ chiều rộng Canvas so với ảnh.

        canvas.height / image.height // Tỉ lệ chiều cao Canvas so với ảnh.
    );

    const width = image.width * scale; // Tính chiều rộng ảnh sau khi thu phóng.

    const height = image.height * scale; // Tính chiều cao ảnh sau khi thu phóng.

    return {

        x: (canvas.width - width) / 2, // Căn ảnh vào giữa theo chiều ngang.

        y: (canvas.height - height) / 2, // Căn ảnh vào giữa theo chiều dọc.

        width,

        height
    };
}


// ==================================================
// 7. KIEM TRA VI TRI TRONG BAN DO
// ==================================================

function inside(x, y, b = mapBounds) { // Kiểm tra vị trí có nằm trong vùng bản đồ hay không.

    b = b || { // Nếu không có ảnh thì dùng toàn bộ vùng Canvas.

        x: 0,

        y: 0,

        width: canvas.width,

        height: canvas.height
    };

    return (

        x >= b.x - 0.001 && // Kiểm tra giới hạn trái, cho phép sai số rất nhỏ.

        y >= b.y - 0.001 && // Kiểm tra giới hạn trên.

        x <= b.x + b.width + 0.001 && // Kiểm tra giới hạn phải.

        y <= b.y + b.height + 0.001 // Kiểm tra giới hạn dưới.
    );
}


// ==================================================
// 8. LAY TOA DO CHUOT
// ==================================================

function point(ev) { // Chuyển tọa độ con trỏ từ màn hình sang Canvas.

    const r = canvas.getBoundingClientRect(); // Lấy vị trí và kích thước hiển thị Canvas.

    return {

        x: (ev.clientX - r.left - canvas.clientLeft)
            * canvas.width / canvas.clientWidth, // Quy đổi hoành độ theo tỉ lệ kích thước Canvas.

        y: (ev.clientY - r.top - canvas.clientTop)
            * canvas.height / canvas.clientHeight // Quy đổi tung độ theo tỉ lệ kích thước Canvas.
    };
}


// ==================================================
// 9. TIM GA TAI VI TRI CHUOT
// ==================================================

function findStation(p) { // Tìm ga gần vị trí con trỏ.
    for (let i = 0; i < stations.length; i++) { // Duyệt lần lượt từng ga.
        const s = stations[i];
        if (Math.hypot(s.x - p.x, s.y - p.y) <= 18) { // Tính khoảng cách từ con trỏ tới ga, ngưỡng chọn 18 pixel.
            return s; // Trả về ga tìm được.
        }
    }
    return null; // Không có ga nào gần điểm nhấp.
}

function tooClose(p, except = null) { // Kiểm tra vị trí đặt ga có quá gần ga khác hay không.
    for (let i = 0; i < stations.length; i++) {
        const s = stations[i];
        if (s !== except && Math.hypot(s.x - p.x, s.y - p.y) < 36) { // Bỏ qua ga đang di chuyển và kiểm tra khoảng cách 36 pixel.
            return true; // Có ga khác quá gần.
        }
    }
    return false; // Vị trí không bị trùng hoặc quá gần.
}


// ==================================================
// 10. KIEM TRA CANH VA TRONG SO
// ==================================================

function sameEdge(a, b) { // So sánh hai cạnh vô hướng, không phụ thuộc thứ tự đầu mút.

    return (

        a.u === b.u && a.v === b.v

    ) || (

        a.u === b.v && a.v === b.u
    );
}

function totalInput() { // Hàm tính tổng trọng số tất cả cạnh hiện tại.
    let sum = 0;
    for (let i = 0; i < edges.length; i++) { // Duyệt danh sách tuyến đường.
        sum += edges[i].weight;
    }
    return sum; // Trả về tổng trọng số ban đầu.
}

function askWeight(message, old = 0) { // Hiển thị hộp nhập trọng số và kiểm tra dữ liệu nhập.

    const input = prompt(

        message,

        old ? String(old) : ''
    );

    if (input === null) { // Nếu người dùng nhấn Hủy.

        return null; // Không cập nhật trọng số.
    }

    const w = Number(input); // Chuyển chuỗi nhập thành số.

    if (

        !Number.isSafeInteger(w) || // Yêu cầu số nguyên an toàn trong JavaScript.

        w <= 0 || // Trọng số phải lớn hơn 0.

        totalInput() - old + w > MAX // Tổng sau khi thay trọng số cũ bằng mới phải nằm trong giới hạn int.
    ) {

        alert(

            'Nhập số nguyên dương; tổng trọng số ' +

            'không được vượt ' + MAX + '.'
        );

        return null;
    }

    return w; // Trả về trọng số hợp lệ.
}


// ==================================================
// 11. TINH KHOANG CACH TU DIEM DEN CANH
// ==================================================

function segmentDistance(p, a, b) { // Tính khoảng cách ngắn nhất từ điểm p tới đoạn thẳng a-b.

    const dx = b.x - a.x; // Độ chênh hoành độ giữa hai đầu đoạn.

    const dy = b.y - a.y; // Độ chênh tung độ giữa hai đầu đoạn.

    const t = Math.max( // Tính tham số hình chiếu và giới hạn trong đoạn từ 0 tới 1.

        0,

        Math.min(

            1,

            (

                (p.x - a.x) * dx +

                (p.y - a.y) * dy

            ) / (dx * dx + dy * dy || 1)
        )
    );

    return Math.hypot( // Tính khoảng cách Euclid từ p tới điểm gần nhất trên đoạn thẳng.

        p.x - a.x - t * dx,

        p.y - a.y - t * dy
    );
}


// ==================================================
// 12. TINH VI TRI NHAN TRONG SO
// ==================================================

function edgeLabel(e) { // Tính vị trí hiển thị nhãn trọng số của cạnh.

    const a = stations[e.u]; // Lấy ga đầu cạnh.

    const b = stations[e.v]; // Lấy ga cuối cạnh.

    const dx = b.x - a.x; // Tính chênh lệch tọa độ x.

    const dy = b.y - a.y; // Tính chênh lệch tọa độ y.

    const len = Math.hypot(dx, dy) || 1; // Tính độ dài đoạn; dùng 1 nếu bằng 0 để tránh chia cho 0.

    ctx.font = 'bold 14px Arial'; // Chọn phông chữ để đo nhãn.

    const text = e.weight + ' km'; // Tạo nội dung nhãn theo km.

    const w = ctx.measureText(text).width + 12; // Đo độ rộng nhãn và cộng khoảng đệm.

    return {

        x: Math.max(

            w / 2,

            Math.min(

                canvas.width - w / 2,

                (a.x + b.x) / 2 - dy / len * 17 // Đặt nhãn gần trung điểm và lệch vuông góc với cạnh.
            )
        ),

        y: Math.max(

            11,

            Math.min(

                canvas.height - 11,

                (a.y + b.y) / 2 + dx / len * 17 // Tính tọa độ y tương ứng của nhãn.
            )
        ),

        w,

        text
    };
}


// ==================================================
// 13. TIM TUYEN DUONG DUOC CHON
// ==================================================

function findEdge(p) { // Tìm tuyến đường gần vị trí nhấp chuột.

    // Uu tien tim theo nhan trong so

    for (let i = edges.length - 1; i >= 0; i--) { // Duyệt từ cuối để ưu tiên nhãn của cạnh được vẽ sau.

        const l = edgeLabel(edges[i]);

        if (

            Math.abs(p.x - l.x) <= l.w / 2 &&

            Math.abs(p.y - l.y) <= 11
        ) {

            return edges[i]; // Trả về cạnh nếu người dùng nhấp vào nhãn.
        }
    }

    // Tim theo khoang cach den doan thang

    let best = null;

    let d = 12;

    for (let i = 0; i < edges.length; i++) { // Duyệt tất cả cạnh để tìm đoạn thẳng gần con trỏ nhất.
        const e = edges[i];

        const v = segmentDistance(

            p,

            stations[e.u],

            stations[e.v]
        );

        if (v < d) {

            d = v;

            best = e;
        }
    }

    return best; // Trả về cạnh phù hợp hoặc null.
}


// ==================================================
// 14. XOA GA VA CAP NHAT ID
// ==================================================

function deleteStation(s) { // Xóa một ga và các cạnh liên quan.

    if (!confirm(

        'Xóa ' + s.name +

        ' và tất cả tuyến nối với ga này?'
    )) {

        return;
    }

    const id = s.id; // Lấy id của ga cần xóa.

    // Xoa tat ca canh noi voi ga

    const remainingEdges = []; // Danh sách cạnh sẽ giữ lại.
    for (let i = 0; i < edges.length; i++) { // Duyệt từng tuyến đường trước khi xóa.
        const e = edges[i];
        if (e.u === id || e.v === id) { // Nếu cạnh có đầu mút là ga bị xóa.
            continue; // Bỏ qua cạnh đó, không đưa vào danh sách mới.
        }
        let u = e.u; // Lấy chỉ số đỉnh đầu.
        let v = e.v; // Lấy chỉ số đỉnh cuối.
        if (u > id) { // Nếu chỉ số u đứng sau ga bị xóa.
            u--; // Giảm chỉ số u để phù hợp với mảng ga mới.
        }
        if (v > id) { // Nếu chỉ số v đứng sau ga bị xóa.
            v--; // Giảm chỉ số v tương tự.
        }
        remainingEdges.push({u: u, v: v, weight: e.weight}); // Lưu cạnh không bị xóa với id đã cập nhật.
    }
    edges = remainingEdges; // Thay danh sách cạnh bằng danh sách còn lại.

    // Xoa ga khoi danh sach

    stations.splice(id, 1); // Xóa một phần tử tại vị trí id trong mảng ga.

    // Danh lai ID

    for (let i = 0; i < stations.length; i++) { // Duyệt các ga còn lại.
        stations[i].id = i; // Gán lại id bằng chỉ số của ga trong mảng JavaScript.
    }

    selectedStation = null; // Bỏ lựa chọn ga cũ.

    changed(); // Xóa MST cũ, cập nhật thống kê và vẽ lại.

    status('Đã xóa ga và cập nhật ID.');
}


// ==================================================
// 15. XU LY NHAP CHUOT TREN CANVAS
// ==================================================

canvas.addEventListener('click', function (ev) { // Xử lý nhấp chuột lên vùng đồ thị.

    if (

        mode === 'none' ||

        mode === 'moveStation'
    ) {

        return; // Dừng nếu chưa chọn công cụ hoặc đang ở chế độ kéo ga.
    }

    const p = point(ev); // Chuyển vị trí nhấp sang tọa độ Canvas.

    const s = findStation(p); // Tìm ga tại vị trí vừa nhấp.


    // THEM GA

    if (mode === 'addStation') { // Xử lý riêng công cụ Thêm ga.

        if (!inside(p.x, p.y) || tooClose(p)) { // Không cho đặt ga ngoài vùng bản đồ hoặc quá gần ga khác.

            status(

                'Vị trí ngoài bản đồ hoặc quá gần ga khác.'
            );

            return;
        }

        const id = stations.length; // Dùng số ga hiện có làm id mới.

        const input = prompt(

            'Nhập tên ga:',

            'Ga ' + id
        );

        if (input === null) { // Nếu hủy hộp nhập tên thì không thêm ga.

            return;
        }

        stations.push({ // Thêm đối tượng ga mới vào danh sách.

            id,

            name: nameOf(input, id), // Chuẩn hóa tên ga.

            x: p.x, // Lưu tọa độ ngang của ga.
            y: p.y // Lưu tọa độ dọc của ga.
        });

        changed(); // Cập nhật đồ thị và thống kê.

        status('Đã thêm ga.');
    }


    // DOI TEN GA

    else if (mode === 'renameStation' && s) { // Xử lý đổi tên khi nhấp đúng một ga.

        const input = prompt(

            'Tên mới:',

            s.name
        );

        if (input !== null) {

            s.name = nameOf(input, s.id); // Gán tên mới đã chuẩn hóa.

            dataVersion++; // Tăng phiên bản dữ liệu vì tên ga thay đổi.

            drawGraph(); // Vẽ lại tên ga mới trên Canvas.

            status('Đã đổi tên ga.');
        }
    }


    // XOA GA

    else if (mode === 'deleteStation' && s) { // Xử lý công cụ xóa ga.

        deleteStation(s); // Gọi hàm xóa ga cùng các tuyến liên quan.
    }


    // NOI HAI GA

    else if (mode === 'addEdge' && s) { // Xử lý công cụ nối hai ga.

        if (!selectedStation) { // Nếu chưa chọn ga đầu.

            selectedStation = s; // Lưu ga vừa nhấp làm đầu mút thứ nhất.

            status('Chọn ga thứ hai.');

            drawGraph();

            return; // Chờ người dùng chọn ga thứ hai.
        }

        let duplicate = false; // Biến đánh dấu phát hiện cạnh trùng.
        for (let i = 0; i < edges.length; i++) { // Duyệt các cạnh hiện có.
            if (sameEdge(edges[i], {u: s.id, v: selectedStation.id})) { // So sánh cặp đầu mút theo nguyên tắc đồ thị vô hướng.
                duplicate = true; // Đánh dấu đã tồn tại tuyến này.
                break; // Dừng tìm khi đã phát hiện cạnh trùng.
            }
        }
        if (s === selectedStation || duplicate) { // Không cho nối ga với chính nó hoặc thêm tuyến trùng.

            alert(

                'Không thể nối ga với chính nó ' +

                'hoặc tạo tuyến trùng.'
            );

            return;
        }

        const w = askWeight( // Yêu cầu nhập chiều dài tuyến nối hai ga.

            'Chiều dài từ ' +

            selectedStation.name +

            ' đến ' +

            s.name +

            ' (km):'
        );

        if (w !== null) { // Chỉ thêm cạnh nếu trọng số hợp lệ và không bị hủy.

            edges.push({ // Thêm tuyến đường mới vào mảng cạnh.

                u: selectedStation.id, // Lưu id ga đầu.

                v: s.id, // Lưu id ga cuối.

                weight: w // Lưu chiều dài vừa nhập.
            });

            selectedStation = null; // Bỏ lựa chọn ga đầu để bắt đầu tuyến mới.

            changed(); // Cập nhật dữ liệu và làm mất hiệu lực kết quả MST cũ.

            status('Đã tạo tuyến. Chọn ga thứ nhất.');
        }
    }


    // SUA TRONG SO HOAC XOA TUYEN

    else if (

        mode === 'editEdge' ||

        mode === 'deleteEdge'
    ) {

        if (s) { // Không chọn tuyến nếu nhấp trúng ga.

            status(

                'Hãy nhấp vào đoạn tuyến hoặc ' +

                'nhãn trọng số, không nhấp vào ga.'
            );

            return;
        }

        const e = findEdge(p); // Tìm tuyến dựa trên vị trí con trỏ.

        if (!e) { // Nếu không tìm thấy tuyến.

            status('Không tìm thấy tuyến tại vị trí này.');

            return;
        }


        // SUA TRONG SO

        if (mode === 'editEdge') { // Nếu chế độ hiện tại là sửa trọng số.

            const w = askWeight(

                'Chiều dài mới: ' +

                stations[e.u].name +

                ' – ' +

                stations[e.v].name,

                e.weight
            );

            if (w !== null) { // Chỉ cập nhật khi người dùng nhập hợp lệ.

                e.weight = w; // Thay trọng số cũ bằng giá trị mới.

                changed(); // Cập nhật kết quả và đồ thị.

                status('Đã sửa trọng số.');
            }
        }


        // XOA TUYEN DUONG

        else if (confirm(

            'Xóa tuyến ' +

            stations[e.u].name +

            ' – ' +

            stations[e.v].name +

            ' (' + e.weight + ' km)?'
        )) {

            for (let i = 0; i < edges.length; i++) { // Duyệt mảng cạnh để tìm chính đối tượng cần xóa.
                if (edges[i] === e) { // Nếu cạnh đang duyệt trùng đối tượng được chọn.
                    edges.splice(i, 1); // Xóa một phần tử tại vị trí i.
                    break; // Dừng vòng lặp vì đã xóa xong.
                }
            }

            changed(); // Cập nhật đồ thị sau khi xóa cạnh.

            status('Đã xóa tuyến.');
        }
    }
});


// ==================================================
// 16. BAT DAU KEO THA GA
// ==================================================

canvas.addEventListener('pointerdown', function (ev) { // Sự kiện bắt đầu kéo ga bằng con trỏ.

    if (

        mode !== 'moveStation' ||

        ev.button !== 0
    ) {

        return;
    }

    const p = point(ev);

    const s = findStation(p);

    if (!s) {

        return;
    }

    drag = {

        s,

        id: ev.pointerId,

        dx: p.x - s.x,

        dy: p.y - s.y
    };

    canvas.setPointerCapture(ev.pointerId);

    canvas.style.cursor = 'grabbing';
});


// ==================================================
// 17. DI CHUYEN GA
// ==================================================

canvas.addEventListener('pointermove', function (ev) { // Sự kiện di chuyển con trỏ trong khi kéo ga.

    if (

        !drag ||

        drag.id !== ev.pointerId
    ) {

        return;
    }

    const p = point(ev);

    const b = mapBounds || {

        x: 0,

        y: 0,

        width: canvas.width,

        height: canvas.height
    };

    const next = {

        x: Math.max(

            b.x,

            Math.min(

                b.x + b.width,

                p.x - drag.dx
            )
        ),

        y: Math.max(

            b.y,

            Math.min(

                b.y + b.height,

                p.y - drag.dy
            )
        )
    };

    if (!tooClose(next, drag.s)) { // Chỉ cập nhật vị trí nếu không quá gần ga khác.

        drag.s.x = next.x;
        drag.s.y = next.y;

        dataVersion++;

        drawGraph();
    }
});


// ==================================================
// 18. KET THUC KEO THA
// ==================================================

function endDrag(ev) { // Hàm kết thúc thao tác kéo.

    if (drag && drag.id === ev.pointerId) {

        drag = null;

        canvas.style.cursor =

            mode === 'moveStation'

                ? 'grab'

                : 'default';

        status('Đã di chuyển ga; trọng số không đổi.');
    }
}

const pointerEndEvents = [

    'pointerup',

    'pointercancel',

    'lostpointercapture'

];
for (let i = 0; i < pointerEndEvents.length; i++) { // Duyệt các loại sự kiện có thể kết thúc thao tác kéo.
    const event = pointerEndEvents[i];

    canvas.addEventListener(event, endDrag); // Gắn cùng hàm endDrag cho từng sự kiện.
}


// ==================================================
// 19. HUY CONG CU BANG ESC
// ==================================================

document.addEventListener('keydown', function (ev) { // Lắng nghe phím bấm trên trang.

    if (ev.key === 'Escape') { // Nếu người dùng nhấn Escape.

        setMode('none');
    }
});


// ==================================================
// 20. KIEM TRA CANH THUOC MST
// ==================================================

function isMSTEdge(e) { // Kiểm tra một cạnh có thuộc kết quả MST không.
    for (let i = 0; i < mstEdges.length; i++) { // Duyệt các cạnh MST đã chọn.
        const v = mstEdges[i];
        if (sameEdge(v, e) && v.weight === e.weight) { // So sánh cả hai đầu mút và trọng số.
            return true; // Cạnh thuộc MST.
        }
    }
    return false; // Không tìm thấy cạnh trong MST.
}


// ==================================================
// 21. VE TOAN BO DO THI
// ==================================================

function drawGraph() { // Hàm vẽ lại toàn bộ mạng lưới đường sắt.

    ctx.clearRect(

        0,

        0,

        canvas.width,

        canvas.height
    );


    // VE ANH BAN DO

    if (mapImage) { // Nếu có ảnh bản đồ thì vẽ ảnh nền.

        ctx.drawImage(

            mapImage,

            mapBounds.x,

            mapBounds.y,

            mapBounds.width,

            mapBounds.height
        );
    }


    // VE CAC TUYEN DUONG

    for (let i = 0; i < edges.length; i++) { // Duyệt danh sách cạnh để vẽ tuyến.
        const e = edges[i];

        const a = stations[e.u];

        const b = stations[e.v];

        const selected = isMSTEdge(e);

        ctx.beginPath();

        ctx.moveTo(a.x, a.y);

        ctx.lineTo(b.x, b.y);

        if (selected) { // Nếu cạnh được chọn vào MST.
            ctx.strokeStyle = '#16a34a';
            ctx.lineWidth = 5;
        } else if (mstCalculated) {
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
        } else {
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
        }

        ctx.setLineDash(

            mstCalculated && !selected

                ? [8, 6]

                : []
        );

        ctx.stroke();

        ctx.setLineDash([]);
    }


    // VE TRONG SO

    for (let i = 0; i < edges.length; i++) { // Duyệt cạnh để vẽ các nhãn trọng số.
        const e = edges[i];

        const l = edgeLabel(e);

        ctx.fillStyle =

            isMSTEdge(e)

                ? '#dcfce7'

                : 'white';

        ctx.fillRect(

            l.x - l.w / 2,

            l.y - 11,

            l.w,

            22
        );

        ctx.fillStyle =

            isMSTEdge(e)

                ? '#15803d'

                : '#334155';

        ctx.textAlign = 'center';

        ctx.textBaseline = 'middle';

        ctx.fillText(

            l.text,

            l.x,

            l.y
        );
    }


    // VE CAC GA

    for (let i = 0; i < stations.length; i++) { // Duyệt các ga để vẽ điểm biểu diễn ga.
        const s = stations[i];

        ctx.beginPath();

        ctx.arc(

            s.x,

            s.y,

            18,

            0,

            Math.PI * 2
        );

        ctx.fillStyle =

            s === selectedStation

                ? '#ea580c'

                : '#2563eb';

        ctx.fill();

        ctx.strokeStyle = 'white';

        ctx.lineWidth = 3;

        ctx.stroke();

        ctx.fillStyle = 'white';

        ctx.font = 'bold 16px Arial';

        ctx.textAlign = 'center';

        ctx.textBaseline = 'middle';

        ctx.fillText(

            s.id,

            s.x,

            s.y
        );
    }


    // VE TEN GA

    for (let i = 0; i < stations.length; i++) { // Duyệt ga để hiển thị tên.
        const s = stations[i];

        ctx.font = 'bold 14px Arial';

        const w = Math.min(

            ctx.measureText(s.name).width,

            canvas.width - 16

        ) + 12;

        const x = Math.max(

            w / 2,

            Math.min(

                canvas.width - w / 2,

                s.x
            )
        );

        const y =

            s.y + 46 > canvas.height

                ? s.y - 34

                : s.y + 34;

        ctx.fillStyle = '#fffffff2';

        ctx.fillRect(

            x - w / 2,

            y - 12,

            w,

            24
        );

        ctx.fillStyle = '#102747';

        ctx.fillText(

            s.name,

            x,

            y,

            w - 12
        );
    }
}


// ==================================================
// 22. CHAY THUAT TOAN KRUSKAL
// ==================================================

$('runMST').onclick = async function () { // Sự kiện nhấn nút Tìm cây khung nhỏ nhất.

    if (isCalculating) { // Nếu một yêu cầu đang được xử lý thì không gửi thêm.

        return;
    }

    if (!stations.length) { // Kiểm tra đã có ít nhất một ga chưa.

        alert('Vui lòng thêm ga.');

        return;
    }

    if (edges.length < stations.length - 1) { // Nếu số cạnh ít hơn n - 1 thì không thể có MST.

        alert('Không đủ tuyến để tạo cây khung.');

        return;
    }

    if (totalInput() > MAX) { // Kiểm tra tổng trọng số nằm trong giới hạn int.

        alert('Tổng trọng số vượt giới hạn.');

        return;
    }

    const version = graphVersion; // Ghi lại phiên bản đồ thị trước khi gửi yêu cầu.

    isCalculating = true; // Đánh dấu đang tính MST để chống nhấp lặp.

    $('runMST').disabled = true; // Tạm khóa nút tính MST.

    status('Đang chạy Kruskal...');

    try {

        const response = await fetch('/mst', { // Gửi yêu cầu bất đồng bộ đến API C++.

            method: 'POST', // Dùng phương thức HTTP POST để gửi dữ liệu.

            headers: {

                'Content-Type': 'application/json' // Khai báo dữ liệu HTTP request có dạng JSON.
            },

            body: JSON.stringify({ // Chuyển đối tượng JavaScript thành chuỗi JSON.

                n: stations.length, // Gửi số đỉnh.

                edges // Gửi danh sách cạnh.
            })
        });

        const result = await response.json(); // Đọc kết quả trả về thành đối tượng JavaScript.

        if (version !== graphVersion) { // Nếu đồ thị đã thay đổi trong thời gian chờ thì bỏ kết quả cũ.

            return;
        }

        if (!response.ok) { // Kiểm tra mã HTTP phản hồi thành công hay không.

            throw Error(

                result.error || 'Lỗi server'
            );
        }

        if (!result.isConnected) { // Nếu server báo đồ thị không liên thông.

            resetMST(); // Xóa kết quả MST cũ.

            drawGraph(); // Vẽ đồ thị không tô màu MST.

            status('Đồ thị không liên thông.');

            alert('Không tồn tại MST.'); // Thông báo không tồn tại MST.

            return;
        }

        mstEdges = result.selectedEdges; // Lấy danh sách cạnh MST do C++ trả về.

        
        mstCalculated = true; // Đánh dấu đã có kết quả hợp lệ.

        $('totalWeight').textContent = result.totalWeight + ' km'; // Hiển thị tổng chiều dài MST.

        updateStatistics(); // Cập nhật các thông số kết quả.


        setMode('none'); // Thoát công cụ và vẽ lại đồ thị.

        status(

            'MST gồm ' +

            mstEdges.length +

            ' tuyến, tổng ' +

            result.totalWeight +

            ' km.'
        );

    } catch (e) { // Xử lý lỗi xảy ra trong quá trình gọi server.

        if (version === graphVersion) { // Chỉ xử lý lỗi nếu vẫn là phiên bản đồ thị đã gửi.

            resetMST(); // Xóa kết quả không hợp lệ.

            drawGraph();

            status('Lỗi tính MST.');

            alert(e.message);
        }

    } finally { // Khối luôn chạy sau khi yêu cầu kết thúc, kể cả lỗi.

        isCalculating = false; // Đánh dấu đã kết thúc tính MST.

        $('runMST').disabled = false; // Mở lại nút tìm MST.
    }
};


// ==================================================
// 23. TAO DOI TUONG CHON FILE
// ==================================================

function fileInput(accept) { // Tạo thành phần chọn tệp với định dạng cho phép.

    const input = document.createElement('input');

    input.type = 'file';

    input.accept = accept;

    input.hidden = true;

    document.body.append(input);

    return input;
}

const mapInput = fileInput(

    'image/png,image/jpeg,image/webp'
);

const jsonInput = fileInput(

    '.json,application/json'
);


// ==================================================
// 24. DOC FILE ANH
// ==================================================

function readImage(file) { // Đọc tệp ảnh thành dữ liệu dạng URL.

    return new Promise(function (resolve, reject) {

        const r = new FileReader(); // FileReader cho phép đọc tệp người dùng đã chọn.

        r.onload = function () { resolve(r.result); };

        r.onerror = function () { reject(Error('Không đọc được ảnh.')); };

        r.readAsDataURL(file);
    });
}

function loadImage(src) { // Tải ảnh từ nguồn dữ liệu để có kích thước thực.

    return new Promise(function (resolve, reject) {

        const image = new Image(); // Tạo đối tượng ảnh trong trình duyệt.

        image.onload = function () { resolve(image); };

        image.onerror = function () { reject(Error('Ảnh không hợp lệ.')); };

        image.src = src;
    });
}


// ==================================================
// 25. TAI BAN DO
// ==================================================

$('loadMap').onclick = function () {

    mapInput.value = '';

    mapInput.click();
};

mapInput.onchange = async function () {

    const file = mapInput.files[0];

    if (!file) {

        return;
    }

    const token = ++loadVersion;

    const version = dataVersion;

    try {

        if (![

            'image/png',

            'image/jpeg',

            'image/webp'

        ].includes(file.type)) {

            throw Error('Chọn PNG, JPG hoặc WebP.');
        }

        const image = await loadImage( // Chờ kết quả tải ảnh trước khi xử lý bản đồ.

            await readImage(file)
        );

        if (

            token !== loadVersion ||

            version !== dataVersion
        ) {

            return;
        }

        if (

            stations.length &&

            !confirm(

                'Thay bản đồ sẽ xóa đồ thị hiện tại. ' +

                'Tiếp tục?'
            )
        ) {

            return;
        }

        mapImage = image;

        mapBounds = boundsFor(image);

        stations = [];

        edges = [];

        changed();
        setMode('none');

        status('Đã tải bản đồ.');

    } catch (e) {

        if (token === loadVersion) {

            alert(e.message);
        }
    }
};

// ==================================================
// XOA ANH BAN DO
// ==================================================

$('removeMap').onclick = function () {

    if (mapImage === null) { // Nếu không có ảnh nền thì không cần xóa.
        status('Chưa có ảnh bản đồ.');
        return;
    }

    if (!confirm('Xóa ảnh bản đồ và giữ lại đồ thị?')) { // Hỏi xác nhận xóa ảnh nhưng vẫn giữ đồ thị.
        return;
    }

    loadVersion++;
    dataVersion++;

    mapImage = null;
    mapBounds = null;

    mapInput.value = '';

    setMode('none');

    status('Đã xóa ảnh bản đồ.');
};

// ==================================================
// 26. XOA TOAN BO DO THI
// ==================================================

$('clearMap').onclick = function () {

    if (!confirm(

        'Xóa toàn bộ ga và tuyến đường?'
    )) {

        return;
    }

    loadVersion++;

    stations = [];

    edges = [];

    changed();
    setMode('none');

    status('Đã xóa đồ thị, giữ ảnh bản đồ.');
};


// ==================================================
// 27. EXPORT JSON
// ==================================================

$('exportData').onclick = function () {

    const data = {

        version: 1,

        projectName: 'Railway-MST',

        canvasWidth: canvas.width,

        canvasHeight: canvas.height,

        mapImage: mapImage

            ? mapImage.src

            : null,

        stations,

        edges
    };

    const url = URL.createObjectURL(

        new Blob(

            [JSON.stringify(data, null, 4)], // Chuyển dữ liệu dự án sang JSON có thụt lề 4 dấu cách.

            { type: 'application/json' }
        )
    );

    const a = document.createElement('a');

    a.href = url;

    a.download = 'railway-map.json';

    document.body.append(a);

    a.click();

    a.remove();

    setTimeout(

        function () { URL.revokeObjectURL(url); }, // Giải phóng URL tạm sau khi tải tệp.

        1000
    );
};


// ==================================================
// 28. KIEM TRA FILE JSON
// ==================================================

function validateProject(d) { // Kiểm tra JSON dự án trước khi nhập vào chương trình.

    if (

        !d ||

        d.version !== 1 || // Kiểm tra phiên bản định dạng lưu.

        d.projectName !== 'Railway-MST' || // Kiểm tra đúng tên dự án.

        d.canvasWidth !== canvas.width || // Chiều rộng Canvas phải tương thích.

        d.canvasHeight !== canvas.height || // Chiều cao Canvas phải tương thích.

        !Array.isArray(d.stations) || // Danh sách ga phải là mảng.

        !Array.isArray(d.edges) // Danh sách tuyến phải là mảng.
    ) {

        throw Error('Định dạng JSON không tương thích.'); // Báo lỗi nếu sai định dạng.
    }

    if (

        d.mapImage !== null &&

        (

            typeof d.mapImage !== 'string' ||

            !/^data:image\/(png|jpeg|webp);base64,/i
                .test(d.mapImage)
        )
    ) {

        throw Error('Ảnh không hợp lệ.');
    }


    if (d.stations.length > 10000 || d.edges.length > 100000) { // Kiểm tra giới hạn số ga, số tuyến.
        throw Error('Đồ thị vượt giới hạn xử lý.');
    }

    // KIEM TRA CAC GA

    for (let i = 0; i < d.stations.length; i++) { // Duyệt từng ga để kiểm tra dữ liệu.

        const s = d.stations[i];

        if (

            !s ||

            s.id !== i || // Kiểm tra id đúng vị trí chỉ số trong mảng.

            !Number.isFinite(s.x) || // Hoành độ phải là số hữu hạn.

            !Number.isFinite(s.y) || // Tung độ phải là số hữu hạn.

            s.x < 0 ||

            s.y < 0 ||

            s.x > canvas.width ||

            s.y > canvas.height
        ) {

            throw Error('Dữ liệu ga không hợp lệ.');
        }
    }


    // KIEM TRA CAC GA CO BI CHONG LAN KHONG
    for (let i = 0; i < d.stations.length; i++) { // Duyệt các ga làm ga thứ nhất của cặp.
        for (let j = i + 1; j < d.stations.length; j++) { // Duyệt các ga còn lại để tránh kiểm tra một cặp hai lần.
            const a = d.stations[i];
            const b = d.stations[j];
            if (Math.hypot(a.x - b.x, a.y - b.y) < 36) { // Nếu hai ga cách nhau dưới 36 pixel thì không hợp lệ.
                throw Error('Hai ga quá gần hoặc trùng vị trí.');
            }
        }
    }

    // KIEM TRA CAC TUYEN DUONG

    // Dùng Set để kiểm tra cạnh trùng nhanh, tránh hai vòng for trên nhiều cạnh.
    const keys = new Set(); // Dùng Set lưu mã tuyến đã gặp để phát hiện trùng nhanh.

    let total = 0; // Khởi tạo tổng trọng số tệp nhập.

    for (let i = 0; i < d.edges.length; i++) { // Kiểm tra từng cạnh trong danh sách.
        const e = d.edges[i];

        if (

            !e ||

            !Number.isInteger(e.u) || // Chỉ số ga đầu phải là số nguyên.

            !Number.isInteger(e.v) || // Chỉ số ga cuối phải là số nguyên.

            e.u < 0 ||

            e.v < 0 ||

            e.u >= d.stations.length || // Ga đầu không được vượt số ga.

            e.v >= d.stations.length || // Ga cuối không được vượt số ga.

            e.u === e.v || // Không được nối một ga với chính nó.

            !Number.isSafeInteger(e.weight) || // Trọng số phải là số nguyên an toàn.

            e.weight <= 0 // Chiều dài phải dương.
        ) {

            throw Error('Tuyến không hợp lệ.');
        }

        const key =

            Math.min(e.u, e.v) +

            '-' +

            Math.max(e.u, e.v); // Tạo mã cặp đầu mút theo thứ tự tăng dần, không phụ thuộc hướng.

        if (keys.has(key)) { // Kiểm tra mã tuyến đã có trong Set hay chưa.

            throw Error('Tuyến trùng lặp.');
        }

        keys.add(key); // Ghi nhận mã tuyến mới.

        total += e.weight; // Cộng trọng số vào tổng.

        if (total > MAX) { // Báo lỗi nếu tổng vượt giới hạn backend.

            throw Error('Tổng trọng số vượt giới hạn.');
        }
    }
}


// ==================================================
// 29. IMPORT JSON
// ==================================================

$('importData').onclick = function () {

    jsonInput.value = '';

    jsonInput.click();
};

jsonInput.onchange = async function () {

    const file = jsonInput.files[0];

    if (!file) {

        return;
    }

    const token = ++loadVersion;

    const version = dataVersion;

    try {

        const d = JSON.parse(await file.text()); // Đọc nội dung tệp rồi phân tích thành JSON.

        validateProject(d);

        const image = d.mapImage

            ? await loadImage(d.mapImage)

            : null;

        const b = boundsFor(image);

        if (

            token !== loadVersion ||

            version !== dataVersion
        ) {

            return;
        }

        for (let i = 0; i < d.stations.length; i++) { // Duyệt các ga để kiểm tra vị trí trên ảnh nền.
            const s = d.stations[i];
            if (!inside(s.x, s.y, b)) { // Kiểm tra ga có nằm trong phạm vi bản đồ không.
                throw Error('Có ga nằm ngoài bản đồ.');
            }
        }

        if (

            (stations.length || edges.length || mapImage) &&

            !confirm('Thay thế dữ liệu hiện tại?')
        ) {

            return;
        }

        stations = [];
        for (let i = 0; i < d.stations.length; i++) { // Duyệt dữ liệu các ga hợp lệ.
            const s = d.stations[i];
            stations.push({id: s.id, name: nameOf(s.name, s.id), x: s.x, y: s.y}); // Khôi phục các ga vào mảng đang sử dụng.
        }
        edges = [];
        for (let i = 0; i < d.edges.length; i++) { // Duyệt dữ liệu các tuyến hợp lệ.
            const e = d.edges[i];
            edges.push({u: e.u, v: e.v, weight: e.weight}); // Khôi phục các cạnh vào mảng đang sử dụng.
        }

        mapImage = image;

        mapBounds = b;

        changed();
        setMode('none');

        status('Import thành công.');

    } catch (e) {

        if (

            token === loadVersion &&

            version === dataVersion
        ) {

            alert('Import thất bại: ' + e.message);
        }
    }
};


// ==================================================
// 30. KHOI TAO CHUONG TRINH
// ==================================================

setMode('none');

updateStatistics();
