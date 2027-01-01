#include "kruskal.h" // Nạp cấu trúc Edge và các cấu trúc kết quả.
#include "components.h" // Nạp lớp quản lý thành phần liên thông.

#include <algorithm> // Thư viện hỗ trợ sort, min và max.
#include <climits> // Cung cấp giới hạn INT_MAX của kiểu int.
#include <stdexcept> // Cung cấp các loại ngoại lệ báo lỗi.

using namespace std; // Sử dụng trực tiếp tên trong không gian std.


// ==================================================
// 1. KIỂM TRA DỮ LIỆU ĐỒ THỊ
// ==================================================

void validateGraph(int n, const vector<Edge>& edges) { // Hàm kiểm tra dữ liệu đầu vào; truyền danh sách cạnh bằng tham chiếu chỉ đọc.

    // Kiểm tra số lượng đỉnh

    if (n <= 0) { // Số đỉnh phải lớn hơn 0.
        throw invalid_argument("So dinh khong hop le."); // Ném ngoại lệ nếu số đỉnh không hợp lệ.
    }

    long long total = 0; // Dùng long long để cộng trước khi kiểm tra giới hạn int.
    vector<long long> edgeKeys; // Lưu mã định danh của các cạnh vô hướng.
    int edgeCount = (int)edges.size(); // Lấy số cạnh từ kích thước vector.

    // Kiểm tra từng cạnh của đồ thị

    for (int i = 0; i < edgeCount; i++) { // Duyệt từng cạnh trong danh sách.

        int u = edges[i].u; // Lấy chỉ số đỉnh đầu.
        int v = edges[i].v; // Lấy chỉ số đỉnh cuối.
        int weight = edges[i].weight; // Lấy chiều dài tuyến đường.

        // Kiểm tra chỉ số đỉnh và trọng số

        if (u < 0 || u >= n || v < 0 || v >= n || u == v || weight <= 0) { // Kiểm tra chỉ số đỉnh, cạnh tự nối và trọng số không dương.
            throw invalid_argument("Canh khong hop le."); // Báo lỗi nếu có ít nhất một điều kiện không hợp lệ.
        }

        // Cạnh vô hướng (u, v) và (v, u) có cùng mã.
        int a = min(u, v); // Xác định đỉnh có chỉ số nhỏ hơn.
        int b = max(u, v); // Xác định đỉnh có chỉ số lớn hơn.
        edgeKeys.push_back((long long)a * n + b); // Mã hóa cạnh a-b; cạnh b-a cũng có cùng mã.

        total = total + weight; // Cộng trọng số cạnh hiện tại vào tổng.

        // Kiểm tra tổng trọng số có vượt giới hạn int

        if (total > INT_MAX) { // Kiểm tra tổng có vượt giới hạn kiểu int.
            throw overflow_error("Tong trong so vuot gioi han int."); // Báo lỗi tràn số trước khi thuật toán xử lý.
        }
    }

    // Sắp xếp mã cạnh để phát hiện cạnh trùng lặp.
    sort(edgeKeys.begin(), edgeKeys.end()); // Sắp xếp mã cạnh để các mã trùng nằm cạnh nhau.
    for (int i = 1; i < edgeCount; i++) { // Duyệt từ mã thứ hai đến hết danh sách.
        if (edgeKeys[i] == edgeKeys[i - 1]) { // So sánh mã hiện tại với mã ngay trước.
            throw invalid_argument("Canh trung lap."); // Báo lỗi nếu hai cạnh vô hướng bị trùng.
        }
    }
}


// ==================================================
// 2. HÀM SO SÁNH HAI CẠNH
// ==================================================

bool compareEdges(Edge a, Edge b) { // Hàm so sánh dùng để xác định thứ tự của hai cạnh.

    // So sánh trọng số

    if (a.weight != b.weight) { // Khi hai trọng số khác nhau.
        return a.weight < b.weight; // Cạnh có trọng số nhỏ hơn được đứng trước.
    }

    // Nếu trọng số bằng nhau, so sánh đỉnh u

    if (a.u != b.u) { // Nếu trọng số bằng nhau nhưng đỉnh u khác nhau.
        return a.u < b.u; // Ưu tiên cạnh có chỉ số u nhỏ hơn.
    }

    // Nếu đỉnh u bằng nhau, so sánh đỉnh v

    return a.v < b.v; // Nếu u cũng bằng nhau, ưu tiên chỉ số v nhỏ hơn để thứ tự dễ đối chiếu.
}


// ==================================================
// 3. THỰC HIỆN THUẬT TOÁN KRUSKAL
// ==================================================

