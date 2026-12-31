# Website Hada Labo (đồ án Web Data Analytics)

Cửa hàng mẫu bán trực tiếp 47 sản phẩm Hada Labo: trắc nghiệm chọn sản phẩm, ghép chu trình, mô hình 3D thời gian thực, giỏ hàng, đặt hàng, đánh giá và trang quản lý đơn.

Đây là đồ án sinh viên, **không phải trang chính thức của Hada Labo**. Đơn đặt là đơn thử, chỉ lưu trên trình duyệt của người đặt.

## Mở website

Bản trực tuyến: https://kietpham221122-oss.github.io/HadaLabo_project/

Tải về rồi bấm đúp `index.html`. Không cần cài gì. Không cần mạng.

## Muốn sửa gì thì mở file nào

| Muốn sửa | Mở file |
| --- | --- |
| Màu, phông chữ của cả website | `css/tokens.css` |
| Nút, ô nhập, khung, tiêu đề | `css/components.css` |
| Bố cục, số cột, giao diện điện thoại | `css/layout.css` |
| Chữ và thứ tự các phần trên trang | `index.html` (mỗi trang có dòng ghi chú viết hoa) |
| Tên, giá, công dụng, ảnh sản phẩm | `js/products.js` |
| Mức giảm giá, phí giao, câu hỏi trắc nghiệm, bài hướng dẫn | `js/store.js` |
| Năm dòng ở đầu trang (chai, tiêu đề, màu) | `HEROES` trong `js/store.js` |
| Ảnh sản phẩm, ảnh cảnh | `images/products/`, `images/scenes/` |
| Phông chữ | `fonts/`, khai báo ở `css/fonts.css` |

`js/view.js` là phần hiển thị, thường không cần sửa.

### Phần 3D

- `js/scene3d.js`: chương trình 3D đã đóng gói sẵn (Three.js, giấy phép MIT). Mã gốc dễ đọc nằm ở `js/nguon-3d/scene.js`.
- `models/`: 47 mẫu, mỗi sản phẩm một file, chỉ tải khi khách mở món đó.
- Máy không hỗ trợ 3D tự chuyển sang ảnh tĩnh và ảnh xoay trong `images/spin/`.
- Người bật chế độ giảm chuyển động trên máy sẽ thấy cảnh đứng yên.

### Kiểu cố định và kiểu theo dữ liệu

`style="..."` là kiểu cố định. Chỗ nào có `{{ }}` thì viết trong `data-style="..."`, VS Code sẽ không báo đỏ.

### Đọc `index.html`

```html
<h3>{{ p.name }}</h3>                      <!-- chèn dữ liệu -->
<x-if test="home">...</x-if>               <!-- chỉ hiện khi đúng -->
<x-each list="tops" as="p">...</x-each>    <!-- lặp cho từng sản phẩm -->
```

Giữ nguyên phần trong `{{ }}`. Còn lại (chữ, thẻ, class, style) sửa thoải mái.

### Vài chỗ hay đổi trong `js/store.js`

- `SHIP`, `FREE`: phí giao hàng và mức được miễn phí
- `sub * 0.2`: mức giảm khi mua từ 3 bước
- `SETS`: các bộ sản phẩm
- `GUIDE`: ba bài hướng dẫn

## Đo bằng GA4

Website đẩy sẵn `view_item`, `add_to_cart`, `begin_checkout` và `demo_purchase` vào `dataLayer`. Đơn trên web là đơn thử nên không dùng tên `purchase`, để không lẫn vào doanh thu thật trong GA4. Muốn thấy số trong GA4, thêm mã Google Tag Manager của nhóm vào `<head>` của `index.html`.

## Còn thiếu để bán thật

- Máy chủ nhận đơn: hiện đơn không gửi đi đâu
- Số tài khoản chuyển khoản: đang để `[SỐ TÀI KHOẢN CỦA SHOP]`
- Hãng duyệt giá, mức giảm và chính sách đổi trả

## Nguồn và bản quyền

Tên, logo và ảnh sản phẩm thuộc Rohto-Mentholatum Việt Nam, lấy từ hadalabo.com.vn và gian Hada Labo trên Lazada, dùng cho mục đích học tập. Ảnh sản phẩm được phóng nét bằng AI (Real-ESRGAN) từ ảnh của hãng. Ảnh cảnh và mô hình 3D do nhóm dựng từ ảnh đó: mặt sau để trống, phần bên trong hũ và lọ là hình minh họa. Số đánh giá lấy trên Lazada ngày 30/12/2026.

