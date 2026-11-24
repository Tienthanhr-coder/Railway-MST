
# 🚆 Railway-MST

## Ứng dụng cây khung nhỏ nhất để xây dựng hệ thống đường sắt tối ưu

![Version](https://img.shields.io/badge/Version-1.0-blue)
![C++](https://img.shields.io/badge/C++-17-00599C)
![HTML](https://img.shields.io/badge/HTML-5-E34F26)
![CSS](https://img.shields.io/badge/CSS-3-1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E)
![Algorithm](https://img.shields.io/badge/Algorithm-Kruskal-green)
![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20WSL-orange)

---

## 1. Giới thiệu đồ án

Railway-MST là đồ án cuối kỳ môn Lý thuyết đồ thị,
ứng dụng thuật toán Kruskal để tìm cây khung nhỏ nhất
(Minimum Spanning Tree - MST) trong bài toán xây dựng
mạng lưới đường sắt tối ưu.

Trong bài toán này:

- Mỗi đỉnh biểu diễn một ga đường sắt.
- Mỗi cạnh biểu diễn một tuyến đường kết nối hai ga.
- Trọng số của cạnh biểu diễn chiều dài tuyến đường.
- Đồ thị được mô hình hóa dưới dạng đồ thị vô hướng có trọng số.

Mục tiêu của chương trình là tìm tập hợp các tuyến đường
có tổng chiều dài nhỏ nhất nhưng vẫn đảm bảo kết nối
toàn bộ các ga trong mạng lưới.

Ứng dụng kết hợp thuật toán xử lý bằng C++ với giao diện
web trực quan được xây dựng bằng HTML, CSS và JavaScript.

---

## 2. Mục tiêu đồ án

- Vận dụng kiến thức lý thuyết đồ thị vào bài toán thực tế.
- Xây dựng thuật toán Kruskal bằng ngôn ngữ C++.
- Sử dụng cấu trúc dữ liệu Disjoint Set Union (DSU).
- Xây dựng giao diện trực quan để thao tác với đồ thị.
- Mô phỏng từng bước hoạt động của thuật toán Kruskal.
- Phân tích và so sánh mạng lưới trước và sau tối ưu.
- Xây dựng ứng dụng có khả năng lưu trữ và tái sử dụng dữ liệu.

---

## 3. Các chức năng chính

### 3.1. Quản lý bản đồ

- Tải ảnh bản đồ từ máy tính.
- Hỗ trợ định dạng PNG, JPEG và WebP.
- Hiển thị bản đồ bằng HTML Canvas.
- Cho phép xây dựng đồ thị mà không cần ảnh bản đồ.

### 3.2. Quản lý ga đường sắt

- Thêm ga mới.
- Đặt tên và đổi tên ga.
- Di chuyển vị trí ga.
- Xóa ga khỏi mạng lưới.

### 3.3. Quản lý tuyến đường

- Kết nối hai ga.
- Nhập trọng số tuyến đường.
- Chỉnh sửa trọng số.
- Xóa tuyến đường.
- Kiểm tra tuyến đường trùng lặp.

### 3.4. Tìm cây khung nhỏ nhất

- Sắp xếp các cạnh theo trọng số tăng dần.
- Kiểm tra chu trình bằng DSU.
- Lựa chọn các cạnh phù hợp.
- Tính tổng trọng số MST.
- Kiểm tra tính liên thông của đồ thị.
- Hiển thị các cạnh thuộc MST bằng màu xanh lá.

### 3.5. Mô phỏng thuật toán Kruskal

- Mô phỏng từng bước xét cạnh.
- Chuyển đến bước tiếp theo.
- Quay lại bước trước.
- Chạy mô phỏng tự động.
- Tạm dừng mô phỏng.
- Điều chỉnh tốc độ mô phỏng.
- Khởi động lại quá trình mô phỏng.
- Hiển thị các tập hợp DSU.
- Hiển thị Root U và Root V.
- Giải thích lý do chấp nhận hoặc loại bỏ cạnh.
- Hiển thị trọng số tích lũy.

### 3.6. Thống kê và phân tích

- Tổng số ga đường sắt.
- Tổng số tuyến đường ban đầu.
- Số tuyến thuộc MST.
- Tổng chiều dài mạng lưới ban đầu.
- Tổng chiều dài MST.
- Chiều dài tuyến đường tiết kiệm.
- Số tuyến đường được loại bỏ.
- Tỷ lệ phần trăm chiều dài tiết kiệm.
- Biểu đồ so sánh trước và sau tối ưu.

### 3.7. Quản lý dữ liệu

- Import dữ liệu từ file JSON.
- Export dữ liệu sang file JSON.
- Lưu thông tin các ga và tuyến đường.
- Lưu ảnh bản đồ cùng dữ liệu đồ thị.
- Hỗ trợ các bộ dữ liệu mẫu.

### 3.8. Hướng dẫn sử dụng

- Tích hợp cửa sổ hướng dẫn trong ứng dụng.
- Giải thích các công cụ.
- Giải thích ý nghĩa màu sắc.
- Giới thiệu điều kiện tồn tại MST.
- Hướng dẫn sử dụng các bộ dữ liệu mẫu.

---

## 4. Công nghệ sử dụng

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

## 5. Kiến trúc hệ thống

Chương trình được xây dựng theo mô hình Frontend - Backend.

```mermaid
flowchart TD
    A[Người dùng] --> B[Frontend HTML CSS JavaScript]
    B --> C[HTTP Request - JSON]
    C --> D[C++ HTTP Server]
    D --> E[Thuật toán Kruskal]
    E --> F[Disjoint Set Union]
    F --> E
    E --> D
    D --> G[HTTP Response - JSON]
    G --> B
    B --> H[Hiển thị MST và thống kê]
```

### Frontend

Chịu trách nhiệm:

- Hiển thị giao diện.
- Quản lý bản đồ và đồ thị.
- Tiếp nhận thao tác người dùng.
- Gửi dữ liệu đến Backend.
- Hiển thị kết quả MST.
- Hiển thị thống kê và mô phỏng thuật toán.

### Backend

Chịu trách nhiệm:

- Tiếp nhận HTTP Request.
- Phân tích dữ liệu JSON.
- Kiểm tra dữ liệu đầu vào.
- Thực hiện thuật toán Kruskal.
- Quản lý các tập hợp DSU.
- Trả về kết quả dưới dạng JSON.

---

## 6. Thuật toán Kruskal

Kruskal là thuật toán tham lam dùng để tìm cây khung
nhỏ nhất của đồ thị vô hướng, có trọng số và liên thông.

### Nguyên lý hoạt động

1. Khởi tạo mỗi đỉnh thuộc một tập hợp riêng biệt.
2. Sắp xếp tất cả các cạnh theo trọng số tăng dần.
3. Xét lần lượt từng cạnh.
4. Kiểm tra hai đỉnh của cạnh bằng DSU.
5. Nếu hai đỉnh thuộc hai tập hợp khác nhau,
   chấp nhận cạnh và hợp nhất hai tập hợp.
6. Nếu hai đỉnh thuộc cùng một tập hợp,
   loại bỏ cạnh vì tạo thành chu trình.
7. Dừng khi đã chọn đủ n - 1 cạnh
   hoặc đã xét hết các cạnh.

### Mã giả

```text
Kruskal(G):

    MST = empty
    totalWeight = 0

    Initialize DSU

    Sort edges by ascending weight

    For each edge (u, v, w):

        If Find(u) != Find(v):

            Union(u, v)

            Add edge to MST

            totalWeight += w

        If MST.size == n - 1:

            Break

    If MST.size != n - 1:

        Graph is disconnected

    Return MST and totalWeight
```

### Disjoint Set Union (DSU)

DSU được sử dụng để quản lý các tập hợp đỉnh
và kiểm tra chu trình trong quá trình thực hiện Kruskal.

Các thao tác chính:

- Find: Tìm đại diện của tập hợp chứa một đỉnh.
- Union: Hợp nhất hai tập hợp khác nhau.
- Path Compression: Nén đường đi để tăng hiệu quả
  của các thao tác Find tiếp theo.

### Độ phức tạp

Gọi:

- V: Số đỉnh của đồ thị.
- E: Số cạnh của đồ thị.

Sắp xếp các cạnh có độ phức tạp:

O(E log E)

Đây là thành phần chi phối thời gian thực hiện
của thuật toán Kruskal tiêu chuẩn.

Độ phức tạp thời gian thường được biểu diễn là:

O(E log E)

Bộ nhớ sử dụng cho thuật toán cơ bản:

O(V + E)

Phiên bản mô phỏng sử dụng thêm bộ nhớ để lưu
trạng thái các tập hợp DSU và thông tin từng bước.

---

## 7. Cấu trúc thư mục

```text
Railway-MST/
│
├── Document/
│   └── Tai lieu do an
│
├── Release/
│   └── Phien ban phan phoi
│
├── Samples/
│   ├── 01-basic.json
│   ├── 02-disconnected.json
│   ├── 03-equal-weight.json
│   └── 04-railway-hcm.json
│
├── Source/
│   │
│   ├── backend/
│   │   ├── dsu.h
│   │   ├── kruskal.h
│   │   ├── kruskal.cpp
│   │   ├── main.cpp
│   │   ├── server.cpp
│   │   ├── test_json.cpp
│   │   └── test_steps.cpp
│   │
│   └── frontend/
│       ├── index.html
│       ├── style.css
│       ├── script.js
│       ├── statistics.js
│       ├── animation.css
│       ├── animation.js
│       ├── guide.css
│       └── guide.js
│
├── .gitignore
└── README.md
```

### Chức năng các file mã nguồn

| File | Chức năng |
|---|---|
| dsu.h | Cài đặt cấu trúc dữ liệu DSU |
| kruskal.h | Khai báo cấu trúc dữ liệu và hàm Kruskal |
| kruskal.cpp | Cài đặt thuật toán Kruskal |
| main.cpp | Chạy thuật toán bằng Terminal |
| server.cpp | Xây dựng HTTP Server và API |
| test_json.cpp | Kiểm thử xử lý dữ liệu JSON |
| test_steps.cpp | Kiểm thử mô phỏng Kruskal |
| index.html | Cấu trúc giao diện web |
| style.css | Thiết kế giao diện chính |
| script.js | Quản lý bản đồ và đồ thị |
| statistics.js | Thống kê và phân tích kết quả |
| animation.css | Thiết kế giao diện mô phỏng |
| animation.js | Điều khiển mô phỏng Kruskal |
| guide.css | Thiết kế cửa sổ hướng dẫn |
| guide.js | Quản lý hướng dẫn sử dụng |

---

## 8. Yêu cầu hệ thống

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

## 9. Hướng dẫn cài đặt

### Bước 1: Clone repository

Mở Terminal Ubuntu và thực hiện:

```bash
git clone https://github.com/Tienthanhr-coder/Railway-MST.git
cd Railway-MST
```

### Bước 2: Cài đặt các thư viện cần thiết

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
g++ -std=c++17 -Wall -Wextra -o /tmp/railway_server Source/backend/server.cpp Source/backend/kruskal.cpp -lcpp-httplib -pthread
```

### Bước 5: Khởi động Server

```bash
/tmp/railway_server
```

### Bước 6: Mở ứng dụng

Truy cập địa chỉ sau bằng trình duyệt:

http://localhost:8080

Giữ Terminal hoạt động trong suốt quá trình sử dụng.

Để dừng Server, nhấn Ctrl + C trong Terminal.

---

## 10. Hướng dẫn sử dụng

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

Các tuyến thuộc MST sẽ được hiển thị bằng màu xanh lá
nếu đồ thị liên thông.

### Bước 5: Mô phỏng thuật toán

Nhấn Mô phỏng Kruskal và chọn Bắt đầu.

Sử dụng các nút điều khiển để quan sát từng bước
hoạt động của thuật toán.

### Bước 6: Phân tích kết quả

Quan sát các thông số thống kê và biểu đồ so sánh
mạng lưới trước và sau tối ưu.

### Bước 7: Lưu dữ liệu

Sử dụng Export JSON để lưu dữ liệu.

Sử dụng Import JSON để mở lại dữ liệu đã lưu.

---

## 11. Quy ước màu sắc

| Màu sắc | Ý nghĩa |
|---|---|
| 🔵 Xanh dương | Ga đường sắt |
| 🟢 Xanh lá | Cạnh được chấp nhận vào MST |
| 🔴 Đỏ | Cạnh bị loại vì tạo chu trình |
| 🟠 Cam | Cạnh chuẩn bị được xét trong mô phỏng |
| ⚪ Xám | Cạnh chưa xét hoặc không thuộc MST |

---

## 12. API của hệ thống

### POST /mst

Thực hiện thuật toán Kruskal và trả về kết quả MST.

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

Thực hiện thuật toán Kruskal và trả về dữ liệu
phục vụ mô phỏng từng bước.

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

Mỗi bước chứa thông tin cạnh đang xét,
đại diện của hai tập hợp, trạng thái chấp nhận
hoặc loại bỏ, trọng số tích lũy và các tập hợp DSU.

---

## 13. Bộ dữ liệu mẫu

Các bộ dữ liệu được lưu trong thư mục Samples.

| File | Nội dung | Kết quả MST |
|---|---|---|
| 01-basic.json | 5 đỉnh, 7 cạnh | 29 km |
| 02-disconnected.json | Đồ thị không liên thông | Không tồn tại MST |
| 03-equal-weight.json | Các cạnh có trọng số bằng nhau | 15 km |
| 04-railway-hcm.json | Mạng lưới đường sắt giả lập | 45 km |

---

## 14. Ví dụ kết quả tối ưu

Sử dụng bộ dữ liệu 01-basic.json:

| Thông số | Kết quả |
|---|---:|
| Số ga | 5 |
| Số tuyến ban đầu | 7 |
| Số tuyến thuộc MST | 4 |
| Tổng chiều dài ban đầu | 76 km |
| Tổng chiều dài MST | 29 km |
| Chiều dài tiết kiệm | 47 km |
| Số tuyến bị loại bỏ | 3 |
| Tỷ lệ tiết kiệm | 61.84% |

### So sánh trước và sau tối ưu

```mermaid
xychart-beta
    title "So sanh chieu dai mang luoi"
    x-axis ["Ban dau", "Sau toi uu"]
    y-axis "Chieu dai (km)" 0 --> 80
    bar [76, 29]
```

### Các cạnh được lựa chọn

| Thứ tự | Ga đầu | Ga cuối | Trọng số |
|---|---:|---:|---:|
| 1 | 1 | 2 | 5 km |
| 2 | 3 | 4 | 6 km |
| 3 | 2 | 3 | 8 km |
| 4 | 0 | 1 | 10 km |
| Tổng | | | 29 km |

---

## 15. Kiểm thử chương trình

Các trường hợp kiểm thử:

- Đồ thị liên thông.
- Đồ thị không liên thông.
- Đồ thị chứa chu trình.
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

## 16. Hạn chế của chương trình

- Trọng số tuyến đường được nhập bởi người dùng.
- Chưa tự động tính khoảng cách địa lý thực tế.
- Chưa tích hợp hệ thống GIS.
- Chưa xét địa hình và chi phí xây dựng thực tế.
- Chưa xét lưu lượng hành khách.
- Chưa xét các yêu cầu về tuyến dự phòng.
- Backend cần được khởi động trước khi sử dụng.
- Mô phỏng giới hạn tối đa 200 đỉnh và 2000 cạnh.

Kết quả của chương trình mang tính chất mô hình hóa
và minh họa thuật toán trong lý thuyết đồ thị.

MST không thay thế cho quá trình khảo sát và thiết kế
hệ thống đường sắt thực tế.

---

## 17. Hướng phát triển

- Tích hợp bản đồ địa lý trực tuyến.
- Tự động tính khoảng cách giữa các ga.
- Bổ sung thuật toán Prim.
- So sánh kết quả và hiệu năng giữa Prim và Kruskal.
- Hỗ trợ nhiều tiêu chí tối ưu.
- Tích hợp cơ sở dữ liệu.
- Xuất báo cáo kết quả tối ưu.
- Nghiên cứu triển khai ứng dụng trực tuyến.

---

## 18. Thông tin đồ án

- Tên đồ án: Railway-MST.
- Môn học: Lý thuyết đồ thị.
- Đề tài: Ứng dụng cây khung nhỏ nhất để xây dựng
  hệ thống đường sắt tối ưu.
- Phiên bản: 1.0.
- Năm thực hiện: 2026.
- Mục đích: Học tập và nghiên cứu.

### Tác giả

- Họ và tên: [Điền họ và tên]
- MSSV: [Điền mã số sinh viên]
- Lớp: [Điền lớp]
- Giảng viên hướng dẫn: [Điền tên giảng viên]

### GitHub Repository

https://github.com/Tienthanhr-coder/Railway-MST

---

## 19. Tài liệu tham khảo

1. Thomas H. Cormen, Charles E. Leiserson,
   Ronald L. Rivest, Clifford Stein.
   Introduction to Algorithms, 4th Edition,
   MIT Press, 2022.

2. Kenneth H. Rosen.
   Discrete Mathematics and Its Applications,
   8th Edition, McGraw-Hill.

3. Kruskal's Algorithm:
   https://cp-algorithms.com/graph/mst_kruskal.html

4. Disjoint Set Union:
   https://cp-algorithms.com/data_structures/disjoint_set_union.html

5. cpp-httplib:
   https://github.com/yhirose/cpp-httplib

6. nlohmann/json:
   https://github.com/nlohmann/json

7. MDN Web Docs:
   https://developer.mozilla.org/

---

<div align="center">

### 🚆 Railway-MST v1.0

Minimum Spanning Tree - Kruskal Algorithm

Đồ án cuối kỳ môn Lý thuyết đồ thị

</div>