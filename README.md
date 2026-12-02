# Travel Awards 2026 — Công cụ chấm điểm BGK

## Chọn bộ bàn giao

| Thư mục | Nội dung | Dùng khi |
| --- | --- | --- |
| [`handoff-editor-api/`](handoff-editor-api/) | **HTML/CSS/JavaScript có tích hợp API** | DEV đưa lên Editor. Cần cấu hình phiên đăng nhập và đường dẫn API theo [hướng dẫn tích hợp](docs/editor-api-integration.md). |
| [`handoff-html-css/`](handoff-html-css/) | **Chỉ HTML/CSS tĩnh** | Xem và đối chiếu giao diện. Tham khảo [hướng dẫn bộ giao diện tĩnh](docs/handoff.md). |

## Chạy bản demo chính

Mở `index.html` bằng Chrome hoặc Edge phiên bản mới. Giữ các thư mục `assets` và `shared` cùng cấp với file HTML.

Giao diện và mã chấm điểm được kế thừa từ `tool cham diem bgk.html`. Header được đối chiếu theo https://khao-sat-travel-awards.vercel.app/: chỉ có logo quay về bước 1 của công cụ, cao 65 px, khung rộng tối đa 1.100 px và viền dưới xanh nhạt. Logo và CSS lấy từ `Vibe code/travel-awards-2026`. Header dùng Shadow DOM để tránh ảnh hưởng CSS của công cụ; thanh tiến trình bốn bước được đặt bên dưới header. Công cụ không có footer trên tất cả các bước.

Bấm logo ở header quay về bước 1 của công cụ, giữ dữ liệu phiếu đã lưu. CSS tiện ích đã đóng gói tại `shared/utilities.css`, không tải Tailwind hoặc Google Fonts khi chạy. Font Inter dùng nếu có trên máy, nếu không dùng font hệ thống.

Đây là bản demo front-end, chưa kết nối máy chủ hay xác thực giám khảo. Theo yêu cầu 13.11.2026, phiếu chỉ giữ điểm nguyên 1–5 cho từng tiêu chí; không yêu cầu loại minh chứng, nguồn tham chiếu hoặc nhận xét chung. Riêng mức 5 — Xuất sắc bắt buộc nhập giải trình. Điểm trung bình các tiêu chí được quy đổi thang 100. Chi tiết quyết định ánh xạ và những điểm tài liệu chưa thống nhất nằm ở [docs/scoring-model.md](docs/scoring-model.md).

Bước 3 luôn hiển thị toàn bộ hồ sơ ở box bên trái, không có tab theo tiêu chí. Việc chọn tiêu chí, đọc câu hỏi và chấm điểm nằm trong box bên phải. Đổi tiêu chí không làm mất vị trí đang đọc hồ sơ. Mobile chuyển vùng Hồ sơ/Phiếu chấm. Thanh thao tác giữ lưu nháp và hoàn tất dễ tiếp cận. Thanh tiến trình website được ẩn riêng ở bước 3. Sau khi hoàn tất phiếu, thao tác chính là quay lại danh sách hồ sơ cùng hạng mục; không tự mở hồ sơ tiếp theo.

Box chấm điểm hiển thị tên và nội dung đánh giá của tiêu chí, cùng mô tả cụ thể cho từng mức 1–5 lấy từ trường levels trong bộ tiêu chí gốc. BGK bấm trực tiếp vào mức có mô tả phù hợp. Mã tiêu chí nằm ở thanh chọn, tiến độ nằm ở thanh thao tác. Tất cả mức 1–5 đều chọn được ngay; hoàn tất khi chấm đủ tiêu chí và giải trình các mức 5 — Xuất sắc. Minh chứng và ghi chú từng nhập ở phiên bản trước được giữ trong bản lưu nhưng không tham gia điều kiện hoàn tất.

Mã HTML gốc vẫn được giữ trong `index.html` để truy nguyên. `shared/scoring-model.js` áp dụng mô hình mới; `shared/editor-workspace.js` và `.css` cung cấp màn hình chấm và kết quả. Phiếu cũ được nhập thành nháp để kiểm tra lại; không ghi đè bản lưu cũ.

