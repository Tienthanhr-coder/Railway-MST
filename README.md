
#  Railway-MST

## Ứng dụng cây khung nhỏ nhất để xây dựng hệ thống đường sắt tối ưu

## 1. Giới thiệu đồ án

Railway-MST là đồ án cuối kỳ môn Lý thuyết đồ thị,
ứng dụng thuật toán Kruskal để tìm cây khung nhỏ nhất
(Minimum Spanning Tree - MST) trong bài toán xây dựng
mạng lưới đường sắt tối ưu.

Trong bài toán này:

- Mỗi đỉnh biểu diễn một ga đường sắt.
- Mỗi cạnh biểu diễn một tuyến đường kết nối hai ga.
- Trọng số của cạnh biểu diễn chiều dài tuyến đường (số nguyên dương, tính bằng km).
- Đồ thị được mô hình hóa dưới dạng đồ thị vô hướng có trọng số.

Mục tiêu của chương trình là lựa chọn các tuyến đường
có tổng chiều dài nhỏ nhất nhưng vẫn đảm bảo kết nối
toàn bộ các ga trong mạng lưới.

Ứng dụng sử dụng C++ để thực hiện thuật toán và
HTML, CSS, JavaScript để xây dựng giao diện web.

---

## 2. Các chức năng chính

### 2.1. Quản lý bản đồ

- Tải ảnh bản đồ từ máy tính.
- Hỗ trợ định dạng PNG, JPEG và WebP.
- Hiển thị bản đồ bằng HTML Canvas.
- Cho phép xây dựng đồ thị không cần ảnh bản đồ.

### 2.2. Quản lý ga đường sắt

- Thêm ga mới.
- Đặt tên và đổi tên ga.
- Di chuyển vị trí ga.
- Xóa ga khỏi mạng lưới.

### 2.3. Quản lý tuyến đường

- Kết nối hai ga.
- Nhập trọng số tuyến đường.
- Chỉnh sửa trọng số.
- Xóa tuyến đường.
- Kiểm tra tuyến đường trùng lặp.

### 2.4. Tìm cây khung nhỏ nhất

- Sắp xếp các cạnh theo trọng số tăng dần.
- Kiểm tra thành phần liên thông.
- Kiểm tra và tránh tạo thành chu trình.
- Lựa chọn các cạnh phù hợp.
- Tính tổng trọng số MST.
- Kiểm tra tính liên thông của đồ thị.
- Hiển thị các cạnh thuộc MST bằng màu xanh lá.

### 2.5. Mô phỏng thuật toán Kruskal

- Hiển thị danh sách các cạnh đã sắp xếp.
- Mô phỏng từng bước xét cạnh.
- Chuyển đến bước tiếp theo.
- Quay lại bước trước.
- Chạy mô phỏng tự động.
- Tạm dừng mô phỏng.
- Điều chỉnh tốc độ mô phỏng.
- Khởi động lại quá trình mô phỏng.
- Hiển thị các thành phần liên thông.
- Hiển thị tên hai ga đang xét và danh sách các thành phần liên thông.
- Giải thích lý do chấp nhận hoặc loại bỏ cạnh.
- Hiển thị trọng số tích lũy.

### 2.6. Thống kê cơ bản

- Số lượng ga.
- Số tuyến ban đầu.
- Số tuyến thuộc MST.
- Tổng chiều dài ban đầu.
- Tổng chiều dài MST.

### 2.7. Quản lý dữ liệu

- Import dữ liệu từ file JSON.
- Export dữ liệu sang file JSON.
- Lưu thông tin các ga và tuyến đường.
- Lưu ảnh bản đồ cùng dữ liệu đồ thị.
- Hỗ trợ các bộ dữ liệu mẫu.

### 2.8. Hướng dẫn sử dụng

- Tích hợp cửa sổ hướng dẫn trong ứng dụng.
- Giải thích chức năng các công cụ.
- Giải thích ý nghĩa màu sắc.
- Giới thiệu điều kiện tồn tại MST.
- Hướng dẫn sử dụng các bộ dữ liệu mẫu.

