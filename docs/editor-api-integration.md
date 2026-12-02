# Tích hợp tool chấm BGK vào Editor

Bộ bàn giao nằm ở `handoff-editor-api/`. Tạo lại từ thư mục gốc bằng `node scripts/build-editor-integration.cjs --handoff`. DEV triển khai toàn bộ thư mục trong Editor trên một URL riêng có dấu gạch chéo cuối. Giữ nguyên cấu trúc `shared/` và `assets/`. Bộ này cần phiên và API của Editor để chạy.

## Kết nối trên hệ thống

`index.html` là khung chạy toàn bộ luồng. Khi ghép vào layout Editor, DEV lấy từng template trong `pages/`:

| Template | Màn hình |
| --- | --- |
| `chon-hang-muc.html` | Chọn hạng mục |
| `danh-sach-ho-so.html` | Danh sách hồ sơ |
| `cham-diem.html` | Đọc hồ sơ và chấm điểm hoặc xem phiếu theo vai trò |
| `hoan-tat.html` | Kết quả sau khi API xác nhận lưu phiếu |

`shared/page-templates.js` tải các template qua HTTP(S). `shared/page-bindings.js` điền các vị trí `{{tenViTri}}` từ dữ liệu đã xử lý và chọn nội dung theo vai trò. Giữ các class, ID và điểm gắn sự kiện khi thay layout. Các template dùng CSS chung trong `shared/` và luồng gọi API trong `shared/editor-api.js`. Mở trang qua máy chủ cùng origin với Editor để chạy đủ luồng.

- `GET ./session` là giao diện phiên Editor đề xuất, chưa có trong api_travel.md. DEV trả JSON trực tiếp, ví dụ `{"role":"bgk","judgeId":"1631","name":"BGK Travel 1","canViewJudgeBallots":false}` hoặc `{"role":"admin","name":"Admin BTC","canViewJudgeBallots":true}`. Cấp vai trò admin xem phiếu cho các tài khoản BTC đã được duyệt. Khi hết phiên trả 401 hoặc 403. Tool dừng trước khi gọi API nghiệp vụ nếu không xác nhận được phiên.
- `./api/travel_award.php` là đường dẫn cùng origin để DEV định tuyến tới `https://partner.zapp.vn/api/travel_award.php`. Nếu Editor đã chạy ngay trên origin đó, có thể cấu hình `editorApi.endpoint` thành `/api/travel_award.php` trong `shared/editor-api.js` của gói. Có thể đổi `sessionEndpoint` theo đường dẫn thực của Editor. Không gắn mật khẩu, API key hay ID BGK cố định vào JS.
- Các API phải kiểm tra phiên và quyền phía server. Với BGK, đối chiếu `bgk_id` từ request với ID thật của phiên trước khi đọc hoặc ghi. Chỉ admin có quyền được xem phiếu người khác. DEV cần áp dụng biện pháp chống CSRF theo cơ chế phiên Editor, giới hạn danh sách vào hồ sơ được phép chấm, lưu đủ bộ tiêu chí trong cùng giao dịch, chống bản ghi trùng và bảo vệ phiếu đã hoàn tất.
- Gửi `application/x-www-form-urlencoded` với `arrType[]`, `arrMark[<mã>]`, `arrComment[<mã>]`. Trạng thái `2` lưu nháp, `1` hoàn tất theo tài liệu API. Kết quả /100 được giao diện tính từ các tiêu chí do POST chỉ trả thành công/thất bại.
- Hạng mục hiển thị theo danh sách API giao với danh mục tool. Tài liệu mẫu thiếu `tien-phong-8` và payload Điểm đến minh họa 3 mã, trong khi tool có 5 mã DD-1 đến DD-5. DEV cần xác nhận danh sách thực, bộ tiêu chí đầy đủ và khả năng chấp nhận mọi mã hiện hành trước khi chạy thật. Tool lấy bộ tiêu chí hiện tại vì API chưa trả rubric.
- Hồ sơ lấy nội dung và link minh chứng từ API. Tài liệu chưa mô tả trường ảnh/tệp và chưa có endpoint riêng trả tên/trạng thái phiếu của Hội đồng cho BGK thường. Gói hiện hiển thị phiếu cá nhân và chỉ tải điểm theo người ở màn admin. Thông tin liên hệ cá nhân trong response không đưa vào giao diện.

## Kiểm thử

`node verify.cjs` và `node scripts/qa-editor-integration.cjs --handoff` (đặt `PLAYWRIGHT_MODULE` nếu cần). QA dùng API mô phỏng trên hostname editor.test. Chạy thử qua phiên Editor thật trên staging trước khi dùng chấm chính thức.
