
"use strict";

// ==================================================
// 1. KHOI TAO CUA SO HUONG DAN
// ==================================================

function initializeGuide() { // Hàm khởi tạo cửa sổ hướng dẫn sử dụng website.

    const navigation = document.querySelector(".navigation"); // Tìm thanh điều hướng của trang web.

    if (!navigation) { // Nếu không tìm thấy thanh điều hướng.

        console.error("Khong tim thay thanh navigation."); // In thông báo lỗi vào console.

        return; // Dừng hàm vì không có nơi để đặt nút hướng dẫn.
    }

    if (document.getElementById("guideDialog")) { // Kiểm tra hộp thoại hướng dẫn đã tồn tại chưa.

        return; // Tránh tạo hộp thoại trùng lặp.
    }


    // ==================================================
    // 2. TAO NUT HUONG DAN
    // ==================================================

    const guideButton = document.createElement("button"); // Tạo nút HTML mới.

    guideButton.id = "openGuide"; // Gán id cho nút hướng dẫn.

    guideButton.type = "button"; // Chỉ định đây là nút bấm thông thường.

    guideButton.className = "guide-button"; // Gắn lớp CSS để định dạng nút.

    guideButton.textContent = "📖 Hướng dẫn sử dụng"; // Đặt văn bản hiển thị trên nút.

    navigation.appendChild(guideButton); // Đưa nút vào thanh điều hướng.


    // ==================================================
    // 3. TAO DIALOG
    // ==================================================

    const guideDialog = document.createElement("dialog"); // Tạo phần tử dialog để hiển thị hướng dẫn.

    guideDialog.id = "guideDialog"; // Gán id cho hộp thoại.

    guideDialog.className = "guide-dialog"; // Gắn lớp CSS định dạng cửa sổ.

    guideDialog.setAttribute(
        "aria-labelledby", // Liên kết hộp thoại với tiêu đề để hỗ trợ khả năng truy cập.
        "guideTitle"
    );


    // ==================================================
    // 4. NOI DUNG HUONG DAN
    // ==================================================

    guideDialog.innerHTML = `

        <div class="guide-header">

            <div>

                <h2 id="guideTitle">
                    📖 Hướng dẫn sử dụng
                </h2>

                <p>
                    Railway-MST v1.0
                    — Railway Network Optimization System
                </p>

            </div>

            <button
                id="closeGuide"
                class="guide-close"
                type="button"
                aria-label="Đóng hướng dẫn">

                ×

            </button>

        </div>


        <div class="guide-content">

            <p class="guide-intro">

                Railway-MST là ứng dụng mô phỏng và
                tối ưu mạng lưới đường sắt bằng
                thuật toán Kruskal kết hợp với
                phương pháp kiểm tra thành phần liên thông.

            </p>


            <h3 class="guide-section-title">

                I. Các bước sử dụng

            </h3>


            <div class="guide-step">

                <div class="guide-step-number">01</div>

                <div class="guide-step-content">

                    <h3>Tải bản đồ</h3>

                    <p>

                        Nhấn nút Tải bản đồ và chọn
                        ảnh PNG, JPG hoặc WebP từ máy tính.

                        Bạn cũng có thể tạo đồ thị
                        trực tiếp mà không cần ảnh bản đồ.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">02</div>

                <div class="guide-step-content">

                    <h3>Thêm ga đường sắt</h3>

                    <p>

                        Chọn công cụ Thêm ga.

                        Nhấn vào vị trí mong muốn
                        trên vùng bản đồ để tạo ga.

                        Sử dụng Đổi tên ga để đặt
                        tên phù hợp cho từng địa điểm.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">03</div>

                <div class="guide-step-content">

                    <h3>Kết nối các ga</h3>

                    <p>

                        Chọn công cụ Nối hai ga.

                        Nhấn lần lượt vào hai ga
                        cần kết nối.

                        Nhập trọng số tương ứng
                        với chiều dài tuyến đường
                        tính bằng kilomet.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">04</div>

                <div class="guide-step-content">

                    <h3>Chỉnh sửa mạng lưới</h3>

                    <p>

                        Sử dụng các công cụ Di chuyển ga,
                        Đổi tên ga, Sửa trọng số,
                        Xóa ga và Xóa tuyến đường
                        để điều chỉnh đồ thị.

                        Nhấn Esc để thoát công cụ
                        đang sử dụng.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">05</div>

                <div class="guide-step-content">

                    <h3>Tìm cây khung nhỏ nhất</h3>

                    <p>

                        Nhấn nút Tìm cây khung nhỏ nhất.

                        Chương trình gửi dữ liệu đồ thị
                        đến Backend C++ để thực hiện
                        thuật toán Kruskal.

                        Nếu đồ thị liên thông,
                        các tuyến thuộc MST sẽ được
                        hiển thị bằng màu xanh lá cây.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">06</div>

                <div class="guide-step-content">

                    <h3>Quan sát mô phỏng Kruskal</h3>

                    <p>

                        Nhấn Mô phỏng Kruskal,
                        sau đó nhấn Bắt đầu.

                        Sử dụng Bước trước, Bước tiếp
                        hoặc Chạy tự động để quan sát
                        quá trình xét cạnh, kiểm tra
                        chu trình và hợp nhất thành phần liên thông.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">07</div>

                <div class="guide-step-content">

                    <h3>Xem kết quả</h3>

                    <p>

                        Quan sát số lượng đỉnh, số lượng cạnh,
                        số cạnh thuộc cây khung nhỏ nhất,
                        tổng trọng số ban đầu và tổng trọng số MST.

                    </p>

                </div>

            </div>


            <div class="guide-step">

                <div class="guide-step-number">08</div>

                <div class="guide-step-content">

                    <h3>Lưu và mở dữ liệu</h3>

                    <p>

                        Nhấn Export JSON để lưu
                        dữ liệu đồ thị và ảnh bản đồ.

                        Nhấn Import JSON để mở lại
                        dữ liệu đã lưu hoặc sử dụng
                        các bộ dữ liệu mẫu.

                    </p>

                </div>

            </div>


            <h3 class="guide-section-title">

                II. Ý nghĩa màu sắc

            </h3>


            <table class="guide-table">

                <thead>

                    <tr>

                        <th>Màu sắc</th>

                        <th>Ý nghĩa</th>

                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <td>
                            <span class="guide-color guide-blue">
                            </span>
                            Xanh dương
                        </td>

                        <td>Ga đường sắt</td>

                    </tr>

                    <tr>

                        <td>
                            <span class="guide-color guide-green">
                            </span>
                            Xanh lá
                        </td>

                        <td>Cạnh được chấp nhận vào MST</td>

                    </tr>

                    <tr>

                        <td>
                            <span class="guide-color guide-red">
                            </span>
                            Đỏ
                        </td>

                        <td>Cạnh bị loại vì tạo chu trình</td>

                    </tr>


                    <tr>

                        <td>
                            <span class="guide-color guide-gray">
                            </span>
                            Xám
                        </td>

                        <td>Cạnh chưa xét hoặc không thuộc MST</td>

                    </tr>

                </tbody>

            </table>


            <h3 class="guide-section-title">

                III. Điều kiện tồn tại MST

            </h3>

            <p class="guide-intro">

                Đồ thị phải là đồ thị vô hướng,
                có trọng số và liên thông.

                Với n đỉnh, một cây khung nhỏ nhất
                có đúng n - 1 cạnh.

                Nếu đồ thị không liên thông,
                không tồn tại cây khung bao phủ
                toàn bộ các đỉnh.

            </p>


            <h3 class="guide-section-title">

                IV. Dữ liệu mẫu

            </h3>

            <table class="guide-table">

                <thead>

                    <tr>

                        <th>Tên file</th>

                        <th>Mục đích</th>

                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <td>01-basic.json</td>

                        <td>Đồ thị liên thông cơ bản</td>

                    </tr>

                    <tr>

                        <td>02-disconnected.json</td>

                        <td>Đồ thị không liên thông</td>

                    </tr>

                    <tr>

                        <td>03-equal-weight.json</td>

                        <td>Các cạnh có trọng số bằng nhau</td>

                    </tr>

                    <tr>

                        <td>04-railway-hcm.json</td>

                        <td>Mạng lưới đường sắt giả lập</td>

                    </tr>

                </tbody>

            </table>


            <div class="guide-note">

                <strong>Lưu ý:</strong>

                Trọng số được cung cấp bởi người dùng.

                Kết quả của chương trình là phương án
                tối ưu theo mô hình lý thuyết đồ thị,
                không phải phương án thiết kế
                đường sắt thực tế.

            </div>

        </div>


        <div class="guide-footer">

            <button
                id="finishGuide"
                class="primary"
                type="button">

                Đã hiểu — Bắt đầu sử dụng

            </button>

        </div>

    `;


    // ==================================================
    // 5. THEM DIALOG VAO TRANG WEB
    // ==================================================

    document.body.appendChild(guideDialog); // Đưa hộp thoại đã tạo vào trang web.


    // ==================================================
    // 6. SU KIEN MO HUONG DAN
    // ==================================================

    guideButton.addEventListener("click", function () { // Gắn sự kiện nhấp nút hướng dẫn.

        if (!guideDialog.open) { // Chỉ mở khi hộp thoại đang đóng.

            guideDialog.showModal(); // Hiển thị hộp thoại dạng modal.

            guideDialog.scrollTop = 0; // Cuộn về đầu nội dung hướng dẫn.
        }
    });


    // ==================================================
    // 7. SU KIEN DONG HUONG DAN
    // ==================================================

    document
        .getElementById("closeGuide")
        .addEventListener("click", function () { // Gắn sự kiện nhấp nút đóng.

            guideDialog.close(); // Đóng hộp thoại.
        });


    document
        .getElementById("finishGuide")
        .addEventListener("click", function () { // Gắn sự kiện nhấp nút hoàn tất.

            guideDialog.close(); // Đóng hộp thoại sau khi đọc xong.
        });


    // ==================================================
    // 8. DONG BANG PHIM ESC
    // ==================================================

    guideDialog.addEventListener("keydown", function (event) { // Theo dõi thao tác bàn phím trong cửa sổ.

        if (event.key === "Escape") { // Khi người dùng nhấn Escape.

            event.preventDefault(); // Ngăn hành vi mặc định của phím.

            event.stopPropagation(); // Ngăn sự kiện tiếp tục truyền đến công cụ đồ thị.

            guideDialog.close(); // Đóng hộp thoại.
        }
    });


    // ==================================================
    // 9. KHOI PHUC FOCUS
    // ==================================================

    guideDialog.addEventListener("close", function () { // Lắng nghe khi hộp thoại đóng.

        guideButton.focus(); // Đưa vùng tập trung bàn phím về nút hướng dẫn.
    });

}


// ==================================================
// 10. KHOI TAO KHI TRANG WEB SAN SANG
// ==================================================

if (document.readyState === "loading") { // Kiểm tra trang HTML đã được tải xong chưa.

    document.addEventListener(
        "DOMContentLoaded", // Chờ sự kiện HTML đã được phân tích xong.
        initializeGuide // Gọi hàm khởi tạo hướng dẫn khi trang sẵn sàng.
    );

} else {

    initializeGuide(); // Nếu HTML đã sẵn sàng thì khởi tạo ngay.
}