Kiểm tra logic: `node verify.cjs`. Kiểm tra trình duyệt: `node scripts/qa-workspace.cjs` với Playwright đã có sẵn (hoặc đặt `PLAYWRIGHT_MODULE` đến module Playwright, `CHROME_PATH` đến Chrome). Ảnh và báo cáo QA nằm trong `tmp/qa`, không đưa vào Git.

Kiểm tra trọn luồng 21 hồ sơ: `node scripts/qa-scoring-flow.cjs`; báo cáo ở `docs/scoring-flow-qa.json`. Công cụ lưu vị trí để tiếp tục sau tải lại; hạng mục hoàn tất khi đã hoàn tất mọi hồ sơ. Điểm còn thiếu giải trình mức 5 được ghi rõ là tạm tính.

Nếu thêm utility class mới, tạo lại CSS bằng `node scripts/build-styles.cjs "đường dẫn package tailwindcss 4"`. CSS đã tạo sẵn được đưa cùng mã nguồn; công cụ không cần Node.js khi sử dụng.

Tái tạo từ thư mục nguồn: `node build-integration.cjs "đường dẫn thư mục Travel Awards 2026"`.

Hồ sơ có thư viện ảnh hiển thị trực tiếp từ `assets/gallery/`; bấm ảnh để mở kích thước lớn. `shared/profile-media.js` gắn các ảnh VinWonders/khách sạn/resort cho dữ liệu demo, kèm tên địa điểm; không hiển thị mục nguồn ảnh trên giao diện. Đây là ảnh minh họa giao diện, không phải minh chứng đã xác minh của ứng viên. Danh sách nguồn được giữ tại `docs/gallery-sources.md`.

Mục “Tệp minh chứng” mở thư mục Google Drive trong tab mới bằng `profile.evidenceFolderUrl`. Hồ sơ thực dùng liên kết tương ứng từ file Excel; ô thiếu giữ trống, không gắn thư mục demo. Công cụ không tự đọc nội dung Drive hoặc thay đổi quyền chia sẻ.

## Dữ liệu hồ sơ thực ngày 16.11.2026

`shared/registration-data.js` nạp sau lớp demo để thay toàn bộ danh sách bằng 21 hồ sơ của file xuất ngày 16.11.2026, phân vào 9 hạng mục. Sáu hạng mục không có hồ sơ trong file để trống, không trộn ứng viên demo vào dữ liệu thật. ID `submission-<mã gốc>` tách biệt với điểm demo đã lưu. Nội dung theo tiêu chí và số liệu được giữ nguyên sau khi giải mã HTML; không tự tính lại hoặc xác nhận tính chính xác của số liệu tự khai.

Mỗi hồ sơ dùng link minh chứng riêng từ file: 17 liên kết (16 Google Drive, 1 website do người nộp cung cấp); 4 hồ sơ thiếu link không được gán link demo. Có 33 ảnh của 4 hồ sơ, được tải về `assets/registration/`; hồ sơ không có ảnh trực tiếp trong file không dùng ảnh minh họa thay thế. Trạng thái đăng ký “Chờ duyệt” được giữ nguyên, tách biệt với trạng thái phiếu chấm.

Tái nhập: `python scripts/import-registration.py "đường dẫn file xuất.xls"` bằng Python 3 có sẵn. File .xls của nguồn là bảng HTML UTF-8, không cần Excel để đọc. Nhãn trường chuyên môn lấy từ `data/registration-field-labels.json` đã đối chiếu biểu mẫu đăng ký theo từng hạng mục, vì tiêu đề cột dùng chung trong file xuất không phản ánh đúng nhãn của mọi hạng mục. Báo cáo đối soát nằm ở `docs/registration-import.json`; danh sách tải ảnh phát sinh nằm trong `tmp/registration-downloads.json`.

Cập nhật nội dung đánh giá: chọn mức 1–4 hiện ô “Nội dung đánh giá (khuyến khích)”, không bắt buộc; mức 5 hiện ô giải trình Xuất sắc bắt buộc. Nội dung được lưu theo từng tiêu chí và hiện trong phần xem lại phiếu; chuyển mức điểm không xóa nội dung đã nhập.