---

## 3. Công nghệ sử dụng

| Công nghệ | Vai trò |
|---|---|
| C++17 | Xử lý thuật toán và Backend |
| HTML5 | Xây dựng cấu trúc giao diện |
| CSS3 | Thiết kế giao diện |
| JavaScript | Xử lý tương tác người dùng |
| HTML Canvas | Vẽ bản đồ và đồ thị |
| Fetch API | Giao tiếp với Backend |
| cpp-httplib | Xây dựng HTTP Server |
| nlohmann/json | Xử lý dữ liệu JSON trong C++ |
| Git | Quản lý phiên bản mã nguồn |
| GitHub | Lưu trữ mã nguồn |
| Visual Studio Code | Môi trường phát triển |
| Ubuntu / WSL2 | Biên dịch và chạy Backend |

---

## 4. Kiến trúc hệ thống

Chương trình được xây dựng theo mô hình Frontend - Backend.

```mermaid
flowchart TD
    A[Người dùng] --> B[Frontend]
    B --> C[HTTP Request - JSON]
    C --> D[C++ HTTP Server]
    D --> E[Thuật toán Kruskal]
    E --> F[Kiểm tra thành phần liên thông]
    F --> E
    E --> D
    D --> G[HTTP Response - JSON]
    G --> B
    B --> H[Hiển thị kết quả MST]
```

### Frontend

Chịu trách nhiệm:

- Hiển thị giao diện.
- Quản lý bản đồ và đồ thị.
- Tiếp nhận thao tác người dùng.
- Gửi dữ liệu đến Backend.
- Hiển thị kết quả MST.
- Hiển thị thống kê cơ bản.
- Mô phỏng thuật toán.

### Backend

Chịu trách nhiệm:

- Tiếp nhận HTTP Request.
- Phân tích dữ liệu JSON.
- Kiểm tra dữ liệu đầu vào.
- Thực hiện thuật toán Kruskal.
- Quản lý các thành phần liên thông.
- Kiểm tra chu trình.
- Trả về kết quả dưới dạng JSON.

---

## 5. Thuật toán Kruskal

Kruskal là thuật toán tham lam dùng để tìm cây khung
nhỏ nhất của đồ thị vô hướng, có trọng số và liên thông.

### 5.1. Nguyên lý hoạt động

1. Khởi tạo mỗi đỉnh là một thành phần liên thông riêng.
2. Sắp xếp tất cả các cạnh theo trọng số tăng dần.
3. Xét lần lượt từng cạnh.
4. Kiểm tra thành phần liên thông của hai đầu mút.
5. Nếu hai đỉnh thuộc hai thành phần khác nhau,
   chọn cạnh và hợp nhất hai thành phần.
6. Nếu hai đỉnh thuộc cùng một thành phần,
   loại bỏ cạnh vì sẽ tạo thành chu trình.
7. Dừng khi đã chọn đủ n - 1 cạnh
   hoặc đã xét hết các cạnh.

### 5.2. Quản lý thành phần liên thông

Chương trình sử dụng mảng component để lưu
mã thành phần liên thông của từng đỉnh.

Ban đầu, mỗi đỉnh thuộc một thành phần riêng.

Ví dụ với 5 đỉnh:

| Đỉnh | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| component | 0 | 1 | 2 | 3 | 4 |

Sau khi chọn cạnh nối đỉnh 0 và đỉnh 1:

| Đỉnh | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| component | 0 | 0 | 2 | 3 | 4 |

Nếu hai đỉnh có cùng mã thành phần thì chúng
đã được kết nối thông qua các cạnh được chọn.

Nếu hai đỉnh có mã thành phần khác nhau,
chương trình có thể chọn cạnh nối chúng
và hợp nhất hai thành phần.

---

## 6. Cấu trúc thư mục

