#ifndef COMPONENTS_H // Nếu tệp chưa được nạp thì mới khai báo nội dung bên dưới.
#define COMPONENTS_H // Đánh dấu tệp đã được nạp để tránh khai báo trùng.

#include <vector> // Thư viện vector giúp lưu các phần tử có kích thước linh hoạt.
using namespace std; // Cho phép dùng vector mà không cần viết std::.

class Components { // Lớp quản lý các thành phần liên thông của đồ thị.

private: // Các thuộc tính chỉ được truy cập bên trong lớp.

    // Nhan thanh phan lien thong cua tung dinh
    vector<int> component; // component[i] là mã nhóm của đỉnh i.

    // So luong thanh phan lien thong
    int componentCount; // Lưu số nhóm liên thông hiện có.

public: // Các hàm bên ngoài có thể gọi.

    // 1. Khoi tao cac thanh phan lien thong

    Components(int n) { // Hàm khởi tạo, n là số đỉnh (ga).
        component.resize(n); // Tạo n vị trí trong mảng component.
        componentCount = n; // Ban đầu có n nhóm riêng biệt.

        for (int i = 0; i < n; i++) { // Duyệt lần lượt tất cả đỉnh.
            component[i] = i; // Mỗi đỉnh được gán mã nhóm bằng chính chỉ số của nó.
        }
    }


    // 2. Lay nhan thanh phan lien thong cua dinh x

    int find(int x) { // Hàm lấy mã nhóm của đỉnh x.
        return component[x]; // Trả về nhãn thành phần liên thông của x.
    }


    // 3. Kiem tra chu trinh va hop nhat thanh phan

    bool unite(int u, int v) { // Kiểm tra và hợp nhất nhóm chứa u và v.

        int componentU = component[u]; // Lấy nhãn nhóm của đỉnh u.
        int componentV = component[v]; // Lấy nhãn nhóm của đỉnh v.

        // Hai dinh cung thanh phan lien thong
        // Them canh se tao thanh chu trinh

        if (componentU == componentV) { // Nếu hai đỉnh cùng nhóm thì đã có đường nối giữa chúng.
            return false; // Không chọn cạnh vì sẽ tạo chu trình.
        }

        // Hop nhat thanh phan V vao thanh phan U

        for (int i = 0; i < (int)component.size(); i++) { // Duyệt toàn bộ mảng nhãn để hợp nhất hai nhóm.
            if (component[i] == componentV) { // Nếu đỉnh đang thuộc nhóm của v.
                component[i] = componentU; // Đổi nhãn đỉnh đó thành nhãn nhóm của u.
            }
        }

        // Giam so luong thanh phan lien thong

        componentCount--; // Hợp nhất hai nhóm làm số nhóm giảm đi một.

        return true; // Trả về true vì đã hợp nhất thành công và có thể chọn cạnh.
    }


    // 4. Lay so luong thanh phan lien thong

    int getComponentCount() { // Hàm lấy số thành phần liên thông hiện tại.
        return componentCount; // Trả về số nhóm còn lại.
    }


    // 5. Lay danh sach cac thanh phan lien thong

    vector<vector<int>> getComponents() { // Hàm gom các đỉnh thành từng danh sách nhóm để hiển thị mô phỏng.

        int n = component.size(); // Lấy số đỉnh từ kích thước mảng.

        vector<vector<int>> groups(n); // Tạo n danh sách con, mỗi danh sách ứng với một mã nhóm.
        vector<vector<int>> result; // Tạo danh sách kết quả chỉ chứa các nhóm không rỗng.

        // Dua cac dinh cung nhan vao cung mot nhom

        for (int i = 0; i < n; i++) { // Duyệt tất cả đỉnh.
            groups[component[i]].push_back(i); // Đưa chỉ số đỉnh i vào danh sách có mã nhóm component[i].
        }

        // Chi lay cac nhom khong rong

        for (int i = 0; i < n; i++) { // Duyệt từng nhóm tạm.
            if (groups[i].size() != 0) { // Kiểm tra nhóm có chứa đỉnh hay không.
                result.push_back(groups[i]); // Thêm nhóm không rỗng vào kết quả.
            }
        }

        return result; // Trả về danh sách các thành phần liên thông.
    }
};

#endif // Kết thúc vùng khai báo bảo vệ tệp.
