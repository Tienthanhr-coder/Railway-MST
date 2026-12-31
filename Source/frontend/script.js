// ==================================================
// 1. KHOI TAO DU LIEU
// ==================================================

function $(id) {
    return document.getElementById(id);
}

const canvas = $('graphCanvas');
const ctx = canvas.getContext('2d');

const MAX = 2147483647;

let stations = [];
let edges = [];
let mstEdges = [];

let mapImage = null;
let mapBounds = null;

let mode = 'none';
let selectedStation = null;
let drag = null;

let mstCalculated = false;
let isCalculating = false;

let graphVersion = 0;
let dataVersion = 0;
let loadVersion = 0;


// ==================================================
// 2. HUONG DAN SU DUNG CONG CU
// ==================================================

const messages = {

    none: 'Chọn công cụ để bắt đầu.',

    addStation: 'Nhấp vào bản đồ để thêm ga.',

    addEdge: 'Chọn ga thứ nhất.',

    renameStation: 'Nhấp vào ga cần đổi tên.',

    moveStation: 'Giữ chuột trái và kéo ga.',

    editEdge: 'Nhấp vào tuyến hoặc trọng số cần sửa.',

    deleteStation: 'Nhấp vào ga cần xóa.',

    deleteEdge: 'Nhấp vào tuyến hoặc trọng số cần xóa.'
};

const toolKeys = Object.keys(messages);

function status(text) {

    $('toolStatus').textContent = text;
}


// ==================================================
// 3. QUAN LY TRANG THAI CONG CU
// ==================================================

function setMode(value) {

    drag = null;

    mode = value;

    selectedStation = null;

    for (let i = 0; i < toolKeys.length; i++) {
        const key = toolKeys[i];

        if (key !== 'none') {

            $(key).classList.toggle(
                'active',
                key === mode
            );
        }
    }

    if (mode === 'moveStation') {
        canvas.style.cursor = 'grab';
    } else if (mode === 'addStation') {
        canvas.style.cursor = 'crosshair';
    } else if (mode === 'none') {
        canvas.style.cursor = 'default';
    } else {
        canvas.style.cursor = 'pointer';
    }

    status(messages[mode]);

    drawGraph();
}

for (let i = 0; i < toolKeys.length; i++) {
        const key = toolKeys[i];

    if (key !== 'none') {

        $(key).onclick = function () { setMode(key); };
    }
}


// ==================================================
// 4. CAP NHAT KET QUA VA THONG KE
// ==================================================

function resetMST() {

    mstEdges = [];

    mstCalculated = false;

    graphVersion++;

    dataVersion++;

    $('totalWeight').textContent = '0 km';

    $('mstEdgeCount').textContent = '—';
}


function updateStatistics() {

    $('stationCount').textContent = stations.length;

    $('edgeCount').textContent = edges.length;

    let originalWeight = 0;

    for (let i = 0; i < edges.length; i++) {

        originalWeight += edges[i].weight;
    }

    $('originalWeight').textContent =
        originalWeight + ' km';

    if (mstCalculated) {

        $('mstEdgeCount').textContent =
            mstEdges.length;

    } else {

        $('mstEdgeCount').textContent = '—';
    }
}


function changed() {

    resetMST();

    updateStatistics();

    drawGraph();
}





// ==================================================
// 5. XU LY TEN GA
// ==================================================

function nameOf(name, id) {

    return typeof name === 'string' && name.trim()

        ? name.trim().slice(0, 60)

        : 'Ga ' + id;
}


// ==================================================
// 6. TINH KICH THUOC BAN DO
// ==================================================

function boundsFor(image) {

    if (!image) {

        return null;
    }

    const scale = Math.min(

        canvas.width / image.width,

        canvas.height / image.height
    );

    const width = image.width * scale;

    const height = image.height * scale;

    return {

        x: (canvas.width - width) / 2,

        y: (canvas.height - height) / 2,

        width,

        height
    };
}


// ==================================================
// 7. KIEM TRA VI TRI TRONG BAN DO
// ==================================================

