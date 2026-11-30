
# 🚆 Railway-MST

## Ứng dụng cây khung nhỏ nhất để xây dựng hệ thống đường sắt tối ưu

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

Mục tiêu của chương trình là lựa chọn các tuyến đường
có tổng chiều dài nhỏ nhất nhưng vẫn đảm bảo kết nối
toàn bộ các ga trong mạng lưới.

Ứng dụng sử dụng C++ để thực hiện thuật toán và
HTML, CSS, JavaScript để xây dựng giao diện web.

---

## 2. Mục tiêu đồ án

- Vận dụng kiến thức lý thuyết đồ thị vào bài toán thực tế.
- Biểu diễn mạng lưới đường sắt bằng đồ thị vô hướng có trọng số.
- Xây dựng thuật toán Kruskal bằng ngôn ngữ C++.
- Sử dụng thành phần liên thông để kiểm tra chu trình.
- Tìm cây khung nhỏ nhất của đồ thị.
- Xây dựng giao diện trực quan để thao tác với đồ thị.
- Mô phỏng từng bước thực hiện thuật toán Kruskal.
- Lưu trữ và tái sử dụng dữ liệu đồ thị.

---

## 3. Cơ sở lý thuyết

### 3.1. Đồ thị vô hướng

Đồ thị vô hướng G = (V, E) gồm:

- V: Tập hợp các đỉnh.
- E: Tập hợp các cạnh nối giữa các đỉnh.

Trong chương trình, các cạnh không phân biệt chiều đi.

### 3.2. Đồ thị có trọng số

Mỗi cạnh của đồ thị được gắn với một trọng số.

Trong đồ án, trọng số biểu diễn chiều dài tuyến đường
giữa hai ga, tính bằng km.

Trọng số được nhập bởi người dùng và được biểu diễn
bằng số nguyên dương trên giao diện.

### 3.3. Thành phần liên thông

Hai đỉnh thuộc cùng một thành phần liên thông
nếu tồn tại đường đi nối giữa chúng.

Đồ thị được gọi là liên thông nếu chỉ có
một thành phần liên thông.

### 3.4. Chu trình

Chu trình là đường đi khép kín,
bắt đầu và kết thúc tại cùng một đỉnh.

Trong thuật toán Kruskal, nếu hai đầu mút của
một cạnh đã liên thông thông qua các cạnh được chọn,
việc thêm cạnh đó sẽ tạo thành chu trình.

### 3.5. Cây

Cây là đồ thị vô hướng liên thông
và không có chu trình.

Một cây có n đỉnh thì có đúng n - 1 cạnh.

### 3.6. Cây khung

Cây khung là đồ thị con của đồ thị ban đầu,
chứa tất cả các đỉnh và có cấu trúc là một cây.

### 3.7. Cây khung nhỏ nhất

Cây khung nhỏ nhất là cây khung có tổng
trọng số các cạnh nhỏ nhất trong số các cây khung
của đồ thị.

Điều kiện tồn tại cây khung là đồ thị vô hướng
phải liên thông.

---

## 4. Các chức năng chính

### 4.1. Quản lý bản đồ

- Tải ảnh bản đồ từ máy tính.
- Hỗ trợ định dạng PNG, JPEG và WebP.
- Hiển thị bản đồ bằng HTML Canvas.
- Cho phép xây dựng đồ thị không cần ảnh bản đồ.

### 4.2. Quản lý ga đường sắt

- Thêm ga mới.
- Đặt tên và đổi tên ga.
- Di chuyển vị trí ga.
- Xóa ga khỏi mạng lưới.

### 4.3. Quản lý tuyến đường

- Kết nối hai ga.
- Nhập trọng số tuyến đường.
- Chỉnh sửa trọng số.
- Xóa tuyến đường.
- Kiểm tra tuyến đường trùng lặp.

### 4.4. Tìm cây khung nhỏ nhất

- Sắp xếp các cạnh theo trọng số tăng dần.
- Kiểm tra thành phần liên thông.
- Kiểm tra và tránh tạo thành chu trình.
- Lựa chọn các cạnh phù hợp.
- Tính tổng trọng số MST.
- Kiểm tra tính liên thông của đồ thị.
- Hiển thị các cạnh thuộc MST bằng màu xanh lá.

