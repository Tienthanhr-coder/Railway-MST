#include <iostream> // Thư viện nhập xuất dữ liệu bằng cin và cout.
#include <vector> // Thư viện lưu danh sách các cạnh.
#include <exception> // Thư viện xử lý ngoại lệ.
#include "kruskal.h" // Nạp khai báo thuật toán Kruskal.

using namespace std; // Sử dụng tên trong không gian std trực tiếp.

int main() { // Hàm bắt đầu chương trình chạy trên Terminal.
    int n, m; // n là số ga, m là số tuyến đường.

    cout << "Nhap so luong ga: "; // Yêu cầu người dùng nhập số ga.
    if (!(cin >> n) || n <= 0 || n > 10000) { // Kiểm tra nhập số thành công và n trong phạm vi cho phép.
        cout << "So luong ga khong hop le.\n"; // Thông báo số ga không hợp lệ.
        return 1; // Kết thúc chương trình với mã lỗi.
    }

    cout << "Nhap so luong tuyen duong sat: "; // Yêu cầu nhập số tuyến đường.
    if (!(cin >> m) || m < 0 || m > 100000) { // Kiểm tra m trong phạm vi từ 0 tới 100000.
        cout << "So luong tuyen duong khong hop le.\n"; // Thông báo số cạnh không hợp lệ.
        return 1; // Kết thúc chương trình do dữ liệu sai.
    }

    vector<Edge> edges; // Khởi tạo vector lưu danh sách các cạnh.

    // Nhap danh sach cac canh
    for (int i = 0; i < m; i++) { // Lặp m lần để nhập từng tuyến đường.
        Edge e; // Tạo đối tượng cạnh tạm thời.

        cout << "Nhap tuyen duong thu " << i + 1 << ": "; // In số thứ tự tuyến đường cần nhập.
        cin >> e.u >> e.v >> e.weight; // Đọc đỉnh đầu, đỉnh cuối và trọng số.

        if (!cin || e.u < 0 || e.u >= n ||
            e.v < 0 || e.v >= n || e.u == e.v || e.weight <= 0) { // Kiểm tra nhập lỗi, chỉ số ngoài phạm vi, cạnh tự nối hoặc trọng số sai.
            cout << "Tuyen duong khong hop le.\n"; // In thông báo tuyến đường không hợp lệ.
            return 1; // Dừng ngay khi gặp tuyến đường sai.
        }

        edges.push_back(e); // Thêm cạnh hợp lệ vào danh sách.
    }

    // Goi thuat toan Kruskal
    MSTResult result; // Tạo biến lưu kết quả.
    try { // Bắt đầu khối có thể phát sinh lỗi.
        result = kruskal(n, edges); // Gọi Kruskal với số đỉnh và danh sách cạnh.
    } catch (const exception& e) { // Bắt ngoại lệ phát sinh trong thuật toán.
        cout << "Loi: " << e.what() << "\n"; // Hiển thị nội dung thông báo lỗi.
        return 1; // Kết thúc chương trình khi gặp ngoại lệ.
    }

    // Xuat ket qua
    cout << "CAC TUYEN DUONG SAT DUOC CHON:\n"; // In tiêu đề danh sách các cạnh được chọn.

    for (int i = 0; i < (int)result.selectedEdges.size(); i++) { // Duyệt toàn bộ các cạnh đã được thuật toán chọn.
        Edge e = result.selectedEdges[i]; // Lấy cạnh ở vị trí i.
        cout << e.u << " - " << e.v
             << " : " << e.weight << " km\n"; // In hai ga và chiều dài của cạnh.
    }

    if (result.isConnected) { // Chỉ xuất tổng MST nếu đồ thị liên thông.
        cout << "Tong chieu dai MST: "
             << result.totalWeight << " km\n"; // In tổng chiều dài tính bằng km.
    } else {
        cout << "Khong ton tai cay khung vi do thi khong lien thong.\n"; // Thông báo không tồn tại MST nếu không liên thông.
    }

    return 0; // Kết thúc chương trình thành công.
}
