#include <iostream> // Thư viện nhập xuất dữ liệu.
#include <vector> // Thư viện vector để lưu danh sách cạnh.
#include <climits> // Cung cấp INT_MAX và INT_MIN.
#include <stdexcept> // Cung cấp các loại ngoại lệ.

#include <httplib.h> // Thư viện tạo HTTP server và xử lý yêu cầu.
#include <nlohmann/json.hpp> // Thư viện đọc và tạo JSON.

#include "kruskal.h" // Nạp khai báo thuật toán Kruskal.

using namespace std; // Cho phép dùng tên std trực tiếp.

using json = nlohmann::json; // Đặt tên ngắn cho kiểu dữ liệu JSON của thư viện.

// ==================================================
// 1. CHUYEN MOT CANH SANG JSON
// ==================================================

json edgeToJson(const Edge& edge) { // Hàm chuyển một cạnh C++ thành đối tượng JSON.
    return {

        {"u", edge.u}, // Khóa u lưu chỉ số ga đầu.

        {"v", edge.v}, // Khóa v lưu chỉ số ga cuối.

        {"weight", edge.weight} // Khóa weight lưu chiều dài tuyến đường.
    };
}

// ==================================================
// 2. CHUYEN DANH SACH CANH SANG JSON
// ==================================================

json edgesToJson(const vector<Edge>& edges) { // Hàm chuyển toàn bộ danh sách cạnh thành mảng JSON.

    json result = json::array(); // Tạo mảng JSON rỗng.

    for (int i = 0; i < (int)edges.size(); i++) { // Duyệt từng cạnh trong vector.
        result.push_back(edgeToJson(edges[i])); // Chuyển cạnh sang JSON rồi thêm vào mảng.
    }

    return result; // Trả về danh sách cạnh dạng JSON.
}

// ==================================================
// 3. TRA VE THONG BAO LOI
// ==================================================

void sendError(httplib::Response& res, int status, const string& message) { // Hàm gửi mã HTTP và thông báo lỗi về trình duyệt.

    json output = {
        {"error", message} // Đặt nội dung lỗi vào trường error.
    };

    res.status = status; // Gán mã trạng thái HTTP cho phản hồi.

    res.set_content(

        output.dump(4), // Chuyển đối tượng JSON sang chuỗi, thụt lề 4 dấu cách.

        "application/json" // Khai báo loại dữ liệu phản hồi là JSON.
    );
}


// ==================================================
// 4. DOC SO NGUYEN AN TOAN TU JSON
// ==================================================

int readInt(const json& value) { // Hàm đọc số nguyên JSON, kiểm tra trước khi chuyển thành int.

    if (!value.is_number_integer()) { // Kiểm tra kiểu dữ liệu có phải số nguyên hay không.

        throw invalid_argument(
            "Gia tri phai la so nguyen."
        );
    }

    if (value.is_number_unsigned()) { // Nếu JSON lưu số nguyên không dấu.

        unsigned long long number = value.get<unsigned long long>(); // Đọc số vào kiểu unsigned long long để kiểm tra an toàn.

        if (number > INT_MAX) { // Kiểm tra giá trị vượt khả năng chứa của int.
            throw invalid_argument(
                "Gia tri vuot gioi han int."
            );
        }

        return (int)number; // Chuyển số hợp lệ thành int và trả về.
    }

    long long number = value.get<long long>(); // Đọc số nguyên có dấu bằng kiểu long long.

    if (number < INT_MIN || number > INT_MAX) { // Kiểm tra cả giới hạn dưới và giới hạn trên của int.

        throw invalid_argument(
            "Gia tri vuot gioi han int."
        );
    }

    return (int)number; // Trả về giá trị đã được kiểm tra.
}

// ==================================================
// 5. DOC VA KIEM TRA DU LIEU DO THI
// ==================================================

