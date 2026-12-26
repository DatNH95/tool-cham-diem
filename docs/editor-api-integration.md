# Tích hợp tool chấm BGK vào Editor

Bộ bàn giao nằm ở `handoff-editor-api/`. Tạo lại bằng `node scripts/build-editor-integration.cjs --handoff`. DEV phục vụ nguyên thư mục qua HTTP(S), giữ cấu trúc `pages/`, `shared/` và `assets/`. Gói dùng phiên đăng nhập và API của Editor để tải hồ sơ và lưu phiếu.

Mỗi lần build tạo cùng một mã phiên bản cho `index.html` và cả bốn trang trong `pages/`. URL của CSS, JavaScript và template dùng mã này để tránh tải bản cũ từ cache. Khi cập nhật, DEV triển khai cả `pages/` và `shared/` cùng lúc. Nếu thấy lỗi khác phiên bản, kiểm tra lại các file của gói trên Partner trước khi chấm.

## Kết nối trên hệ thống

Gói bàn giao đã cấu hình API phiên cùng origin tại `/api/travel_award.php?module=me`. Khi triển khai trên Partner, tool gọi API bằng phiên đăng nhập hiện tại. Phản hồi cần chứa thông tin phiên ở cấp ngoài cùng của JSON.

`index.html` là khung chạy toàn bộ luồng. Các trang trong `pages/` cũng có thể mở trực tiếp trên Partner:

| Trang | Màn hình |
| --- | --- |
| `chon-hang-muc.html` | Chọn hạng mục |
| `danh-sach-ho-so.html` | Danh sách hồ sơ |
| `cham-diem.html` | Đọc hồ sơ và chấm điểm hoặc xem phiếu theo vai trò |
| `hoan-tat.html` | Kết quả sau khi API xác nhận lưu phiếu |

Trang danh sách cần `?hangmuc_id=tru-cot-1`. Trang chấm và trang kết quả cần thêm `&hoso_id=1357`. Mỗi trang tự gọi `module=me` và dùng chung runtime trong `shared/`. Trang kết quả chỉ hiển thị sau khi đọc lại phiếu hoàn tất của BGK từ API.

`shared/page-templates.js` lấy markup từ thẻ template của mỗi trang qua HTTP(S). `shared/page-bindings.js` điền các vị trí `{{tenViTri}}` từ dữ liệu đã xử lý và chọn nội dung theo vai trò. Giữ các class, ID và điểm gắn sự kiện khi thay layout. Các template dùng CSS chung trong `shared/` và luồng gọi API trong `shared/editor-api.js`. Mở trang qua máy chủ cùng origin với Editor để chạy đủ luồng.

