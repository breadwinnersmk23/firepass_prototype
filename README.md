# FIREPASS V3 — Community prototype

Bản phát triển theo brief V3 (12/2026), dựa trực tiếp trên source legacy V4.6 ở commit `858d8b9`. Tên repository vẫn là `firepass_prototype_V2`; các luồng đăng ký, ký tài liệu và học cũ được giữ lại. Đây là prototype học thuật dùng dữ liệu giả, không phải hệ thống PCCC được chứng nhận.

## Chạy và triển khai

Không có bước build hoặc dependency để chạy website.

- Giữ `index.html`, `community.js`, `community.css` và các tệp `safety-challenge.js`, `safety-challenge-data.js`, `safety-challenge-map.js`, `safety-challenge.css` cùng `presentation.js`, `kids-game.js`, `kids-game-data.js`, `kids-game.css` và thư mục `assets/kids-game/`, rồi mở `index.html` bằng Edge/Chrome. Các tính năng nội bộ có thể dùng offline. Không chỉ gửi riêng HTML vì các tính năng mới nằm trong các tệp đi kèm.
- Để chia sẻ trên web, dùng GitHub Pages của repository: **Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save**. Cần quyền quản trị repository để đổi cấu hình Pages.
- Sau khi push, chờ workflow Pages hoàn tất rồi mở `https://breadwinnersmk23.github.io/firepass_prototype_V2/`. Nếu bản cũ còn trong cache, tải lại trang không dùng cache.
- GitHub Pages phục vụ website tĩnh, không cung cấp backend. Mỗi trình duyệt có dữ liệu riêng; mở trên máy khác không thấy thông báo/phản ánh vừa tạo.
- Chuyển giữa `file://`, localhost và GitHub Pages tạo các vùng lưu trữ khác nhau. Không dùng kết quả ở một địa chỉ làm bằng chứng đã đồng bộ sang địa chỉ khác.

## Các tệp

- `index.html`: giao diện, tài nguyên nhúng và logic onboarding/hợp đồng/quiz legacy; nạp thêm CSS/JS mới; nhãn phát hành V3.
- `community.js`: trợ lý demo, thông báo, phản ánh, navbar theo vai trò và dữ liệu mẫu.
- `community.css`: giao diện các tính năng mới, chuông thông báo, chat nổi và responsive.
- `safety-challenge-data.js`: dữ liệu thử thách, vùng tương tác trên sơ đồ mẫu và nguồn tình huống; tách khỏi giao diện.
- `safety-challenge.js`: mini-game, kiểm tra điều kiện vào bước ký, lưu kết quả và chế độ chơi lại.
- `safety-challenge.css`: giao diện mini-game theo theme hiện có, hỗ trợ bàn phím và màn hình nhỏ.
- `safety-challenge-map.js`: dựng hình 3D low-poly từ hình học x/y/z, chiếu lên SVG; có kéo xoay góc nhìn và điểm tương tác trực tiếp, không cần engine/CDN.
- `tests/community.test.cjs`: acceptance/regression test bằng Playwright + Microsoft Edge.
- `tests/safety-challenge.test.cjs`: kiểm thử toàn bộ mini-game và tích hợp hồ sơ cư dân.
- `kids-game-data.js`: dữ liệu ba câu hỏi và đường dẫn/alt ảnh, tách khỏi giao diện.
- `kids-game.js`, `kids-game.css`: trang trò chơi nhận biết cho bé, dùng HTML/CSS/JS đơn giản.
- `assets/kids-game/`: ba PNG minh họa demo và README ghi nguồn tạo/prompt/cách thay ảnh.
- `tests/kids-game.test.cjs`: acceptance test cho game nhận biết hình ảnh.
- `README_V4.txt`: tài liệu lịch sử của phiên bản cũ, không dùng để suy ra flow hiện hành.

## Hướng dẫn kiểm thử

### Trò chơi cho bé

Navbar cư dân → **Trò chơi** → **Bé tìm đúng biển báo an toàn**. Navbar ban quản lý và public giữ nguyên. Ba câu nhận biết: biển EXIT, bình chữa cháy, chuông báo cháy tròn màu đỏ. Mỗi câu có ba thẻ PNG lớn, chọn trực tiếp bằng chuột/cảm ứng hoặc Tab và Enter/Space.

Sai → **Chưa đúng, thử lại nhé 😊**; được thử lại ngay, chưa mở bước tiếp theo. Đúng → **Chính xác! Giỏi quá 🎉** → **Câu tiếp theo** (câu cuối là **Xem kết quả**). Kết thúc có điểm X/3, sao và nút chơi lại. Điểm/sao tính theo lần chọn đầu tiên, ghi rõ trên màn hình kết quả; thử lại vẫn phải tìm ra hình đúng trước khi tiếp tục.

Đã bỏ nút **Xem lại kiến thức an toàn** trên kết quả trò chơi theo yêu cầu tinh gọn giao diện. Nội dung an toàn vẫn truy cập từ navbar cư dân. Game tùy chọn không tăng microComplete, không tính Safety Challenge và không thay đổi chữ ký/hồ sơ. Lượt chơi giữ trong bộ nhớ khi chuyển trang; tải lại bắt đầu từ câu 1.