### 4.5. Mô phỏng thuật toán Kruskal

- Hiển thị danh sách các cạnh đã sắp xếp.
- Mô phỏng từng bước xét cạnh.
- Chuyển đến bước tiếp theo.
- Quay lại bước trước.
- Chạy mô phỏng tự động.
- Tạm dừng mô phỏng.
- Điều chỉnh tốc độ mô phỏng.
- Khởi động lại quá trình mô phỏng.
- Hiển thị các thành phần liên thông.
- Hiển thị mã thành phần của hai đầu mút cạnh.
- Giải thích lý do chấp nhận hoặc loại bỏ cạnh.
- Hiển thị trọng số tích lũy.

### 4.6. Thống kê cơ bản

- Số lượng ga.
- Số tuyến ban đầu.
- Số tuyến thuộc MST.
- Tổng chiều dài ban đầu.
- Tổng chiều dài MST.

### 4.7. Quản lý dữ liệu

- Import dữ liệu từ file JSON.
- Export dữ liệu sang file JSON.
- Lưu thông tin các ga và tuyến đường.
- Lưu ảnh bản đồ cùng dữ liệu đồ thị.
- Hỗ trợ các bộ dữ liệu mẫu.

### 4.8. Hướng dẫn sử dụng

- Tích hợp cửa sổ hướng dẫn trong ứng dụng.
- Giải thích chức năng các công cụ.
- Giải thích ý nghĩa màu sắc.
- Giới thiệu điều kiện tồn tại MST.
- Hướng dẫn sử dụng các bộ dữ liệu mẫu.

---

## 5. Công nghệ sử dụng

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

## 6. Kiến trúc hệ thống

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

## 7. Thuật toán Kruskal

Kruskal là thuật toán tham lam dùng để tìm cây khung
nhỏ nhất của đồ thị vô hướng, có trọng số và liên thông.

### 7.1. Nguyên lý hoạt động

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

### 7.2. Quản lý thành phần liên thông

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

### 7.3. Mã giả

```text
Kruskal(G):

    MST = empty
    totalWeight = 0
    componentCount = n

    For i = 0 to n - 1:
        component[i] = i

    Sort edges by ascending weight

    For each edge (u, v, w):

        If MST.size == n - 1:
            Break

        componentU = component[u]
        componentV = component[v]

        If componentU != componentV:

            For i = 0 to n - 1:

                If component[i] == componentV:
                    component[i] = componentU

            componentCount -= 1

            Add edge to MST

            totalWeight += w

    isConnected = (componentCount == 1)

    Return MST, totalWeight and isConnected
```

### 7.4. Độ phức tạp

Gọi:

- n: Số đỉnh của đồ thị.
- m: Số cạnh của đồ thị.

Sắp xếp danh sách cạnh:

O(m log m)

Kiểm tra hai đỉnh có cùng thành phần:

O(1)

Hợp nhất hai thành phần:

O(n)

Số lần hợp nhất thành công tối đa là n - 1.

Độ phức tạp thời gian trong trường hợp xấu nhất
của phiên bản Kruskal thông thường:

O(m log m + m + n²)

Độ phức tạp bộ nhớ:

O(n + m)

Phiên bản mô phỏng sử dụng thêm bộ nhớ
để lưu thông tin từng bước và các thành phần liên thông.

---

## 8. Cấu trúc thư mục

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
│   │   ├── components.h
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
| components.h | Quản lý các thành phần liên thông bằng mảng |
| kruskal.h | Khai báo cấu trúc dữ liệu và hàm Kruskal |
| kruskal.cpp | Cài đặt thuật toán Kruskal |
| main.cpp | Chạy thuật toán bằng Terminal |
| server.cpp | Xây dựng HTTP Server và API |
| test_json.cpp | Kiểm thử xử lý dữ liệu JSON |
| test_steps.cpp | Kiểm thử từng bước Kruskal |
| index.html | Cấu trúc giao diện web |
| style.css | Thiết kế giao diện chính |
| script.js | Quản lý bản đồ, đồ thị và thống kê cơ bản |
| animation.css | Thiết kế giao diện mô phỏng |
| animation.js | Điều khiển mô phỏng Kruskal |
| guide.css | Thiết kế cửa sổ hướng dẫn |
| guide.js | Quản lý hướng dẫn sử dụng |

---

