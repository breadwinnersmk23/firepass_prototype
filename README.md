# FIREPASS V3 — Community prototype

Bản phát triển theo brief V3 (12/2026), dựa trực tiếp trên source legacy V4.6 ở commit `858d8b9`. Tên repository vẫn là `firepass_prototype_V2`; các luồng đăng ký, ký tài liệu và học cũ được giữ lại. Đây là prototype học thuật dùng dữ liệu giả, không phải hệ thống PCCC được chứng nhận.

## Chạy và triển khai

Không có bước build hoặc dependency để chạy website.

- Giữ `index.html`, `community.js`, `community.css` trong cùng thư mục rồi mở `index.html` bằng Edge/Chrome. Các tính năng nội bộ có thể dùng offline. Không chỉ gửi riêng HTML vì các tính năng mới nằm trong hai tệp đi kèm.
- Để chia sẻ trên web, dùng GitHub Pages của repository: **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save**. Cần quyền quản trị repository để đổi cấu hình Pages.
- Sau khi push, chờ workflow Pages hoàn tất rồi mở `https://breadwinnersmk23.github.io/firepass_prototype_V2/`. Nếu bản cũ còn trong cache, tải lại trang không dùng cache.
- GitHub Pages phục vụ website tĩnh, không cung cấp backend. Mỗi trình duyệt có dữ liệu riêng; mở trên máy khác không thấy thông báo/phản ánh vừa tạo.
- Chuyển giữa `file://`, localhost và GitHub Pages tạo các vùng lưu trữ khác nhau. Không dùng kết quả ở một địa chỉ làm bằng chứng đã đồng bộ sang địa chỉ khác.

## Các tệp

- `index.html`: giao diện, tài nguyên nhúng và logic onboarding/hợp đồng/quiz legacy; nạp thêm CSS/JS mới; nhãn phát hành V3.
- `community.js`: trợ lý demo, thông báo, phản ánh, navbar theo vai trò và dữ liệu mẫu.
- `community.css`: giao diện các tính năng mới, chuông thông báo, chat nổi và responsive.
- `tests/community.test.cjs`: acceptance/regression test bằng Playwright + Microsoft Edge.
- `README_V4.txt`: tài liệu lịch sử của phiên bản cũ, không dùng để suy ra flow hiện hành.

## Hướng dẫn kiểm thử

### Thông báo hai chiều

1. Trang chủ → Ban quản lý tòa nhà. Có thể mở **Bảng điều khiển** trên menu để vào dashboard demo mà không ghi lại hợp đồng.
2. Chọn **Quản lý thông báo** → **Tạo thông báo**; nhập tiêu đề, nội dung, lịch/địa điểm nếu có và đối tượng nhận (toàn bộ/theo tầng/theo phòng).
3. **Lưu bản nháp** chưa hiển thị cho cư dân. **Đăng thông báo** chỉ đăng trong dữ liệu demo. Tệp đính kèm chỉ lưu tên.
4. Nhấn logo FIREPASS để về trang chủ → **Cư dân tòa nhà** → **Bảng tin tòa nhà** trên navbar; mở chi tiết. Lượt mở chỉ tính một lần cho mỗi phòng demo.
5. Chuyển lại ban quản lý và mở chi tiết để xem số lượt mở, lựa chọn dự kiến tham gia. Đây không phải điểm danh hoặc bằng chứng đã hiểu nội dung.
6. Owner có thể chỉnh sửa, chuyển về nháp hoặc gỡ. Thông báo đã gỡ vẫn được giữ trong danh sách Owner, không còn hiển thị cho Resident.
7. Để thử phòng khác, dùng màn hình bắt đầu cư dân hiện có và chọn phòng (ví dụ 403 hoặc 608). Đây là chọn danh tính demo, không phải đăng nhập thực.

### Phản ánh an toàn

1. Cổng cư dân → **Báo cáo an toàn** → **Gửi phản ánh**.
2. Điền loại vấn đề, vị trí, mô tả; có thể đính kèm ảnh PNG/JPG/WebP tối đa 500 KB. Ảnh được lưu trong localStorage, không upload server.
3. Nhận mã `FP-RPT-004` trở đi, trạng thái **Mới tiếp nhận**, với thông báo **Đã ghi nhận — Chờ ban quản lý xem xét**.
4. Về trang chủ, chọn ban quản lý → **Tiếp nhận phản ánh** → mở chi tiết → cập nhật trạng thái và phản hồi.
5. Chuyển lại cư dân, mở **Tiến độ phản ánh của tôi** để xem thay đổi.
6. Không có danh sách phản ánh công khai. Cư dân chỉ thấy phản ánh thuộc phòng demo đang chọn; BQL vẫn thấy người gửi. Checkbox ẩn tên không tạo cơ chế ẩn danh hay phân quyền bảo mật thực.

### Trợ lý và kênh chính thức