```text
Railway-MST/
├── Samples/
│   ├── 01-basic.json
│   ├── 02-disconnected.json
│   ├── 03-equal-weight.json
│   └── 04-railway-hcm.json
├── Source/
│   ├── backend/
│   │   ├── components.h
│   │   ├── kruskal.cpp
│   │   ├── kruskal.h
│   │   ├── main.cpp
│   │   └── server.cpp
│   └── frontend/
│       ├── animation.css
│       ├── animation.js
│       ├── guide.css
│       ├── guide.js
│       ├── index.html
│       ├── script.js
│       └── style.css
├── .gitignore
├── Lệnh chạy web trên git hub
└── README.md
```

### Chức năng các file mã nguồn

| File | Chức năng |
|---|---|
| components.h | Quản lý các thành phần liên thông bằng mảng |
| kruskal.h | Khai báo cấu trúc dữ liệu và hàm Kruskal |
| kruskal.cpp | Cài đặt thuật toán Kruskal |
| main.cpp | Nhập đồ thị và chạy thuật toán bằng Terminal |
| server.cpp | Xây dựng HTTP Server và API |
| index.html | Cấu trúc giao diện web |
| style.css | Thiết kế giao diện chính |
| script.js | Quản lý bản đồ, đồ thị và thống kê cơ bản |
| animation.css | Thiết kế giao diện mô phỏng |
| animation.js | Điều khiển mô phỏng Kruskal |
| guide.css | Thiết kế cửa sổ hướng dẫn |
| guide.js | Quản lý hướng dẫn sử dụng |

### Các tệp và thư mục hỗ trợ

| Tệp / thư mục | Chức năng |
|---|---|
| Samples/ | Chứa bốn bộ dữ liệu JSON phục vụ kiểm thử |
| .gitignore | Khai báo các tệp và thư mục không cần Git theo dõi |
| Lệnh chạy web trên git hub | Lệnh cài đặt thư viện, biên dịch và khởi động Backend |
| README.md | Giới thiệu, hướng dẫn cài đặt, sử dụng và kiểm thử đồ án |

---

## 7. Yêu cầu hệ thống

### Hệ điều hành

- Ubuntu Linux.
- Windows 10 hoặc Windows 11 có cài WSL2 và Ubuntu.

### Phần mềm

- Git.
- Trình biên dịch G++ hỗ trợ C++17.
- Visual Studio Code (khuyến nghị).
- Trình duyệt Chrome, Edge hoặc Firefox.

### Thư viện C++

- cpp-httplib.
- nlohmann/json.

---

## 8. Hướng dẫn cài đặt

### Bước 1: Clone repository

Mở Terminal Ubuntu:

```bash
git clone https://github.com/Tienthanhr-coder/Railway-MST.git
cd Railway-MST
```

### Bước 2: Cài đặt các thư viện

```bash
sudo apt update
sudo apt install -y g++ git libcpp-httplib-dev nlohmann-json3-dev
```

### Bước 3: Kiểm tra trình biên dịch

```bash
g++ --version
```

### Bước 4: Biên dịch Backend

Thực hiện tại thư mục gốc Railway-MST:

```bash
g++ -std=c++17 -Wall -Wextra Source/backend/server.cpp Source/backend/kruskal.cpp -o server -lcpp-httplib -pthread
```

### Bước 5: Khởi động Server

```bash
./server
```

### Bước 6: Mở ứng dụng

Truy cập:

http://localhost:8080

Giữ Terminal hoạt động trong suốt quá trình sử dụng.

Để dừng Server, nhấn Ctrl + C.

---

## 9. Hướng dẫn sử dụng

### Bước 1: Tải bản đồ

Nhấn nút Tải bản đồ và chọn ảnh từ máy tính.

Có thể bỏ qua bước này nếu muốn xây dựng đồ thị
trên nền Canvas mặc định.

### Bước 2: Tạo các ga

Chọn công cụ Thêm ga và nhấn vào các vị trí mong muốn.

Sử dụng công cụ Đổi tên ga để đặt tên cho từng ga.