**Ảnh placeholder:** cả ba ảnh trong assets/kids-game/ — exit-sign.png, extinguisher.png, fire-alarm-bell.png — là ảnh minh họa AI tạo bằng công cụ imagegen tích hợp, chưa phải ảnh của tòa nhà. Không có icon line làm đáp án. Hướng dẫn thay ảnh và bộ prompt lưu tại [assets/kids-game/README.md](assets/kids-game/README.md). Khi ảnh không tải được, trang thông báo lỗi và khóa lựa chọn thay vì cho đoán bằng chữ.

Game chỉ giúp nhận biết hình ảnh; không dạy thao tác thiết bị, không thay thế đào tạo an toàn PCCC. Không có dependency hoặc game engine mới.

### Safety Challenge — Thử thách an toàn

1. Hoàn thành ba learning modules và micro-quiz như trước → **Bắt đầu Safety Challenge** → ba thử thách → kết quả 3/3 → xác nhận và ký. Luồng mới yêu cầu đủ bài học và thử thách trước bước xác nhận.
2. Nhấn vị trí cầu thang trên mô hình tầng 3D nhìn chéo, sau đó tìm lần lượt bình chữa cháy và chuông báo cháy. Kéo nền để xoay góc nhìn; Tab và Enter/Space chọn trực tiếp các điểm trên mô hình. Không còn hàng nút A–D hoặc nút xem lại bản đồ trùng lặp. Mô hình tự thu theo màn hình, điểm nhấn tối thiểu 44 px. Biểu tượng cầu thang/hành lang đặt lệch khỏi vật thể, có đường nối tới vị trí chọn để không che mô hình.
3. Chọn hành động trong tình huống giả định. Nội dung được đối chiếu với [hướng dẫn thoát nạn của Bộ Công an](https://bocongan.gov.vn/chinh-sach-phap-luat/chi-tiet-cau-hoi/c6bbdb1f-6a1c-49d5-9e5d-36b901a16885) ngày 06/12/2026; có link nguồn ngay trong thử thách.
4. Trả lời sai → giải thích → **Thử lại**; trả lời đúng → tiếp tục. Có tiến độ 1/3–3/3, số lần chọn và nút xem lại sơ đồ/nội dung liên quan. Khoảng 30–60 giây là thời lượng thiết kế, không có bộ đếm ép thời gian. Phần thông tin dài phía trên được chuyển vào mục thu gọn **Về mô phỏng này**; nhãn demo ngắn nằm ngay trên mô hình.
5. Tải lại giữa chừng giữ tiến độ trên cùng trình duyệt. Kết quả onboarding và lượt chơi lại lưu riêng trong state `firepass_round2_v4`: `safetyChallenge`, `safetyChallengePractice`; `challengeEnrollmentActive` xác định lượt onboarding mới. Khi ký, bản tóm tắt kết quả được chụp vào `residentAcknowledgementSnapshot.safetyChallenge`.
6. Chơi lại không ghi đè kết quả đã ký. Hồ sơ cư dân cũ vẫn mở được, không bắt học hoặc ký lại; có thể tự chọn thử thách từ hồ sơ.

Sơ đồ Sunrise Apartment và vị trí thiết bị kế thừa từ source **chỉ là dữ liệu demo chưa xác minh thực địa**. Mini-game bỏ đường tuyến vẽ sẵn, không tạo tuyến thoát hiểm thay thế. Hoàn thành game không chứng minh năng lực xử lý hỏa hoạn thực tế.

Cấu hình trong `safety-challenge-data.js` gồm tòa nhà, tầng/phòng, `revision`, vùng nhấn và ba thử thách. Khi thay cấu hình, tăng revision để tránh dùng lại kết quả khác dữ liệu. Tòa nhà/phòng chưa cấu hình hoặc tình huống thiếu nguồn/đáp án được xác minh hiển thị placeholder và không được ghi nhận đủ 3/3. Công trình thật cần sơ đồ đã kiểm tra và map adapter phù hợp; không chuyển dữ liệu demo thành hướng dẫn thực tế bằng cách chỉ đổi tên tòa nhà.

### Thông báo hai chiều

1. Trang chủ → Ban quản lý tòa nhà. Có thể mở **Bảng điều khiển** trên menu để vào dashboard demo mà không ghi lại hợp đồng.
2. Chọn **Quản lý thông báo** → **Tạo thông báo**; nhập tiêu đề, nội dung, lịch/địa điểm nếu có và đối tượng nhận (toàn bộ/theo tầng/theo phòng).
3. **Lưu bản nháp** chưa hiển thị cho cư dân. **Đăng thông báo** chỉ đăng trong dữ liệu demo. Tệp đính kèm chỉ lưu tên.
4. Nhấn logo FIREPASS để về trang chủ → **Cư dân tòa nhà** → **Bảng tin tòa nhà** trên navbar; mở chi tiết. Lượt mở chỉ tính một lần cho mỗi phòng demo.
5. Cư dân chọn **Sẽ tham gia** → mở popup **Đã xác nhận tham gia** sau khi lưu thành công; đóng bằng **Đã hiểu** hoặc Escape. Không còn đoạn xác nhận trùng trong khối nội dung; nút giữ trạng thái đã chọn khi mở lại thông báo. Chuyển lại ban quản lý và mở chi tiết để xem số lượt mở, xác nhận sẽ tham gia. Đây không phải điểm danh hoặc bằng chứng đã hiểu nội dung.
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
- Đã bỏ nút nổi **Gọi 114** cạnh trợ lý. Kênh khẩn cấp trong nội dung hỗ trợ và phản hồi chatbot vẫn giữ nguyên.

Nguồn cho kênh chính thức:

- [Cục Cảnh sát PCCC và CNCH — hướng dẫn Báo cháy 114](https://cspccc.canhsatpccc.gov.vn/vi/news/tin-tuc-pccc-va-cnch/chuyen-doi-so-trong-cong-tac-pccc-va-cnch-thong-qua-ung-dung-bao-chay-114-5342)
- [Google Play](https://play.google.com/store/apps/details?id=vn.gov.canhsatpccc.android&hl=vi)
- [App Store](https://apps.apple.com/vn/app/b%C3%A1o-ch%C3%A1y-114/id1550902361)

## Dữ liệu và giới hạn

- `firepass_round2_v4`: state onboarding, chữ ký và bản lưu legacy. Khóa V3 cũ vẫn theo logic migration có sẵn.
- `firepass_community_v3`: thông báo, lượt mở, xác nhận sẽ tham gia, phản ánh và ảnh; khởi tạo ba thông báo/ba phản ánh mẫu một lần. Không ghi đè state legacy khi khởi tạo.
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
node tests/safety-challenge.test.cjs
node tests/kids-game.test.cjs
```

Nếu dùng bộ runtime có sẵn của Codex, đặt `NODE_PATH` tới thư mục `dependencies/node/node_modules` của runtime rồi chạy lệnh trên. Test lưu ảnh desktop/mobile vào `%TEMP%/firepass-v3-qa` và `%TEMP%/firepass-safety-challenge-qa`; game cho bé lưu ảnh vào `%TEMP%/firepass-kids-game-qa`.

Test Safety Challenge bao phủ cả ba thử thách, trả lời sai/thử lại, hai thiết bị, kéo xoay không tạo câu trả lời, giao diện thu gọn, bàn phím/cảm ứng, lưu qua reload, chặn bỏ qua bước học/game, ký và lưu kết quả, chơi lại giữ hồ sơ, hồ sơ legacy, thiếu nguồn/dữ liệu, lỗi storage và responsive 360–1440 px.

Test bao phủ: trợ lý/thiếu dữ liệu/khẩn cấp, đăng và gỡ thông báo, bản nháp, targeting tầng/phòng, lượt mở/RSVP, ảnh phản ánh, cập nhật hai chiều, lưu qua reload, kênh chính thức/tel intent, luồng ký/quiz cũ, responsive và lỗi storage. Kiểm tra `tel:` không thay thế kiểm tra ứng dụng quay số trên điện thoại thật.

Test game cho bé bao phủ navbar theo vai trò, tải ảnh thật dạng PNG, ba câu hỏi, sai/thử lại, điểm lần đầu, sao, chơi lại, kết quả chỉ còn nút chơi lại, không cấp điểm onboarding, bàn phím/cảm ứng, responsive 360–1440px, offline và lỗi ảnh.

Navbar đã bỏ nhãn BẢN DEMO V3 trên toàn bộ trang; nút Thông báo và Hồ sơ thu gọn, giữ chữ trên một dòng ở desktop.

Lời nhắc chọn ảnh của game được làm nổi bật ngay dưới câu hỏi; dòng ghi chú demo cuối trang đã bỏ khỏi toàn bộ màn hình game. Thông tin ảnh minh họa vẫn được ghi trong tài liệu assets.

Theo yêu cầu trình bày, presentation.js bỏ nhãn chữ Demo trong nội dung giao diện khi khởi tạo và khi render lại. Dải ghi chú vàng không có thao tác được bỏ; dải có nút/link giữ thao tác và đổi sang nền xanh. Chỉ thay DOM hiển thị, không sửa giá trị form, bản ghi lưu trữ, cờ demo hoặc đáp án/điều kiện hoàn thành. Thông tin prototype và giới hạn triển khai vẫn lưu trong tài liệu dự án. Ba nút trong Không gian cư dân căn cùng đáy; kết quả game hiển thị lời khen lớn thay đoạn chữ nhỏ.

Trang Sơ đồ & lối thoát của cư dân (residentMap), gồm chế độ học, xem lại và mở từ nội dung thiết bị, dùng chung mô hình 3D của Safety Challenge. Giữ các tab tầng và phòng đã chọn. Điểm chọn chỉ mở thông tin vị trí trong mapNearby; không tính câu trả lời/game hoặc thay đổi tiến độ học. Không vẽ tuyến thoát nạn mới.
