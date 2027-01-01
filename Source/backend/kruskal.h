#ifndef KRUSKAL_H // Kiểm tra để tránh nạp tệp khai báo nhiều lần.
#define KRUSKAL_H // Đánh dấu tệp khai báo đã được nạp.

#include <vector> // Nạp thư viện vector để lưu danh sách cạnh.
using namespace std; // Sử dụng tên thuộc không gian std trực tiếp.


// ==================================================
// 1. CẤU TRÚC CẠNH
// ==================================================

struct Edge { // Cấu trúc lưu thông tin của một tuyến đường.
    int u; // Chỉ số ga đầu của cạnh.
    int v; // Chỉ số ga cuối của cạnh.
    int weight; // Chiều dài tuyến đường (km).
};


// ==================================================
// 2. KẾT QUẢ CÂY KHUNG NHỎ NHẤT
// ==================================================

struct MSTResult { // Cấu trúc kết quả Kruskal không lưu từng bước.
    bool isConnected = false; // Mặc định chưa xác nhận đồ thị liên thông.
    int totalWeight = 0; // Tổng trọng số các cạnh được chọn, ban đầu bằng 0.
    vector<Edge> selectedEdges; // Danh sách các cạnh được chọn.
};


// ==================================================
// 3. THÔNG TIN MỘT BƯỚC KRUSKAL
// ==================================================

struct KruskalStep { // Cấu trúc lưu trạng thái sau một lần xét cạnh.
    int stepNumber = 0; // Số thứ tự bước mô phỏng.
    Edge edge; // Cạnh được xét ở bước này.

    int componentU = 0; // Mã nhóm của đỉnh u trước khi hợp nhất.
    int componentV = 0; // Mã nhóm của đỉnh v trước khi hợp nhất.

    bool accepted = false; // Cạnh có được chấp nhận hay không.

    int totalWeight = 0; // Tổng trọng số tích lũy sau bước này.
    int selectedCount = 0; // Số cạnh đã chọn sau bước này.
    int componentCount = 0; // Số thành phần liên thông còn lại.

    vector<vector<int>> components; // Danh sách các nhóm đỉnh sau bước này.
};


// ==================================================
// 4. KẾT QUẢ KRUSKAL CÓ MÔ PHỎNG
// ==================================================

struct KruskalTraceResult { // Kết quả Kruskal có thêm dữ liệu mô phỏng.
    bool isConnected = false; // Cờ xác nhận đồ thị liên thông.
    int totalWeight = 0; // Tổng trọng số các cạnh được chọn.

    vector<Edge> selectedEdges; // Các cạnh được chọn vào cây hoặc rừng khung.
    vector<Edge> sortedEdges; // Danh sách cạnh sau khi sắp xếp tăng dần.
    vector<KruskalStep> steps; // Lưu toàn bộ các bước đã thực hiện.
};


// ==================================================
// 5. KHAI BÁO HÀM KRUSKAL THÔNG THƯỜNG
// ==================================================

MSTResult kruskal(int n, vector<Edge> edges); // Khai báo hàm tính MST thông thường.


// ==================================================
// 6. KHAI BÁO HÀM KRUSKAL CÓ MÔ PHỎNG
// ==================================================

KruskalTraceResult kruskalWithSteps(int n, vector<Edge> edges); // Khai báo hàm tính MST có ghi lại từng bước.


#endif // Kết thúc vùng bảo vệ tệp.