## 9. Yêu cầu hệ thống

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

## 10. Hướng dẫn cài đặt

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

## 11. Hướng dẫn sử dụng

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

## 12. Quy ước màu sắc

| Màu sắc | Ý nghĩa |
|---|---|
| 🔵 Xanh dương | Ga đường sắt |
| 🟢 Xanh lá | Cạnh được chấp nhận |
| 🔴 Đỏ | Cạnh bị loại vì tạo chu trình |
| 🟠 Cam | Cạnh chuẩn bị được xét |
| ⚪ Xám | Cạnh chưa xét hoặc không thuộc MST |

---

## 13. API của hệ thống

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
| totalWeight | Tổng trọng số tích lũy |
| selectedCount | Số cạnh đã chọn |
| componentCount | Số thành phần liên thông |
| components | Danh sách các thành phần liên thông |

---

## 14. Bộ dữ liệu mẫu

Các bộ dữ liệu được lưu trong thư mục Samples.

| File | Nội dung | Kết quả MST dự kiến |
|---|---|---|
| 01-basic.json | 5 đỉnh, 7 cạnh | 29 km |
| 02-disconnected.json | Đồ thị không liên thông | Không tồn tại MST |
| 03-equal-weight.json | Các cạnh cùng trọng số | 15 km |
| 04-railway-hcm.json | Mạng lưới đường sắt giả lập | 45 km |

---

## 15. Ví dụ kết quả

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

## 16. Kiểm thử chương trình

### 16.1. Kiểm thử JSON

```bash
g++ -std=c++17 Source/backend/test_json.cpp Source/backend/kruskal.cpp -o test_json
./test_json
```

### 16.2. Kiểm thử từng bước Kruskal

```bash
g++ -std=c++17 Source/backend/test_steps.cpp Source/backend/kruskal.cpp -o test_steps
./test_steps
```

### 16.3. Kiểm thử trên Terminal

```bash
g++ -std=c++17 Source/backend/main.cpp Source/backend/kruskal.cpp -o railway_mst
./railway_mst
```

### 16.4. Các trường hợp cần kiểm thử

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

## 17. Hạn chế của chương trình

- Trọng số được nhập bởi người dùng.
- Chưa tự động tính khoảng cách địa lý thực tế.
- Chưa xét địa hình và chi phí xây dựng.
- Chưa xét lưu lượng hành khách.
- Chưa xét các yêu cầu về tuyến dự phòng.
- Backend cần được khởi động trước khi sử dụng.
- Phương pháp hợp nhất thành phần cần duyệt mảng.
- Mô phỏng giới hạn tối đa 200 đỉnh và 2000 cạnh.

Kết quả của chương trình mang tính chất mô hình hóa
và minh họa thuật toán trong lý thuyết đồ thị.

MST không thay thế cho quá trình khảo sát
và thiết kế hệ thống đường sắt thực tế.

---

## 18. Hướng phát triển

- Bổ sung thuật toán Prim.
- So sánh kết quả giữa Kruskal và Prim.
- Tự động tính khoảng cách giữa các ga.
- Bổ sung các bộ dữ liệu thực tế.
- Cải thiện giao diện người dùng.
- Nghiên cứu triển khai ứng dụng trực tuyến.

---

## 19. Thông tin đồ án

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

## 20. Tài liệu tham khảo

1. Tài liệu bài giảng môn Lý thuyết đồ thị.
   Các nội dung về đồ thị vô hướng, đồ thị có trọng số,
   thành phần liên thông, chu trình, cây, cây khung
   và thuật toán Kruskal.

2. Kenneth H. Rosen.
   Discrete Mathematics and Its Applications,
   8th Edition, McGraw-Hill.

3. Thomas H. Cormen, Charles E. Leiserson,
   Ronald L. Rivest, Clifford Stein.
   Introduction to Algorithms, 4th Edition,
   MIT Press, 2022.

4. cpp-httplib:
   https://github.com/yhirose/cpp-httplib

5. nlohmann/json:
   https://github.com/nlohmann/json

6. MDN Web Docs:
   https://developer.mozilla.org/

---

<div align="center">

### 🚆 Railway-MST v1.0

Minimum Spanning Tree - Kruskal Algorithm

Đồ án cuối kỳ môn Lý thuyết đồ thị

</div>