function inside(x, y, b = mapBounds) {

    b = b || {

        x: 0,

        y: 0,

        width: canvas.width,

        height: canvas.height
    };

    return (

        x >= b.x - 0.001 &&

        y >= b.y - 0.001 &&

        x <= b.x + b.width + 0.001 &&

        y <= b.y + b.height + 0.001
    );
}


// ==================================================
// 8. LAY TOA DO CHUOT
// ==================================================

function point(ev) {

    const r = canvas.getBoundingClientRect();

    return {

        x: (ev.clientX - r.left - canvas.clientLeft)
            * canvas.width / canvas.clientWidth,

        y: (ev.clientY - r.top - canvas.clientTop)
            * canvas.height / canvas.clientHeight
    };
}


// ==================================================
// 9. TIM GA TAI VI TRI CHUOT
// ==================================================

function findStation(p) {
    for (let i = 0; i < stations.length; i++) {
        const s = stations[i];
        if (Math.hypot(s.x - p.x, s.y - p.y) <= 18) {
            return s;
        }
    }
    return null;
}

function tooClose(p, except = null) {
    for (let i = 0; i < stations.length; i++) {
        const s = stations[i];
        if (s !== except && Math.hypot(s.x - p.x, s.y - p.y) < 36) {
            return true;
        }
    }
    return false;
}


// ==================================================
// 10. KIEM TRA CANH VA TRONG SO
// ==================================================

function sameEdge(a, b) {

    return (

        a.u === b.u && a.v === b.v

    ) || (

        a.u === b.v && a.v === b.u
    );
}

function totalInput() {
    let sum = 0;
    for (let i = 0; i < edges.length; i++) {
        sum += edges[i].weight;
    }
    return sum;
}

function askWeight(message, old = 0) {

    const input = prompt(

        message,

        old ? String(old) : ''
    );

    if (input === null) {

        return null;
    }

    const w = Number(input);

    if (

        !Number.isSafeInteger(w) ||

        w <= 0 ||

        totalInput() - old + w > MAX
    ) {

        alert(

            'Nhập số nguyên dương; tổng trọng số ' +

            'không được vượt ' + MAX + '.'
        );

        return null;
    }

    return w;
}


// ==================================================
// 11. TINH KHOANG CACH TU DIEM DEN CANH
// ==================================================

function segmentDistance(p, a, b) {

    const dx = b.x - a.x;

    const dy = b.y - a.y;

    const t = Math.max(

        0,

        Math.min(

            1,

            (

                (p.x - a.x) * dx +

                (p.y - a.y) * dy

            ) / (dx * dx + dy * dy || 1)
        )
    );

    return Math.hypot(

        p.x - a.x - t * dx,

        p.y - a.y - t * dy
    );
}


// ==================================================
// 12. TINH VI TRI NHAN TRONG SO
// ==================================================

function edgeLabel(e) {

    const a = stations[e.u];

    const b = stations[e.v];

    const dx = b.x - a.x;

    const dy = b.y - a.y;

    const len = Math.hypot(dx, dy) || 1;

    ctx.font = 'bold 14px Arial';

    const text = e.weight + ' km';

    const w = ctx.measureText(text).width + 12;

    return {

        x: Math.max(

            w / 2,

            Math.min(

                canvas.width - w / 2,

                (a.x + b.x) / 2 - dy / len * 17
            )
        ),

        y: Math.max(

            11,

            Math.min(

                canvas.height - 11,

                (a.y + b.y) / 2 + dx / len * 17
            )
        ),

        w,

        text
    };
}


// ==================================================
// 13. TIM TUYEN DUONG DUOC CHON
// ==================================================