### Bước 3: Kết nối các ga

Chọn công cụ Nối hai ga.

Nhấn lần lượt vào hai ga và nhập chiều dài tuyến đường.

### Bước 4: Tìm cây khung nhỏ nhất

Nhấn nút Tìm cây khung nhỏ nhất.

Nếu đồ thị liên thông, các tuyến thuộc MST
sẽ được hiển thị bằng màu xanh lá.

### Bước 5: Mô phỏng thuật toán

Nhấn Mô phỏng Kruskal và chọn Bắt đầu.

Sử dụng các nút điều khiển để quan sát
từng bước thực hiện thuật toán.

### Bước 6: Xem kết quả

Quan sát các thông số:

- Số lượng đỉnh.
- Số lượng cạnh.
- Số cạnh thuộc MST.
- Tổng trọng số ban đầu.
- Tổng trọng số MST.

### Bước 7: Lưu dữ liệu

Sử dụng Export JSON để lưu dữ liệu.

Sử dụng Import JSON để mở lại dữ liệu đã lưu.

---

## 10. API của hệ thống

### POST /mst

Thực hiện thuật toán Kruskal và trả về kết quả.

### Dữ liệu đầu vào

```json
{
    "n": 5,
    "edges": [
        {"u": 0, "v": 1, "weight": 10},
        {"u": 0, "v": 2, "weight": 20},
        {"u": 1, "v": 2, "weight": 5},
        {"u": 1, "v": 3, "weight": 15},
        {"u": 2, "v": 3, "weight": 8},
        {"u": 2, "v": 4, "weight": 12},
        {"u": 3, "v": 4, "weight": 6}
    ]
}
```

### Ví dụ kết quả

```json
{
    "isConnected": true,
    "totalWeight": 29,
    "selectedEdges": [
        {"u": 1, "v": 2, "weight": 5},
        {"u": 3, "v": 4, "weight": 6},
        {"u": 2, "v": 3, "weight": 8},
        {"u": 0, "v": 1, "weight": 10}
    ]
}
```

### POST /mst/steps

Thực hiện thuật toán Kruskal và trả về
dữ liệu phục vụ mô phỏng từng bước.

Thông tin trả về bao gồm:

- vertexCount.
- edgeCount.
- isConnected.
- totalWeight.
- selectedEdges.
- sortedEdges.
- initialComponents.
- stepCount.
- steps.

Thông tin trong mỗi bước:

| Thuộc tính | Ý nghĩa |
|---|---|
| stepNumber | Số thứ tự bước |
| edge | Cạnh đang xét |
| componentU | Mã thành phần của đỉnh u trước khi hợp nhất |
| componentV | Mã thành phần của đỉnh v trước khi hợp nhất |
| accepted | Trạng thái chấp nhận cạnh |
| reason | Lý do chấp nhận hoặc loại bỏ cạnh |
| totalWeight | Tổng trọng số tích lũy |
| selectedCount | Số cạnh đã chọn |
| componentCount | Số thành phần liên thông |
| components | Danh sách các thành phần liên thông |

---

## 11. Bộ dữ liệu mẫu

Các bộ dữ liệu được lưu trong thư mục Samples.

| File | Nội dung | Kết quả MST dự kiến |
|---|---|---|
| 01-basic.json | 5 đỉnh, 7 cạnh | 29 km |
| 02-disconnected.json | Đồ thị không liên thông | Không tồn tại MST |
| 03-equal-weight.json | Các cạnh cùng trọng số | 15 km |
| 04-railway-hcm.json | Mạng lưới đường sắt giả lập | 45 km |

---

## 12. Ví dụ kết quả

Sử dụng bộ dữ liệu 01-basic.json:

| Thông số | Kết quả |
|---|---:|
| Số ga | 5 |
| Số tuyến ban đầu | 7 |
| Số tuyến thuộc MST | 4 |
| Tổng chiều dài ban đầu | 76 km |
| Tổng chiều dài MST | 29 km |