## Thanh toán và tư vấn
- Tài khoản nhận tiền: điền `PAY` ở đầu `js/store.js`. Điền đủ thì mã QR chuyển khoản dùng thật (chuẩn VietQR). Để trống thì trang hiện mã mẫu.
- Ví và thẻ đang là cổng thử, không thu tiền, không hỏi số thẻ. Muốn chạy thật cần hợp đồng với cổng thanh toán và một máy chủ.
- Người trực: điền `HUMAN` (Zalo hoặc số điện thoại) trong `js/store.js`.
- Câu trả lời của trợ lý: `js/advisor.js`. Câu theo cảm giác của da: `MOODS` trong `js/store.js`.
- Mỗi trang có đường dẫn riêng, ví dụ `index.html#/mon/se-am`, `index.html#/dat-hang`.

## Hình ảnh và symbol
- `images/banner/`: banner chiến dịch, ảnh từng dòng, con số của hãng và linh vật, lấy từ hadalabo.com.vn. File có đuôi `-m` dùng cho điện thoại.
- Đổi banner đầu trang: sửa `CAMP` trong `js/store.js`. Đổi ảnh từng dòng: sửa `LINES`.
- `js/symbols.js`: 53 symbol vector. `js/info.js`: nội dung tab Hiệu quả, Thành phần, Cách dùng của từng món.
- Ảnh gốc đầy đủ nằm trong `HadaLabo_anh_goc.zip` (không cần khi đưa web lên mạng).

## Hiệu ứng
- Ảnh bay sang trang chi tiết: `grab`, `morph`, `home` trong `js/store.js`. Giọt đầy: `splash`.
- Chạm vào chất kem: `js/touch.js`, chỉnh độ dày và độ nảy ở `FEEL`. Cần mở qua Live Server hoặc trên mạng, mở thẳng file thì chỉ thấy ảnh tĩnh.
- Người bật giảm chuyển động trên máy sẽ không thấy các hiệu ứng này.

## Tìm kiếm và giọt nước
- `js/search.js`: tìm không dấu, tiếng Anh, gõ sai. Thêm từ đồng nghĩa ở `SAME`.
- Giọt nước ở giỏ hàng đầy dần tới mức miễn phí giao hàng (`FREE` trong `js/store.js`). Ở trang ghép chu trình, giọt đầy khi đủ 3 bước.

## Ba giải pháp trong báo cáo nằm ở đâu

| Giải pháp | Trên web | Sự kiện đo |
|---|---|---|
| 1. Website tư vấn, sàn chốt đơn | Nút "Mua trên Shopee chính hãng" ở trang sản phẩm, link có mã UTM | `shopee_click` |
| 2. Trắc nghiệm chọn đúng sản phẩm | Trang "Tìm theo da", 4 câu, gợi ý 2 đến 3 món kèm lý do | `quiz_cta`, `quiz_start`, `quiz_complete`, `quiz_add_set` |
| 3. Nhắc mua lại | Trang "Đơn của tôi", lịch nhắc có link mở thẳng món đang dùng và mã `MUALAI15` | `reminder_set`, `reminder_return` |

Số đếm xem ở trang "Quản lý đơn". Mã `DOAN10`, `MUALAI15` chỉ là mã thử nghiệm của đồ án. Tin nhắn mua lại trên Shopee phải gửi từ gian hàng, web không làm được.

## Mạng xã hội và video của hãng

- Bốn kênh chính thức nằm ở cuối trang chủ và chân trang. Link sửa trong `index.html`, tìm `so-c` và `so-f`. Hình ở `images/scenes/kenh-1.webp` đến `kenh-4.webp`.
- Video ở trang sản phẩm được nhúng từ kênh YouTube Hada Labo Vietnam, chỉ tải khi khách bấm, ghi sự kiện `video_start`. Danh sách nằm ở `VID` trong `js/store.js`; xóa một dòng thì món đó không hiện video.
- Mở `index.html` trực tiếp từ máy thì YouTube có thể không phát. Trên web đã đăng thì phát bình thường.
- Hình người mẫu, logo và video thuộc về Hada Labo, chỉ dùng cho đồ án.

## Quy tắc trắc nghiệm

- Bốn nhóm da: thường khô, dầu, mụn, nhạy cảm. Danh sách món nằm ở `LIST` trong hàm `result()` của `js/store.js`, món đứng trước được ưu tiên trước.
- Mỗi nhóm chỉ gồm món mà hãng ghi hợp nhóm đó, hoặc hợp mọi loại da. Da nhạy cảm không nhận món có menthol, camphor hay Retinol.
- Khi ngân sách không đủ, web nói rõ còn thiếu bao nhiêu thay vì đưa món của loại da khác.
- Quy tắc do nhóm viết từ mô tả công khai, cần bộ phận sản phẩm của hãng duyệt.
