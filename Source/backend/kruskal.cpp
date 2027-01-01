#include "kruskal.h" // Nạp cấu trúc Edge và các cấu trúc kết quả.
#include "components.h" // Nạp lớp quản lý thành phần liên thông.

#include <algorithm> // Thư viện hỗ trợ sort, min và max.
#include <climits> // Cung cấp giới hạn INT_MAX của kiểu int.
#include <stdexcept> // Cung cấp các loại ngoại lệ báo lỗi.

using namespace std; // Sử dụng trực tiếp tên trong không gian std.


// ==================================================
// 1. KIEM TRA DU LIEU DO THI
// ==================================================

void validateGraph(int n, const vector<Edge>& edges) { // Hàm kiểm tra dữ liệu đầu vào; truyền danh sách cạnh bằng tham chiếu chỉ đọc.

    // Kiem tra so luong dinh

    if (n <= 0) { // Số đỉnh phải lớn hơn 0.
        throw invalid_argument("So dinh khong hop le."); // Ném ngoại lệ nếu số đỉnh không hợp lệ.
    }

    long long total = 0; // Dùng long long để cộng trước khi kiểm tra giới hạn int.
    vector<long long> edgeKeys; // Lưu mã định danh của các cạnh vô hướng.
    int edgeCount = (int)edges.size(); // Lấy số cạnh từ kích thước vector.

    // Kiem tra tung canh cua do thi

    for (int i = 0; i < edgeCount; i++) { // Duyệt từng cạnh trong danh sách.

        int u = edges[i].u; // Lấy chỉ số đỉnh đầu.
        int v = edges[i].v; // Lấy chỉ số đỉnh cuối.
        int weight = edges[i].weight; // Lấy chiều dài tuyến đường.

        // Kiem tra chi so dinh va trong so

        if (u < 0 || u >= n || v < 0 || v >= n || u == v || weight <= 0) { // Kiểm tra chỉ số đỉnh, cạnh tự nối và trọng số không dương.
            throw invalid_argument("Canh khong hop le."); // Báo lỗi nếu có ít nhất một điều kiện không hợp lệ.
        }

        // Cạnh vô hướng (u, v) và (v, u) có cùng mã.
        int a = min(u, v); // Xác định đỉnh có chỉ số nhỏ hơn.
        int b = max(u, v); // Xác định đỉnh có chỉ số lớn hơn.
        edgeKeys.push_back((long long)a * n + b); // Mã hóa cạnh a-b; cạnh b-a cũng có cùng mã.

        total = total + weight; // Cộng trọng số cạnh hiện tại vào tổng.

        // Kiem tra tong trong so co vuot gioi han int

        if (total > INT_MAX) { // Kiểm tra tổng có vượt giới hạn kiểu int.
            throw overflow_error("Tong trong so vuot gioi han int."); // Báo lỗi tràn số trước khi thuật toán xử lý.
        }
    }

    // Sap xep ma canh de phat hien canh trung lap.
    sort(edgeKeys.begin(), edgeKeys.end()); // Sắp xếp mã cạnh để các mã trùng nằm cạnh nhau.
    for (int i = 1; i < edgeCount; i++) { // Duyệt từ mã thứ hai đến hết danh sách.
        if (edgeKeys[i] == edgeKeys[i - 1]) { // So sánh mã hiện tại với mã ngay trước.
            throw invalid_argument("Canh trung lap."); // Báo lỗi nếu hai cạnh vô hướng bị trùng.
        }
    }
}


// ==================================================
// 2. HAM SO SANH HAI CANH
// ==================================================

bool compareEdges(Edge a, Edge b) { // Hàm so sánh dùng để xác định thứ tự của hai cạnh.

    // So sanh trong so

    if (a.weight != b.weight) { // Khi hai trọng số khác nhau.
        return a.weight < b.weight; // Cạnh có trọng số nhỏ hơn được đứng trước.
    }

    // Neu trong so bang nhau, so sanh dinh u

    if (a.u != b.u) { // Nếu trọng số bằng nhau nhưng đỉnh u khác nhau.
        return a.u < b.u; // Ưu tiên cạnh có chỉ số u nhỏ hơn.
    }

    // Neu dinh u bang nhau, so sanh dinh v

    return a.v < b.v; // Nếu u cũng bằng nhau, ưu tiên chỉ số v nhỏ hơn để thứ tự dễ đối chiếu.
}


// ==================================================
// 3. THUC HIEN THUAT TOAN KRUSKAL
// ==================================================