### Các cạnh được lựa chọn

| Thứ tự | Ga đầu | Ga cuối | Trọng số |
|---|---:|---:|---:|
| 1 | 1 | 2 | 5 km |
| 2 | 3 | 4 | 6 km |
| 3 | 2 | 3 | 8 km |
| 4 | 0 | 1 | 10 km |
| Tổng | | | 29 km |

Đồ thị có 5 đỉnh và cây khung có 4 cạnh.

Tất cả các đỉnh thuộc cùng một thành phần liên thông.

Cây khung không chứa chu trình.

Tổng trọng số nhỏ nhất là 29 km.

---

## 13. Kiểm thử chương trình

### 13.1. Kiểm thử trên Terminal

Thực hiện tại thư mục gốc Railway-MST:

```bash
g++ -std=c++17 Source/backend/main.cpp Source/backend/kruskal.cpp -o railway_mst
./railway_mst
```

Nhập lần lượt số ga, số tuyến đường và các cạnh theo dạng
`u v weight` (chỉ số ga bắt đầu từ 0).

Ví dụ:

```text
5
7
0 1 10
0 2 20
1 2 5
1 3 15
2 3 8
2 4 12
3 4 6
```

Kết quả dự kiến: 4 cạnh được chọn, tổng trọng số MST là 29 km.

### 13.2. Kiểm thử trên giao diện web

1. Biên dịch và khởi động Backend theo hướng dẫn ở mục 8.
2. Mở http://localhost:8080.
3. Import từng tệp JSON trong thư mục Samples.
4. Chạy chức năng tìm cây khung nhỏ nhất và đối chiếu kết quả dự kiến tại mục 11.
5. Mở mô phỏng Kruskal, kiểm tra các cạnh được chọn hoặc loại bỏ,
   thành phần liên thông và tổng trọng số tích lũy.
6. Export JSON rồi Import lại để kiểm tra dữ liệu được lưu và khôi phục.

### 13.3. Các trường hợp cần kiểm thử

- Đồ thị liên thông.
- Đồ thị không liên thông.
- Đồ thị chứa chu trình.
- Cạnh trùng lặp, cạnh tự nối và trọng số không hợp lệ.
- Tổng trọng số vượt giới hạn số nguyên.
- Import JSON có hai ga trùng hoặc quá gần nhau.
- Đồ thị có các cạnh cùng trọng số.
- Đồ thị chỉ có một đỉnh.
- Đồ thị không có cạnh.
- Thêm và xóa đỉnh.
- Thêm và xóa cạnh.
- Chỉnh sửa trọng số.
- Import và Export JSON.
- Mô phỏng từng bước.
- Chạy mô phỏng tự động.
- Tạm dừng và khởi động lại mô phỏng.

---

## 14. Hướng phát triển

- Bổ sung thuật toán Prim.
- So sánh kết quả giữa Kruskal và Prim.
- Tự động tính khoảng cách giữa các ga.
- Bổ sung các bộ dữ liệu thực tế.
- Cải thiện giao diện người dùng.
- Nghiên cứu triển khai ứng dụng trực tuyến.

---

## 15. Thông tin đồ án

- Tên đồ án: Railway-MST.
- Môn học: Lý thuyết đồ thị.
- Đề tài: Ứng dụng cây khung nhỏ nhất để xây dựng
  hệ thống đường sắt tối ưu.
- Phiên bản: 1.0.
- Năm thực hiện: 2026.
- Mục đích: Học tập và nghiên cứu.

### Tác giả

- Họ và tên: Nguyễn Tiến Thành
- MSSV: 51.01.103.081
- Lớp: SPTIN.B
- Giảng viên hướng dẫn: TS. Nguyễn Viết Hưng

### GitHub Repository

https://github.com/Tienthanhr-coder/Railway-MST

---

<div align="center">

###  Railway-MST

Minimum Spanning Tree - Kruskal Algorithm

Đồ án cuối kỳ môn Lý thuyết đồ thị

</div>