void readGraph(const json& input, int& n, vector<Edge>& edges, bool recordSteps) { // Hàm đọc dữ liệu đồ thị; n và edges được cập nhật qua tham chiếu.

    if (!input.is_object()) { // Dữ liệu gốc phải là một đối tượng JSON.

        throw invalid_argument(
            "Du lieu JSON khong hop le."
        );
    }


    // DOC SO DINH

    n = readInt(
        input.at("n") // Đọc trường n là số ga.
    );

    if (n <= 0) { // Số ga phải lớn hơn 0.
        throw invalid_argument(
            "So dinh phai lon hon 0."
        );
    }

    // KIEM TRA DANH SACH CANH

    const json& edgeList = input.at("edges"); // Lấy danh sách cạnh trong thuộc tính edges.

    if (!edgeList.is_array()) { // Kiểm tra danh sách cạnh có đúng dạng mảng JSON.
        throw invalid_argument(
            "Danh sach canh khong hop le."
        );
    }


    // GIOI HAN KICH THUOC DO THI

    if (n > 10000 || edgeList.size() > 100000) { // Giới hạn số đỉnh và cạnh của chương trình.
        throw invalid_argument(
            "Do thi vuot gioi han xu ly."
        );
    }

    // GIOI HAN RIENG CHO CHE DO MO PHONG

    if (recordSteps && (n > 200 || edgeList.size() > 2000)) { // Giới hạn nhỏ hơn cho mô phỏng để tránh dữ liệu bước quá lớn.
        throw invalid_argument(
            "Che do mo phong chi ho tro "
            "toi da 200 dinh va 2000 canh."
        );
    }

    // DOC CAC CANH

    edges.clear(); // Xóa danh sách cũ trước khi nạp dữ liệu mới.

    edges.reserve(edgeList.size()); // Dự trữ dung lượng cho số cạnh cần đọc.

    long long totalWeight = 0; // Dùng kiểu số lớn để kiểm tra tổng trọng số không tràn int.

    for (int i = 0; i < (int)edgeList.size(); i++) { // Duyệt từng tuyến đường trong mảng JSON.
        const json& item = edgeList[i]; // Lấy đối tượng JSON của cạnh đang xét.

        Edge edge; // Tạo biến cạnh mới.

        edge.u = readInt(item.at("u")); // Đọc chỉ số ga đầu.

        edge.v = readInt(item.at("v")); // Đọc chỉ số ga cuối.

        edge.weight = readInt(item.at("weight")); // Đọc chiều dài của tuyến đường.

        // KIEM TRA DINH VA TRONG SO

        if (edge.u < 0 || edge.u >= n || edge.v < 0 || edge.v >= n || edge.u == edge.v || edge.weight <= 0) { // Kiểm tra hai đầu mút, cạnh tự nối và trọng số.
            throw invalid_argument("Canh khong hop le."); // Báo lỗi khi cạnh không hợp lệ.
        }


        // KIEM TRA TRAN SO NGUYEN

        totalWeight = totalWeight + edge.weight; // Cộng trọng số cạnh mới vào tổng dữ liệu đầu vào.

        if (totalWeight > INT_MAX) { // Kiểm tra tổng có vượt quá INT_MAX.
            throw overflow_error(
                "Tong trong so vuot gioi han int."
            );
        }

        edges.push_back(edge); // Thêm cạnh hợp lệ vào vector.
    }
}


// ==================================================
// 6. CHUYEN MOT BUOC KRUSKAL SANG JSON
// ==================================================

json stepToJson(const KruskalStep& step) { // Hàm chuyển dữ liệu một bước Kruskal thành JSON.

    string reason; // Khai báo chuỗi giải thích trạng thái cạnh.

    if (step.accepted == true) { // Nếu cạnh được chấp nhận.
        reason = "DIFFERENT_COMPONENTS"; // Lý do: hai đầu mút ban đầu thuộc hai nhóm khác nhau.
    } else {
        reason = "CYCLE"; // Lý do: chọn cạnh sẽ tạo chu trình.
    }

    return {

        {
            "stepNumber", // Tên trường lưu số thứ tự bước.
            step.stepNumber // Giá trị số bước hiện tại.
        },

        {
            "edge",
            edgeToJson(step.edge) // Chuyển cạnh đang xét thành đối tượng JSON.
        },

        {
            "componentU",
            step.componentU // Mã nhóm ban đầu của đỉnh u.
        },

        {
            "componentV",
            step.componentV // Mã nhóm ban đầu của đỉnh v.
        },

        {
            "accepted",
            step.accepted // Cờ cho biết cạnh có được chấp nhận không.
        },

        {
            "totalWeight",
            step.totalWeight // Tổng trọng số tích lũy.
        },

        {
            "selectedCount",
            step.selectedCount // Số cạnh đã được chọn.
        },

        {
            "componentCount",
            step.componentCount // Số nhóm còn lại.
        },

        {
            "components",
            step.components // Danh sách thành phần liên thông sau bước này.
        },

        {
            "reason",
            reason // Chuỗi lý do chấp nhận hoặc loại bỏ.
        }
    };
}