function findEdge(p) {

    // Uu tien tim theo nhan trong so

    for (let i = edges.length - 1; i >= 0; i--) {

        const l = edgeLabel(edges[i]);

        if (

            Math.abs(p.x - l.x) <= l.w / 2 &&

            Math.abs(p.y - l.y) <= 11
        ) {

            return edges[i];
        }
    }

    // Tim theo khoang cach den doan thang

    let best = null;

    let d = 12;

    for (let i = 0; i < edges.length; i++) {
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

    return best;
}


// ==================================================
// 14. XOA GA VA CAP NHAT ID
// ==================================================

function deleteStation(s) {

    if (!confirm(

        'Xóa ' + s.name +

        ' và tất cả tuyến nối với ga này?'
    )) {

        return;
    }

    const id = s.id;

    // Xoa tat ca canh noi voi ga

    const remainingEdges = [];
    for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        if (e.u === id || e.v === id) {
            continue;
        }
        let u = e.u;
        let v = e.v;
        if (u > id) {
            u--;
        }
        if (v > id) {
            v--;
        }
        remainingEdges.push({u: u, v: v, weight: e.weight});
    }
    edges = remainingEdges;

    // Xoa ga khoi danh sach

    stations.splice(id, 1);

    // Danh lai ID

    for (let i = 0; i < stations.length; i++) {
        stations[i].id = i;
    }

    selectedStation = null;

    changed();

    status('Đã xóa ga và cập nhật ID.');
}


// ==================================================
// 15. XU LY NHAP CHUOT TREN CANVAS
// ==================================================