KruskalTraceResult runKruskal(int n, vector<Edge> edges, bool recordSteps) { // Hàm Kruskal dùng chung cho chế độ tính MST và mô phỏng.

    // Bước 1: Kiểm tra dữ liệu đồ thị

    validateGraph(n, edges); // Kiểm tra tính hợp lệ trước khi sắp xếp và chọn cạnh.

    KruskalTraceResult result; // Tạo kết quả với tổng bằng 0 và danh sách cạnh rỗng.


    // Bước 2: Sắp xếp các cạnh theo trọng số tăng dần

    sort(edges.begin(), edges.end(), compareEdges); // Sắp xếp cạnh tăng dần theo hàm compareEdges.

    // Lưu danh sách cạnh đã sắp xếp nếu mô phỏng

    if (recordSteps == true) { // Chỉ lưu danh sách đã sắp xếp khi cần mô phỏng.
        result.sortedEdges = edges; // Sao chép danh sách cạnh đã sắp xếp vào kết quả.
    }


    // Bước 3: Khởi tạo các thành phần liên thông

    Components components(n); // Khởi tạo mỗi đỉnh thành một nhóm liên thông riêng.

    int stepNumber = 0; // Đặt số bước đã thực hiện bằng 0.
    int edgeCount = (int)edges.size(); // Lấy số cạnh cần duyệt.


    // Bước 4: Lần lượt xét các cạnh

    for (int i = 0; i < edgeCount; i++) { // Duyệt các cạnh theo thứ tự trọng số tăng dần.

        // Dừng khi đã chọn đủ n - 1 cạnh

        if ((int)result.selectedEdges.size() == n - 1) { // Cây khung của n đỉnh cần đúng n - 1 cạnh.
            break; // Dừng xét các cạnh còn lại vì đã có đủ cạnh.
        }

        // Lấy cạnh đang xét

        Edge edge = edges[i]; // Lấy cạnh thứ i trong danh sách.

        int u = edge.u; // Xác định đỉnh đầu của cạnh.
        int v = edge.v; // Xác định đỉnh cuối của cạnh.

        // Lấy nhãn thành phần liên thông của hai đỉnh

        int componentU = components.find(u); // Lấy nhãn nhóm của u trước khi hợp nhất.
        int componentV = components.find(v); // Lấy nhãn nhóm của v trước khi hợp nhất.

        // Kiểm tra chu trình và hợp nhất thành phần

        bool accepted = components.unite(u, v); // Hàm unite trả về true nếu hai nhóm khác nhau và đã được hợp nhất.

        // Nếu cạnh không tạo thành chu trình

        if (accepted == true) { // Chỉ xử lý cạnh khi không tạo chu trình.

            // Thêm cạnh vào cây khung

            result.selectedEdges.push_back(edge); // Thêm cạnh được chấp nhận vào danh sách kết quả.

            // Cộng trọng số của cạnh

            result.totalWeight = result.totalWeight + edge.weight; // Cộng chiều dài cạnh vào tổng trọng số tích lũy.
        }


        // Bước 5: Ghi nhận trạng thái của từng bước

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

            // Thêm bước hiện tại vào danh sách

            result.steps.push_back(step); // Đưa dữ liệu bước vào danh sách mô phỏng.
        }
    }


    // Bước 6: Kiểm tra tính liên thông của đồ thị

    if (components.getComponentCount() == 1) { // Nếu tất cả các đỉnh đã thuộc một nhóm.
        result.isConnected = true; // Đồ thị liên thông và tồn tại cây khung.
    }
    else {
        result.isConnected = false; // Đồ thị không liên thông, không tồn tại MST cho toàn bộ đồ thị.
    }


    // Bước 7: Trả về kết quả

    return result; // Trả về kết quả thuật toán và dữ liệu bước nếu có.
}


// ==================================================
// 4. KRUSKAL THÔNG THƯỜNG
// ==================================================

MSTResult kruskal(int n, vector<Edge> edges) { // Hàm gọi Kruskal để tính kết quả cuối cùng.

    // Thực hiện Kruskal, không ghi lại từng bước

    KruskalTraceResult coreResult = runKruskal(n, edges, false); // Chạy hàm dùng chung với recordSteps bằng false.

    MSTResult result; // Tạo kết quả gọn cho chế độ tìm MST.

    result.isConnected = coreResult.isConnected; // Sao chép trạng thái liên thông.
    result.totalWeight = coreResult.totalWeight; // Sao chép tổng trọng số.
    result.selectedEdges = coreResult.selectedEdges; // Sao chép danh sách cạnh được chọn.

    return result; // Trả về kết quả cho bên gọi hàm.
}


// ==================================================
// 5. KRUSKAL CÓ GHI LẠI TỪNG BƯỚC
// ==================================================

KruskalTraceResult kruskalWithSteps(int n, vector<Edge> edges) { // Hàm chạy thuật toán với chức năng ghi từng bước.

    // Thực hiện Kruskal và ghi lại từng bước

    return runKruskal(n, edges, true); // Chạy hàm dùng chung với recordSteps bằng true.
}