- Nút nổi **Trợ lý FIREPASS · Demo** tra cứu dữ liệu tòa nhà và 12 chủ đề PCCC có nguồn chính thức (thoát nạn, thang máy, khói/cửa nóng, bình chữa cháy, điện, sạc xe điện, gas, gọi 114). Không có mô hình AI hoặc API key; không thể trả lời mọi câu hỏi tự do. Mỗi câu trả lời kiến thức có link nguồn, bộ nội dung được đối chiếu ngày 06/12/2026. Câu chưa có nội dung phù hợp được báo rõ, không tự sinh câu trả lời.
- Có câu hỏi gợi ý, câu hỏi tự nhập, CTA bản đồ/thông báo/hướng dẫn/hồ sơ. Câu hỏi tìm hiểu được tách khỏi tình huống đang có cháy/khói hoặc người mắc kẹt; tình huống khẩn cấp được ưu tiên thông tin 114.
- Sơ đồ và vị trí dùng dataset minh họa Sunrise Apartment của source cũ. Trợ lý không coi đó là vị trí đã xác minh thực địa; phòng/tòa nhà không có dữ liệu sẽ nhận câu trả lời thiếu thông tin.
- Câu hỏi về khói, cháy đang xảy ra, người mắc kẹt hoặc khẩn cấp nhận ngay thông tin **114**, không tiếp tục suy đoán quy trình chữa cháy.
- **Phản ánh đến cơ quan chức năng** dẫn sang hướng dẫn và ứng dụng **Báo cháy 114** độc lập với Owner. FIREPASS không có form báo thành công gửi tới Cảnh sát PCCC và không tự chuyển nội dung cho Owner.
- Nút **Gọi 114** luôn hiện ngay trên nút chat, độc lập với cuộc hội thoại. **Gọi 114** là liên kết `tel:114`; thiết bị có thể mở ứng dụng quay số. Trên desktop có hướng dẫn dùng điện thoại. FIREPASS không tự đặt cuộc gọi và không có trạng thái kết nối.

Nguồn cho kênh chính thức:

- [Cục Cảnh sát PCCC và CNCH — hướng dẫn Báo cháy 114](https://cspccc.canhsatpccc.gov.vn/vi/news/tin-tuc-pccc-va-cnch/chuyen-doi-so-trong-cong-tac-pccc-va-cnch-thong-qua-ung-dung-bao-chay-114-5342)
- [Google Play](https://play.google.com/store/apps/details?id=vn.gov.canhsatpccc.android&hl=vi)
- [App Store](https://apps.apple.com/vn/app/b%C3%A1o-ch%C3%A1y-114/id1550902361)

## Dữ liệu và giới hạn

- `firepass_round2_v4`: state onboarding, chữ ký và bản lưu legacy. Khóa V3 cũ vẫn theo logic migration có sẵn.
- `firepass_community_v3`: thông báo, lượt mở, dự kiến tham gia, phản ánh và ảnh; khởi tạo ba thông báo/ba phản ánh mẫu một lần. Không ghi đè state legacy khi khởi tạo.
- Chỉ có một tòa nhà demo, các phòng demo theo source hiện có. Lượt xem được ghi theo phòng, không phải danh tính cư dân được xác thực; mẫu số 24 là số phòng/cư dân demo minh họa.
- Dữ liệu mẫu có ngày tháng cố định 12/2026 và luôn được gắn nhãn demo. Không tự tạo lịch mới khi lịch mẫu đã qua.
- Cùng trình duyệt/cùng địa chỉ có thể thử Owner đăng rồi Resident xem. Sự kiện storage hỗ trợ cập nhật các tab cùng origin; không giải quyết ghi đồng thời hoặc xung đột nhiều người dùng.
- Bộ nhớ bị chặn hoặc đầy sẽ báo lỗi; không hiển thị đã ghi nhận/lưu thành công khi thao tác lưu thất bại. Không nhập giấy tờ, ảnh hoặc dữ liệu cá nhân thật.
- Nút reset demo cũ chỉ đặt lại onboarding theo hành vi hiện có; không xóa dữ liệu cộng đồng mới. Muốn xóa toàn bộ bản demo cần chủ động xóa site data của trình duyệt (sẽ mất cả hồ sơ/chữ ký cục bộ).
- Thanh toán, QR, nhắc nhở, video, rà soát hồ sơ và chữ ký vẫn là mô phỏng theo source cũ. Không phải hệ thống chứng nhận điều kiện PCCC hoặc chữ ký điện tử có xác thực pháp lý.

Để triển khai thật cần backend: đăng nhập/phân quyền theo tòa nhà và người dùng, cơ sở dữ liệu, lưu tệp, thông báo thực, đồng bộ nhiều thiết bị, kiểm tra nội dung PCCC, bảo vệ dữ liệu, audit log. Nếu thêm AI, API key phải ở server; chỉ dùng nguồn được xác minh. Kết nối cơ quan chức năng cần tích hợp được phê duyệt riêng.

## Chạy test

Các test dùng profile Edge headless mới và local server cổng ngẫu nhiên; không đụng dữ liệu trình duyệt của người dùng, không gọi 114 hoặc gửi tin ra ngoài.

Cần Node.js, Playwright và Microsoft Edge trong môi trường phát triển. Website không phụ thuộc các công cụ này. Khi Playwright đã có trong đường dẫn module:

```powershell
node tests/community.test.cjs
```

Nếu dùng bộ runtime có sẵn của Codex, đặt `NODE_PATH` tới thư mục `dependencies/node/node_modules` của runtime rồi chạy lệnh trên. Test lưu ảnh desktop/mobile vào `%TEMP%/firepass-v3-qa`.

Test bao phủ: trợ lý/thiếu dữ liệu/khẩn cấp, đăng và gỡ thông báo, bản nháp, targeting tầng/phòng, lượt mở/RSVP, ảnh phản ánh, cập nhật hai chiều, lưu qua reload, kênh chính thức/tel intent, luồng ký/quiz cũ, responsive và lỗi storage. Kiểm tra `tel:` không thay thế kiểm tra ứng dụng quay số trên điện thoại thật.