canvas.addEventListener('click', function (ev) {

    if (

        mode === 'none' ||

        mode === 'moveStation'
    ) {

        return;
    }

    const p = point(ev);

    const s = findStation(p);


    // THEM GA

    if (mode === 'addStation') {

        if (!inside(p.x, p.y) || tooClose(p)) {

            status(

                'Vị trí ngoài bản đồ hoặc quá gần ga khác.'
            );

            return;
        }

        const id = stations.length;

        const input = prompt(

            'Nhập tên ga:',

            'Ga ' + id
        );

        if (input === null) {

            return;
        }

        stations.push({

            id,

            name: nameOf(input, id),

            x: p.x,
            y: p.y
        });

        changed();

        status('Đã thêm ga.');
    }


    // DOI TEN GA

    else if (mode === 'renameStation' && s) {

        const input = prompt(

            'Tên mới:',

            s.name
        );

        if (input !== null) {

            s.name = nameOf(input, s.id);

            dataVersion++;

            drawGraph();

            status('Đã đổi tên ga.');
        }
    }


    // XOA GA

    else if (mode === 'deleteStation' && s) {

        deleteStation(s);
    }


    // NOI HAI GA

    else if (mode === 'addEdge' && s) {

        if (!selectedStation) {

            selectedStation = s;

            status('Chọn ga thứ hai.');

            drawGraph();

            return;
        }

        let duplicate = false;
        for (let i = 0; i < edges.length; i++) {
            if (sameEdge(edges[i], {u: s.id, v: selectedStation.id})) {
                duplicate = true;
                break;
            }
        }
        if (s === selectedStation || duplicate) {

            alert(

                'Không thể nối ga với chính nó ' +

                'hoặc tạo tuyến trùng.'
            );

            return;
        }

        const w = askWeight(

            'Chiều dài từ ' +

            selectedStation.name +

            ' đến ' +

            s.name +

            ' (km):'
        );

        if (w !== null) {

            edges.push({

                u: selectedStation.id,

                v: s.id,

                weight: w
            });

            selectedStation = null;

            changed();

            status('Đã tạo tuyến. Chọn ga thứ nhất.');
        }
    }


    // SUA TRONG SO HOAC XOA TUYEN

    else if (

        mode === 'editEdge' ||

        mode === 'deleteEdge'
    ) {

        if (s) {

            status(

                'Hãy nhấp vào đoạn tuyến hoặc ' +

                'nhãn trọng số, không nhấp vào ga.'
            );

            return;
        }

        const e = findEdge(p);

        if (!e) {

            status('Không tìm thấy tuyến tại vị trí này.');

            return;
        }


        // SUA TRONG SO

        if (mode === 'editEdge') {

            const w = askWeight(

                'Chiều dài mới: ' +

                stations[e.u].name +

                ' – ' +

                stations[e.v].name,

                e.weight
            );

            if (w !== null) {

                e.weight = w;

                changed();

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

            for (let i = 0; i < edges.length; i++) {
                if (edges[i] === e) {
                    edges.splice(i, 1);
                    break;
                }
            }

            changed();

            status('Đã xóa tuyến.');
        }
    }
});


// ==================================================
// 16. BAT DAU KEO THA GA
// ==================================================

canvas.addEventListener('pointerdown', function (ev) {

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

canvas.addEventListener('pointermove', function (ev) {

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

    if (!tooClose(next, drag.s)) {

        drag.s.x = next.x;
        drag.s.y = next.y;

        dataVersion++;

        drawGraph();
    }
});


// ==================================================
// 18. KET THUC KEO THA
// ==================================================

function endDrag(ev) {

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
for (let i = 0; i < pointerEndEvents.length; i++) {
    const event = pointerEndEvents[i];

    canvas.addEventListener(event, endDrag);
}


// ==================================================
// 19. HUY CONG CU BANG ESC
// ==================================================

document.addEventListener('keydown', function (ev) {

    if (ev.key === 'Escape') {

        setMode('none');
    }
});


// ==================================================
// 20. KIEM TRA CANH THUOC MST
// ==================================================

function isMSTEdge(e) {
    for (let i = 0; i < mstEdges.length; i++) {
        const v = mstEdges[i];
        if (sameEdge(v, e) && v.weight === e.weight) {
            return true;
        }
    }
    return false;
}


// ==================================================
// 21. VE TOAN BO DO THI
// ==================================================

function drawGraph() {

    ctx.clearRect(

        0,

        0,

        canvas.width,

        canvas.height
    );


    // VE ANH BAN DO

    if (mapImage) {

        ctx.drawImage(

            mapImage,

            mapBounds.x,

            mapBounds.y,

            mapBounds.width,

            mapBounds.height
        );
    }


    // VE CAC TUYEN DUONG

    for (let i = 0; i < edges.length; i++) {
        const e = edges[i];

        const a = stations[e.u];

        const b = stations[e.v];

        const selected = isMSTEdge(e);

        ctx.beginPath();

        ctx.moveTo(a.x, a.y);

        ctx.lineTo(b.x, b.y);

        if (selected) {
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

    for (let i = 0; i < edges.length; i++) {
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

    for (let i = 0; i < stations.length; i++) {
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

    for (let i = 0; i < stations.length; i++) {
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

$('runMST').onclick = async function () {

    if (isCalculating) {

        return;
    }

    if (!stations.length) {

        alert('Vui lòng thêm ga.');

        return;
    }

    if (edges.length < stations.length - 1) {

        alert('Không đủ tuyến để tạo cây khung.');

        return;
    }

    if (totalInput() > MAX) {

        alert('Tổng trọng số vượt giới hạn.');

        return;
    }

    const version = graphVersion;

    isCalculating = true;

    $('runMST').disabled = true;

    status('Đang chạy Kruskal...');

    try {

        const response = await fetch('/mst', {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json'
            },

            body: JSON.stringify({

                n: stations.length,

                edges
            })
        });

        const result = await response.json();

        if (version !== graphVersion) {

            return;
        }

        if (!response.ok) {

            throw Error(

                result.error || 'Lỗi server'
            );
        }

        if (!result.isConnected) {

            resetMST();

            drawGraph();

            status('Đồ thị không liên thông.');

            alert('Không tồn tại MST.');

            return;
        }

        mstEdges = result.selectedEdges;

        
        mstCalculated = true;

        $('totalWeight').textContent = result.totalWeight + ' km';

        updateStatistics();


        setMode('none');

        status(

            'MST gồm ' +

            mstEdges.length +

            ' tuyến, tổng ' +

            result.totalWeight +

            ' km.'
        );

    } catch (e) {

        if (version === graphVersion) {

            resetMST();

            drawGraph();

            status('Lỗi tính MST.');

            alert(e.message);
        }

    } finally {

        isCalculating = false;

        $('runMST').disabled = false;
    }
};


// ==================================================
// 23. TAO DOI TUONG CHON FILE
// ==================================================

function fileInput(accept) {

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

function readImage(file) {

    return new Promise(function (resolve, reject) {

        const r = new FileReader();

        r.onload = function () { resolve(r.result); };

        r.onerror = function () { reject(Error('Không đọc được ảnh.')); };

        r.readAsDataURL(file);
    });
}

function loadImage(src) {

    return new Promise(function (resolve, reject) {

        const image = new Image();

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

        const image = await loadImage(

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

    if (mapImage === null) {
        status('Chưa có ảnh bản đồ.');
        return;
    }

    if (!confirm('Xóa ảnh bản đồ và giữ lại đồ thị?')) {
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

            [JSON.stringify(data, null, 4)],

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

        function () { URL.revokeObjectURL(url); },

        1000
    );
};


// ==================================================
// 28. KIEM TRA FILE JSON
// ==================================================

function validateProject(d) {

    if (

        !d ||

        d.version !== 1 ||

        d.projectName !== 'Railway-MST' ||

        d.canvasWidth !== canvas.width ||

        d.canvasHeight !== canvas.height ||

        !Array.isArray(d.stations) ||

        !Array.isArray(d.edges)
    ) {

        throw Error('Định dạng JSON không tương thích.');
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


    if (d.stations.length > 10000 || d.edges.length > 100000) {
        throw Error('Đồ thị vượt giới hạn xử lý.');
    }

    // KIEM TRA CAC GA

    for (let i = 0; i < d.stations.length; i++) {

        const s = d.stations[i];

        if (

            !s ||

            s.id !== i ||

            !Number.isFinite(s.x) ||

            !Number.isFinite(s.y) ||

            s.x < 0 ||

            s.y < 0 ||

            s.x > canvas.width ||

            s.y > canvas.height
        ) {

            throw Error('Dữ liệu ga không hợp lệ.');
        }
    }


    // KIEM TRA CAC GA CO BI CHONG LAN KHONG
    for (let i = 0; i < d.stations.length; i++) {
        for (let j = i + 1; j < d.stations.length; j++) {
            const a = d.stations[i];
            const b = d.stations[j];
            if (Math.hypot(a.x - b.x, a.y - b.y) < 36) {
                throw Error('Hai ga quá gần hoặc trùng vị trí.');
            }
        }
    }

    // KIEM TRA CAC TUYEN DUONG

    // Dùng Set để kiểm tra cạnh trùng nhanh, tránh hai vòng for trên nhiều cạnh.
    const keys = new Set();

    let total = 0;

    for (let i = 0; i < d.edges.length; i++) {
        const e = d.edges[i];

        if (

            !e ||

            !Number.isInteger(e.u) ||

            !Number.isInteger(e.v) ||

            e.u < 0 ||

            e.v < 0 ||

            e.u >= d.stations.length ||

            e.v >= d.stations.length ||

            e.u === e.v ||

            !Number.isSafeInteger(e.weight) ||

            e.weight <= 0
        ) {

            throw Error('Tuyến không hợp lệ.');
        }

        const key =

            Math.min(e.u, e.v) +

            '-' +

            Math.max(e.u, e.v);

        if (keys.has(key)) {

            throw Error('Tuyến trùng lặp.');
        }

        keys.add(key);

        total += e.weight;

        if (total > MAX) {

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

        const d = JSON.parse(await file.text());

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

        for (let i = 0; i < d.stations.length; i++) {
            const s = d.stations[i];
            if (!inside(s.x, s.y, b)) {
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
        for (let i = 0; i < d.stations.length; i++) {
            const s = d.stations[i];
            stations.push({id: s.id, name: nameOf(s.name, s.id), x: s.x, y: s.y});
        }
        edges = [];
        for (let i = 0; i < d.edges.length; i++) {
            const e = d.edges[i];
            edges.push({u: e.u, v: e.v, weight: e.weight});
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