KruskalTraceResult runKruskal(int n, vector<Edge> edges, bool recordSteps) { // Hàm Kruskal dùng chung cho chế độ tính MST và mô phỏng.

    // Buoc 1: Kiem tra du lieu do thi

    validateGraph(n, edges); // Kiểm tra tính hợp lệ trước khi sắp xếp và chọn cạnh.

    KruskalTraceResult result; // Tạo kết quả với tổng bằng 0 và danh sách cạnh rỗng.


    // Buoc 2: Sap xep cac canh theo trong so tang dan

    sort(edges.begin(), edges.end(), compareEdges); // Sắp xếp cạnh tăng dần theo hàm compareEdges.

    // Luu danh sach canh da sap xep neu mo phong

    if (recordSteps == true) { // Chỉ lưu danh sách đã sắp xếp khi cần mô phỏng.
        result.sortedEdges = edges; // Sao chép danh sách cạnh đã sắp xếp vào kết quả.
    }


    // Buoc 3: Khoi tao cac thanh phan lien thong

    Components components(n); // Khởi tạo mỗi đỉnh thành một nhóm liên thông riêng.

    int stepNumber = 0; // Đặt số bước đã thực hiện bằng 0.
    int edgeCount = (int)edges.size(); // Lấy số cạnh cần duyệt.


    // Buoc 4: Lan luot xet cac canh

    for (int i = 0; i < edgeCount; i++) { // Duyệt các cạnh theo thứ tự trọng số tăng dần.

        // Dung khi da chon du n - 1 canh

        if ((int)result.selectedEdges.size() == n - 1) { // Cây khung của n đỉnh cần đúng n - 1 cạnh.
            break; // Dừng xét các cạnh còn lại vì đã có đủ cạnh.
        }

        // Lay canh dang xet

        Edge edge = edges[i]; // Lấy cạnh thứ i trong danh sách.

        int u = edge.u; // Xác định đỉnh đầu của cạnh.
        int v = edge.v; // Xác định đỉnh cuối của cạnh.

        // Lay nhan thanh phan lien thong cua hai dinh

        int componentU = components.find(u); // Lấy nhãn nhóm của u trước khi hợp nhất.
        int componentV = components.find(v); // Lấy nhãn nhóm của v trước khi hợp nhất.

        // Kiem tra chu trinh va hop nhat thanh phan

        bool accepted = components.unite(u, v); // Hàm unite trả về true nếu hai nhóm khác nhau và đã được hợp nhất.

        // Neu canh khong tao thanh chu trinh

        if (accepted == true) { // Chỉ xử lý cạnh khi không tạo chu trình.

            // Them canh vao cay khung

            result.selectedEdges.push_back(edge); // Thêm cạnh được chấp nhận vào danh sách kết quả.

            // Cong trong so cua canh

            result.totalWeight = result.totalWeight + edge.weight; // Cộng chiều dài cạnh vào tổng trọng số tích lũy.
        }


        // Buoc 5: Ghi nhan trang thai cua tung buoc

        if (recordSteps == true) { // Chỉ ghi dữ liệu chi tiết khi đang chạy chế độ mô phỏng.

            KruskalStep step; // Tạo cấu trúc lưu một bước xét cạnh.

            stepNumber++; // Tăng số thứ tự bước thêm một.

            step.stepNumber = stepNumber; // Gán số thứ tự vào dữ liệu bước.

            step.edge = edge; // Lưu cạnh vừa xét.

            step.componentU = componentU; // Lưu mã nhóm cũ của đỉnh u.
            step.componentV = componentV; // Lưu mã nhóm cũ của đỉnh v.

            step.accepted = accepted; // Lưu trạng thái chấp nhận hay loại bỏ cạnh.

            step.totalWeight = result.totalWeight; // Lưu tổng trọng số sau khi xét cạnh.

            step.selectedCount = result.selectedEdges.size(); // Lưu số cạnh hiện đã được chọn.

            step.componentCount = components.getComponentCount(); // Lưu số nhóm liên thông còn lại.

            step.components = components.getComponents(); // Lưu danh sách các nhóm đỉnh hiện tại.

            // Them buoc hien tai vao danh sach

            result.steps.push_back(step); // Đưa dữ liệu bước vào danh sách mô phỏng.
        }
    }


    // Buoc 6: Kiem tra tinh lien thong cua do thi

    if (components.getComponentCount() == 1) { // Nếu tất cả các đỉnh đã thuộc một nhóm.
        result.isConnected = true; // Đồ thị liên thông và tồn tại cây khung.
    }
    else {
        result.isConnected = false; // Đồ thị không liên thông, không tồn tại MST cho toàn bộ đồ thị.
    }


    // Buoc 7: Tra ve ket qua

    return result; // Trả về kết quả thuật toán và dữ liệu bước nếu có.
}


// ==================================================
// 4. KRUSKAL THONG THUONG
// ==================================================

MSTResult kruskal(int n, vector<Edge> edges) { // Hàm gọi Kruskal để tính kết quả cuối cùng.

    // Thuc hien Kruskal, khong ghi lai tung buoc

    KruskalTraceResult coreResult = runKruskal(n, edges, false); // Chạy hàm dùng chung với recordSteps bằng false.

    MSTResult result; // Tạo kết quả gọn cho chế độ tìm MST.

    result.isConnected = coreResult.isConnected; // Sao chép trạng thái liên thông.
    result.totalWeight = coreResult.totalWeight; // Sao chép tổng trọng số.
    result.selectedEdges = coreResult.selectedEdges; // Sao chép danh sách cạnh được chọn.

    return result; // Trả về kết quả cho bên gọi hàm.
}


// ==================================================
// 5. KRUSKAL CO GHI LAI TUNG BUOC
// ==================================================

KruskalTraceResult kruskalWithSteps(int n, vector<Edge> edges) { // Hàm chạy thuật toán với chức năng ghi từng bước.

    // Thuc hien Kruskal va ghi lai tung buoc

    return runKruskal(n, edges, true); // Chạy hàm dùng chung với recordSteps bằng true.
}
