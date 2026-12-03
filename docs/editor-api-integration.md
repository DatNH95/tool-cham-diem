# Tích hợp tool chấm BGK vào Editor

Bộ bàn giao nằm ở `handoff-editor-api/`. Tạo lại bằng `node scripts/build-editor-integration.cjs --handoff`. DEV phục vụ nguyên thư mục qua HTTP(S), giữ cấu trúc `pages/`, `shared/` và `assets/`. Khi chưa cấp cấu hình phiên, gói mở đủ luồng với 15 hạng mục và hồ sơ mẫu. Phiếu mẫu chỉ tồn tại trong phiên trang và thao tác chấm mẫu chạy trong trình duyệt. Dữ liệu thật cần phiên và API của Editor.

## Kết nối trên hệ thống

`index.html` là khung chạy toàn bộ luồng. Khi ghép vào layout Editor, DEV lấy từng template trong `pages/`:

| Template | Màn hình |
| --- | --- |
| `chon-hang-muc.html` | Chọn hạng mục |
| `danh-sach-ho-so.html` | Danh sách hồ sơ |
| `cham-diem.html` | Đọc hồ sơ và chấm điểm hoặc xem phiếu theo vai trò |
| `hoan-tat.html` | Kết quả sau khi API xác nhận lưu phiếu |

`shared/page-templates.js` tải các template qua HTTP(S). `shared/page-bindings.js` điền các vị trí `{{tenViTri}}` từ dữ liệu đã xử lý và chọn nội dung theo vai trò. Giữ các class, ID và điểm gắn sự kiện khi thay layout. Các template dùng CSS chung trong `shared/` và luồng gọi API trong `shared/editor-api.js`. Mở trang qua máy chủ cùng origin với Editor để chạy đủ luồng.

- Phiên Editor cung cấp danh tính và vai trò đã được server xác thực. Dữ liệu có dạng `{"role":"bgk","judgeId":"123","name":"Tên BGK","canViewJudgeBallots":false}` hoặc `{"role":"admin","name":"Admin BTC","canViewJudgeBallots":true}`. Các giá trị này chỉ minh họa định dạng. DEV lấy ID và quyền từ phiên thật; chỉ cấp quyền xem phiếu cho tài khoản BTC được duyệt.
- Khi Editor đã render trang theo phiên đăng nhập, server nhúng JSON của phiên trong `<script type="application/json" id="travel-awards-editor-session">…</script>`. Dùng JSON serializer của server và mã hóa ký tự `<` thành `\u003c` trong JSON trước khi nhúng vào HTML. Khi triển khai trang tĩnh, cấu hình `<meta name="travel-awards-editor-session-endpoint" content="/duong-dan-phien-thuc">` trỏ tới endpoint JSON thật cùng origin; khi hết phiên, endpoint trả 401 hoặc 403. Nếu có cả hai, tool dùng JSON do server nhúng trước. Phiên không hợp lệ thì dừng trước khi gọi API nghiệp vụ.
- Tool dùng `/api/travel_award.php` tính từ gốc origin, đúng với tài liệu API trên `partner.zapp.vn`. Nếu Editor có đường dẫn proxy riêng, DEV chỉnh `editorApi.endpoint` theo cấu hình thực. Không gắn mật khẩu, API key hay ID BGK cố định vào JS.
- Các API phải kiểm tra phiên và quyền phía server. Với BGK, đối chiếu `bgk_id` từ request với ID thật của phiên trước khi đọc hoặc ghi. Chỉ admin có quyền được xem phiếu người khác. DEV cần áp dụng biện pháp chống CSRF theo cơ chế phiên Editor, giới hạn danh sách vào hồ sơ được phép chấm, lưu đủ bộ tiêu chí trong cùng giao dịch, chống bản ghi trùng và bảo vệ phiếu đã hoàn tất.
- Gửi `application/x-www-form-urlencoded` với `arrType[]`, `arrMark[<mã>]`, `arrComment[<mã>]`. Trạng thái `2` lưu nháp, `1` hoàn tất theo tài liệu API. Kết quả /100 được giao diện tính từ các tiêu chí do POST chỉ trả thành công/thất bại.
- Hạng mục hiển thị theo danh sách API giao với danh mục tool. Tài liệu mẫu thiếu `tien-phong-8` và payload Điểm đến minh họa 3 mã, trong khi tool có 5 mã DD-1 đến DD-5. DEV cần xác nhận danh sách thực, bộ tiêu chí đầy đủ và khả năng chấp nhận mọi mã hiện hành trước khi chạy thật. Tool lấy bộ tiêu chí hiện tại vì API chưa trả rubric.
- Hồ sơ lấy nội dung và link minh chứng từ API. Tài liệu chưa mô tả trường ảnh/tệp và chưa có endpoint riêng trả tên/trạng thái phiếu của Hội đồng cho BGK thường. Gói hiện hiển thị phiếu cá nhân và chỉ tải điểm theo người ở màn admin. Thông tin liên hệ cá nhân trong response không đưa vào giao diện.

## Kiểm thử

Khi chưa cấu hình phiên, kiểm tra banner “Đang xem dữ liệu mẫu”, mở một hồ sơ và thử lưu nháp, hoàn tất. Nếu endpoint phiên đã cấu hình trả lỗi, tool dừng và báo lỗi endpoint. Khi triển khai chấm chính thức, gỡ thẻ tải `shared/editor-demo.js` khỏi `index.html` để luôn yêu cầu cấu hình phiên.

Nếu Network trả HTTP 200 nhưng phần Response hiển thị văn bản như `#IP:…` hoặc HTML, request vẫn chưa nhận JSON. Kiểm tra URL request, endpoint phiên đang cấu hình và chính sách truy cập của lớp trung gian. `/travel-awards/session` là đường dẫn giả định của bản cũ; gói mới chỉ gọi endpoint phiên đã cấu hình. Thông báo lỗi ghi tên và đường dẫn endpoint để đối chiếu, không hiển thị nội dung response.

`node verify.cjs` và `node scripts/qa-editor-integration.cjs --handoff` (đặt `PLAYWRIGHT_MODULE` nếu cần). QA dùng API mô phỏng trên hostname editor.test. Chạy thử qua phiên Editor thật trên staging trước khi dùng chấm chính thức.