// ==================================================
// 7. HAM XU LY API /mst
// ==================================================

void handleMST(const httplib::Request& req, httplib::Response& res) { // Hàm xử lý yêu cầu POST /mst từ frontend.

    try { // Bắt đầu khối xử lý có thể phát sinh ngoại lệ.

        json input = json::parse(req.body); // Đọc nội dung HTTP request thành JSON.

        int n; // Khai báo biến số đỉnh.

        vector<Edge> edges; // Tạo danh sách cạnh.

        // DOC DU LIEU

        readGraph(input, n, edges, false); // Kiểm tra và đọc dữ liệu ở chế độ không ghi từng bước.

        // CHAY KRUSKAL THONG THUONG

        MSTResult result = kruskal(n, edges); // Chạy Kruskal, nhận kết quả cuối.

        // TAO JSON KET QUA

        json output = {

            {
                "isConnected",
                result.isConnected // Trạng thái liên thông.
            },

            {
                "totalWeight",
                result.totalWeight // Tổng trọng số kết quả.
            },

            {
                "selectedEdges",
                edgesToJson(
                    result.selectedEdges // Danh sách cạnh đã được chọn.
                )
            }
        };

        // TRA KET QUA VE FRONTEND

        res.set_content(output.dump(4), "application/json"); // Gửi JSON kết quả về trình duyệt.

    } catch (const json::exception&) { // Bắt lỗi đọc hoặc truy cập dữ liệu JSON.

        sendError(res, 400, "JSON khong hop le." ); // Phản hồi HTTP 400 do dữ liệu JSON không hợp lệ.

    } catch (const invalid_argument& e) { // Bắt lỗi đối số do dữ liệu đầu vào sai.

        sendError(res, 400, e.what()); // Trả về thông báo cụ thể của ngoại lệ.

    } catch (const overflow_error& e) { // Bắt lỗi tràn giới hạn số nguyên.
        sendError(res, 400, e.what()); // Báo lỗi dữ liệu bằng HTTP 400.

    } catch (const exception& e) { // Bắt các ngoại lệ khác trong quá trình xử lý.
        cerr << e.what() << "\n"; // In thông báo chi tiết trên Terminal.
        sendError(res, 500, "Loi xu ly tu Server."); // Trả lỗi server HTTP 500 cho trình duyệt.
    }
}

// ==================================================
// 8. HAM XU LY API /mst/steps
// ==================================================