- Phiên Editor cung cấp danh tính và vai trò đã được server xác thực. Dữ liệu có dạng `{"role":"bgk","judgeId":"123","name":"Tên BGK","canViewJudgeBallots":false}` hoặc `{"role":"admin","name":"Admin BTC","canViewJudgeBallots":true}`. Các giá trị này chỉ minh họa định dạng. DEV lấy ID và quyền từ phiên thật; chỉ cấp quyền xem phiếu cho tài khoản BTC được duyệt.
- Khi Editor đã render trang theo phiên đăng nhập, server nhúng JSON của phiên trong `<script type="application/json" id="travel-awards-editor-session">…</script>`. Dùng JSON serializer của server và mã hóa ký tự `<` thành `\u003c` trong JSON trước khi nhúng vào HTML. Khi triển khai trang tĩnh, cấu hình `<meta name="travel-awards-editor-session-endpoint" content="/duong-dan-phien-thuc">` trỏ tới endpoint JSON thật cùng origin; khi hết phiên, endpoint trả 401 hoặc 403. Nếu có cả hai, tool dùng JSON do server nhúng trước. API danh sách và chi tiết hồ sơ dùng phiên hiện có của Editor. Nếu chưa có cấu hình bổ sung, trang vẫn gọi các API đọc hồ sơ. Muốn đọc phiếu cá nhân và gửi điểm, DEV truyền judgeId thật để tool điền bgk_id; role không bắt buộc với luồng BGK.
- Tool dùng `/api/travel_award.php` tính từ gốc origin, đúng với tài liệu API trên `partner.zapp.vn`. Nếu Editor có đường dẫn proxy riêng, DEV chỉnh `editorApi.endpoint` theo cấu hình thực. Không gắn mật khẩu, API key hay ID BGK cố định vào JS.
- Các API phải kiểm tra phiên và quyền phía server. Với BGK, đối chiếu `bgk_id` từ request với ID thật của phiên trước khi đọc hoặc ghi. Chỉ admin có quyền được xem phiếu người khác. DEV cần áp dụng biện pháp chống CSRF theo cơ chế phiên Editor, giới hạn danh sách vào hồ sơ được phép chấm, lưu đủ bộ tiêu chí trong cùng giao dịch, chống bản ghi trùng và bảo vệ phiếu đã hoàn tất.
- Gửi `application/x-www-form-urlencoded` với `arrType[]`, `arrMark[<mã>]`, `arrComment[<mã>]`. Trạng thái `2` lưu nháp, `1` hoàn tất theo tài liệu API. Sau khi POST hoàn tất thành công, tool đọc lại bằng `getMark` theo đúng hồ sơ và BGK. Chỉ chuyển sang kết quả khi phiếu trả về đã hoàn tất hợp lệ và khớp điểm đã gửi. Nếu phản hồi đọc lại chưa xác nhận được, tool giữ dữ liệu đang nhập và báo lỗi để DEV đối chiếu. Kết quả /100 được tính từ điểm đã đọc lại.
- Khi `getMark` không còn bản ghi hoặc trả điểm đã xóa (`0`, chuỗi số bằng 0 như `"0.00"`, `null` hoặc chuỗi rỗng), tool xem tiêu chí đó là chưa chấm, bỏ nội dung đánh giá cũ và không dùng trạng thái cũ của tiêu chí đã reset. Nếu toàn bộ tiêu chí đã reset, phiếu hiển thị “Chưa chấm” và BGK có thể chấm lại từ đầu sau khi tải lại trang. Nếu chỉ reset một phần, phiếu trở về nháp và giữ điểm hợp lệ còn lại. Điểm dương có trạng thái ngoài `1`/`2`, bản ghi thiếu trường `score` hoặc có điểm cũ cùng dữ liệu reset cho một tiêu chí cần DEV đối soát. Partner phải cho phép ghi phiếu mới cho đúng BGK và hồ sơ đã reset ở API `chamDiemHoSo`.
- Hạng mục hiển thị theo danh sách API giao với danh mục tool. Tài liệu mẫu thiếu `tien-phong-8` và payload Điểm đến minh họa 3 mã, trong khi tool có 5 mã DD-1 đến DD-5. DEV cần xác nhận danh sách thực, bộ tiêu chí đầy đủ và khả năng chấp nhận mọi mã hiện hành trước khi chạy thật. Tool lấy bộ tiêu chí hiện tại vì API chưa trả rubric.
- Hồ sơ lấy nội dung và link minh chứng từ API. Danh sách Hội đồng lấy tên BGK đang hoạt động từ `getListBGK`; tên người chấm phiếu dựa trên `judgeId` của tài khoản Editor hiện tại. Nếu Editor chỉ truyền ID, tên có thể lấy từ danh sách API. Nếu thiếu ID, giao diện vẫn hiện danh sách Hội đồng và báo chưa có mã người chấm để lưu phiếu. Nếu API danh sách BGK trả lỗi, mục Hội đồng báo lỗi riêng để BGK đã có ID vẫn mở và chấm hồ sơ.
- Tài liệu chưa mô tả trường ảnh/tệp hoặc endpoint riêng lấy tiến độ toàn Hội đồng cho BGK thường. Phiếu cá nhân được đọc theo `bgk_id`. Admin có mã BGK chính mình được chấm và lưu phiếu riêng; Partner trả thêm judgeId (hoặc userid là mã BGK) cho tài khoản đó và cấp quyền ghi phía API. Bộ chọn Chuyển BGK cho phép xem phiếu của người khác ở chế độ chỉ đọc, hoặc quay lại Phiếu của tôi. Admin chỉ có quyền xem, chưa có mã BGK, hiển thị màn xem phiếu. Thông tin liên hệ cá nhân từ API không đưa vào giao diện.
- Danh sách Hội đồng và mã người chấm là hai dữ liệu riêng. Editor truyền `judgeId` hoặc `userid` của BGK đang đăng nhập trong JSON phiên. Nếu `getListBGK` lỗi hoặc trả 403, tool vẫn dùng mã đó để đọc phiếu, lưu nháp và hoàn tất. Nếu chưa có mã người chấm, tool báo thiếu cấu hình và không gửi POST.

- Menu **Tài khoản** trong header hiển thị tên từ phiên Editor, BGK dùng tên từ getListBGK, đối chiếu theo mã trong phiên. Nếu danh sách lỗi hoặc thiếu tên, dùng tên phiên. Với phiên có role admin, truyền email tài khoản để header hiện phần trước @ kèm nhãn Admin. Vai trò hiển thị lấy từ phiên và quyền Chuyển BGK vẫn do Editor cấp riêng. Để hiện mục **Đăng xuất**, truyền `logoutUrl` trong JSON phiên hoặc khai báo `<meta name="travel-awards-editor-logout-url" content="/duong-dan-dang-xuat">`. Đường dẫn cùng origin phải là điểm vào luồng đăng xuất do Editor quản lý và có thể mở bằng điều hướng trình duyệt. Editor kết thúc phiên và điều hướng sau đăng xuất. Khi thiếu cấu hình, menu chỉ hiện tên tài khoản.

## Kiểm thử

Đăng nhập BGK trên staging và đối chiếu getListHangMuc, getListHoSo, getDetailHoSo và getMark trong Network với dữ liệu Editor. Dùng hồ sơ thử để kiểm tra chamDiemHoSo khi lưu nháp và hoàn tất. Nếu Editor chưa cung cấp mã BGK, trang vẫn tải hồ sơ và báo rõ khi lưu phiếu. Phản hồi 401/403 do Editor hoặc API quyết định.

Nếu Network trả HTTP 200 nhưng phần Response hiển thị văn bản như `#IP:…` hoặc HTML, request vẫn chưa nhận JSON. Kiểm tra URL request, endpoint phiên đang cấu hình và chính sách truy cập của lớp trung gian. `/travel-awards/session` là đường dẫn giả định của bản cũ; gói mới chỉ gọi endpoint phiên đã cấu hình. Thông báo lỗi ghi tên và đường dẫn endpoint để đối chiếu, không hiển thị nội dung response.

`node verify.cjs` và `node scripts/qa-editor-integration.cjs --handoff` (đặt `PLAYWRIGHT_MODULE` nếu cần). QA dùng API mô phỏng trên hostname editor.test. Chạy thử qua phiên Editor thật trên staging trước khi dùng chấm chính thức.