void handleMSTSteps(const httplib::Request& req, httplib::Response& res) { // Hàm xử lý yêu cầu POST /mst/steps.

    try {

        json input = json::parse(req.body); // Đọc JSON được gửi từ trình duyệt.

        int n; // Khai báo số ga.

        vector<Edge> edges; // Tạo danh sách tuyến đường.

        // DOC DU LIEU

        readGraph(input, n, edges, true); // Đọc và kiểm tra dữ liệu với giới hạn mô phỏng.

        // CHAY KRUSKAL CO GHI LAI TUNG BUOC

        KruskalTraceResult result =

            kruskalWithSteps(n, edges); // Chạy Kruskal có ghi lại từng bước xét cạnh.


        // TAO DANH SACH CAC BUOC

        json steps = json::array(); // Tạo mảng JSON chứa dữ liệu mô phỏng.

        for (int i = 0; i < (int)result.steps.size(); i++) { // Duyệt tất cả bước đã ghi nhận.
            steps.push_back(stepToJson(result.steps[i])); // Chuyển mỗi bước thành JSON rồi thêm vào mảng.
        }

        // KHOI TAO CAC THANH PHAN LIEN THONG

        json initialComponents = json::array(); // Tạo mảng lưu các thành phần liên thông ban đầu.

        for (int i = 0; i < n; i++) { // Duyệt lần lượt n đỉnh.
            initialComponents.push_back(
                json::array({i}) // Ban đầu mỗi đỉnh là một thành phần liên thông riêng.
            );
        }


        // TAO JSON KET QUA

        json output = {
            {
                "vertexCount",
                n // Số đỉnh của đồ thị.
            },

            {
                "edgeCount",
                result.sortedEdges.size() // Số cạnh trong danh sách đã sắp xếp.
            },

            {
                "isConnected",
                result.isConnected // Cờ xác nhận đồ thị liên thông.
            },

            {
                "totalWeight",
                result.totalWeight // Tổng trọng số kết quả cuối.
            },

            {
                "selectedEdges",
                edgesToJson(
                    result.selectedEdges // Danh sách cạnh được chọn.
                )
            },

            {
                "sortedEdges",
                edgesToJson(
                    result.sortedEdges // Danh sách cạnh đã sắp xếp.
                )
            },

            {
                "initialComponents",
                initialComponents // Các nhóm ban đầu trước khi xét cạnh.
            },

            {
                "stepCount",
                result.steps.size() // Số bước thuật toán thực hiện.
            },

            {
                "steps",
                steps // Toàn bộ dữ liệu từng bước.
            }
        };


        // TRA KET QUA VE FRONTEND

        res.set_content(output.dump(4), "application/json"); // Gửi dữ liệu mô phỏng dạng JSON cho frontend.

    } catch (const json::exception&) { // Bắt ngoại lệ về JSON.

        sendError(res, 400, "JSON khong hop le."); // Báo lỗi HTTP 400.

    } catch (const invalid_argument& e) { // Bắt lỗi đối số không hợp lệ.

        sendError(res, 400, e.what()); // Gửi nội dung lỗi dữ liệu đầu vào.

    } catch (const overflow_error& e) { // Bắt lỗi tràn số.

        sendError(res, 400, e.what()); // Báo lỗi tràn số bằng HTTP 400.

    } catch (const exception& e) { // Bắt lỗi khác của server.

        cerr << e.what() << "\n"; // In thông báo lỗi lên Terminal.

        sendError(
            res,
            500, // Dùng mã HTTP 500 cho lỗi xử lý nội bộ.
            "Loi xu ly tu Server."
        );
    }
}


// ==================================================
// 9. KHOI TAO HTTP SERVER
// ==================================================

int main() { // Hàm chính khởi tạo và chạy server.

    httplib::Server server; // Tạo đối tượng HTTP server.

    // GIOI HAN KICH THUOC HTTP REQUEST

    server.set_payload_max_length(
        10 * 1024 * 1024 // Giới hạn nội dung request ở 10 MiB.
    );

    // KET NOI THU MUC FRONTEND

    if (!server.set_mount_point("/", "./Source/frontend")) { // Phục vụ tệp giao diện từ Source/frontend tại đường dẫn gốc.
        cerr
            << "Khong tim thay thu muc frontend.\n";

        return 1; // Dừng chương trình nếu không tìm thấy thư mục giao diện.
    }


    // DANG KY API MST THONG THUONG

    server.Post(
        "/mst", // Địa chỉ API tính kết quả MST.

        handleMST // Chỉ định hàm xử lý yêu cầu /mst.
    );


    // DANG KY API MO PHONG KRUSKAL

    server.Post(
        "/mst/steps", // Địa chỉ API trả về các bước Kruskal.

        handleMSTSteps // Chỉ định hàm xử lý yêu cầu /mst/steps.
    );


    // HIEN THI THONG TIN SERVER

    cout << "\n";

    cout << "====================================\n";

    cout << "       RAILWAY MST SERVER\n";

    cout << "====================================\n";

    cout << "URL: http://localhost:8080\n"; // In địa chỉ truy cập website trên máy chạy server.

    cout << "POST /mst\n"; // In địa chỉ API tìm MST.

    cout << "POST /mst/steps\n"; // In địa chỉ API mô phỏng.

    cout << "====================================\n";


    // KHOI DONG SERVER

    if (!server.listen("127.0.0.1", 8080)) { // Lắng nghe kết nối nội bộ tại cổng 8080.
        cerr
            << "Khong the khoi dong Server.\n";

        return 1; // Trả mã lỗi nếu server không khởi động được.
    }

    return 0; // Kết thúc chương trình với mã thành công.
}