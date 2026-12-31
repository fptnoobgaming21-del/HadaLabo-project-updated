/* Logic cửa hàng: giỏ hàng, giảm giá, trắc nghiệm, bộ lọc, đặt hàng, đánh giá.
   renderVals() trả về mọi giá trị mà index.html dùng trong {{ ... }}. */
const D = {}; CAT.forEach((p) => { D[p.id] = p; });
const LS = (k, d) => { try { return JSON.parse(localStorage.getItem('hl_' + k)) || d; } catch (e) { return d; } };
const SV = (k, v) => { try { localStorage.setItem('hl_' + k, JSON.stringify(v)); } catch (e) {} };
/* ===== Cài đặt thanh toán và liên hệ: nhóm điền ở đây =====
   PAY: điền đủ ba mục thì mã QR chuyển khoản dùng được thật (chuẩn VietQR).
     bin: mã ngân hàng 6 số (ví dụ 970436 là Vietcombank), acc: số tài khoản, name: tên chủ tài khoản không dấu
   HUMAN: điền số Zalo hoặc số điện thoại thì khung tư vấn hiện nút gặp người thật.
   ETA: số ngày giao sớm nhất và muộn nhất (đề xuất, cần thống nhất với đơn vị giao hàng). */
const PAY = { bin: '', acc: '', name: '' };
const HUMAN = { zalo: '', phone: '' };
const ETA = [2, 5];
const PAYS = [
  ['qr', 'Quét mã QR', 'Dùng ứng dụng ngân hàng hoặc ví. Số tiền tự điền, không cần nhập số thẻ.', 'Nhanh nhất'],
  ['cod', 'Tiền mặt khi nhận hàng', 'Mở kiểm tra xong mới trả tiền.', 'Yên tâm nhất'],
  ['vi', 'Ví MoMo, ZaloPay', 'Chuyển sang ứng dụng ví để xác nhận.', ''],
  ['the', 'Thẻ ATM, Visa, Mastercard', 'Nhập thẻ trên trang của cổng thanh toán, cửa hàng không thấy số thẻ.', '']
];
const PAYN = { qr: 'mã QR', bank: 'mã QR', cod: 'tiền mặt khi nhận hàng', vi: 'ví điện tử', the: 'thẻ' };
const TINH = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Huế', 'An Giang', 'Bắc Ninh', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Tĩnh', 'Hưng Yên', 'Khánh Hòa', 'Lai Châu', 'Lạng Sơn', 'Lào Cai', 'Lâm Đồng', 'Nghệ An', 'Ninh Bình', 'Phú Thọ', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị', 'Sơn La', 'Tây Ninh', 'Thái Nguyên', 'Thanh Hóa', 'Tuyên Quang', 'Vĩnh Long'];
/* Chuỗi VietQR theo chuẩn EMV của NAPAS */
function vietqr(bin, acc, amount, info) {
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const t = f('00', '01') + f('01', '12') + f('38', f('00', 'A000000727') + f('01', f('00', bin) + f('01', acc)) + f('02', 'QRIBFTTA')) + f('53', '704') + f('54', String(amount)) + f('58', 'VN') + f('62', f('08', info)) + '6304';
  let c = 0xffff; for (const ch of t) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return t + c.toString(16).toUpperCase().padStart(4, '0');
}
/* Cảm giác của da: [câu khách chọn, bộ sản phẩm, lời đồng cảm, gợi ý] */
const MOODS = [
  ['Khô căng, khó chịu', 's-am', 'Rửa mặt xong là da căng rát, soi gương chỗ nào cũng thấy khô. Cảm giác đó khó chịu thật.', 'Ba bước: làm sạch dịu, cấp ẩm, khóa ẩm. Tối nay bắt đầu được luôn.'],
  ['Xỉn màu, kém tươi', 's-sang', 'Có những ngày ngủ đủ rồi mà soi gương vẫn thấy mặt mệt.', 'Tranexamic Acid và Niacinamide chăm vùng da thâm. Nhớ chống nắng ban ngày.'],
  ['Nổi mụn, dễ đỏ', 's-mun', 'Mụn lên đúng hôm có hẹn thì ai cũng nóng ruột. Cho da dịu lại trước đã.', 'Ba món dành cho da dễ nổi mụn. Có menthol, da quá nhạy cảm nên thử vùng nhỏ trước.'],
  ['Bắt đầu có nếp nhăn', 's-lao', 'Thấy nếp nhăn đầu tiên, ai cũng chững lại một chút. Thêm vài phút mỗi tối là bắt đầu được rồi.', 'Retinol dùng buổi tối, đi cùng kem dưỡng ẩm. Không dùng khi mang thai hoặc cho con bú.'],
  ['Chưa biết bắt đầu từ đâu', 's-kit1', 'Nhiều tên hoạt chất quá, đọc xong càng rối. Vậy cứ thử nhỏ trước.', 'Bộ du lịch ba món cỡ nhỏ, đủ để biết da mình có hợp không.']
];
const NOPIC = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/* Banner chiến dịch lấy từ hadalabo.com.vn: [tên file trong images/banner, món mua ngay, chữ trên nút chọn, mô tả ảnh] */
const CAMP = [
  ['chotnam', 'nd-kho', 'Dưỡng ẩm', 'Vỗ ẩm mượt, chốt năm mượt: nước dưỡng ẩm Hada Labo'],
  ['mun', 'se-mun', 'Da mụn', 'Công thức Microbiome cải thiện da mụn: serum Hada Labo Acne Care. Kết quả thử trên 22 người tại Trung Quốc năm 2024'],
  ['premium', 'nd-pre', 'Premium', 'Premium siêu dưỡng đa tầng, chạm da ẩm mượt: 8 loại HA'],
  ['aging2', 'se-lao', 'Lão hóa', 'Không bao giờ quá sớm hay quá muộn, bắt đầu với Hada Labo Pro-Aging. Mốc 7 ngày là công bố của hãng'],
  ['trang', 'se-sang', 'Mờ thâm', '7 ngày sáng da mờ thâm: serum Hada Labo Perfect White'],
  ['muahe', 'rm-am', 'Bộ 3 bước', 'Đơn giản 3 bước, da hè nhẹ mượt: tẩy trang, rửa mặt và nước dưỡng'],
  ['ruamat', 'rm-pre', 'Rửa mặt', 'Khoa học dưỡng da từ bước làm sạch: Hada Labo Premium Cleanser']
];
/* Ảnh từng dòng: [ảnh, tỉ lệ ngang/dọc, tên, mô tả, bộ lọc nhu cầu hoặc bước, mô tả ảnh] */
const LINES = [
  ['l-am', 'Advanced Nourish', 'Cấp ẩm mỗi ngày cho da thiếu nước', 'Bộ 5 món, 4 loại Hyaluronic Acid', { need: ['am'] }, 'Bộ Advanced Nourish: tẩy trang, rửa mặt, nước dưỡng, serum và kem'],
  ['l-sang', 'Perfect White', 'Chăm da xỉn màu, không đều màu', 'Bộ 5 món, 2% Tranexamic Acid', { need: ['sang'] }, 'Bộ Perfect White: tẩy trang, rửa mặt, nước dưỡng, serum và kem'],
  ['l-mun', 'Acne Care', 'Dịu nhẹ cho da dễ nổi mụn', 'Bộ 5 món, PHA và Tranexamic Acid', { need: ['mun'] }, 'Bộ Acne Care: tẩy trang, rửa mặt, nước dưỡng, serum và gel'],
  ['l-lao', 'Pro-Aging', 'Chăm da có nếp nhăn', 'Bộ 4 món, Retinol và 5% Niacinamide', { need: ['lao'] }, 'Bộ Pro-Aging: rửa mặt, nước dưỡng, serum và kem'],
  ['l-pre', 'Gokujyun Premium', 'Dưỡng ẩm sâu cho da khô nhiều', 'Bộ 2 món, 7 loại Hyaluronic Acid', { view: 'nd-pre' }, 'Nước dưỡng Gokujyun Premium và sữa rửa mặt Premium'],
  ['l-matna', 'Premium Serum Mask', '20 phút đắp mặt nạ buổi tối', '4 loại, tinh chất gấp 30 lần serum theo hãng', { step: ['6'] }, 'Bốn loại mặt nạ Premium: dưỡng ẩm, dưỡng trắng, da mụn, lão hóa']
];
/* Phần chạm thử: ảnh kết cấu của món nào có kiểu cảm giác nào (xem js/touch.js) */
const FEELS = { 'rm-pre': 'bot', 'rm-gel': 'gel', 'nd-lao': 'long', 'se-am': 'long', 'kem-am': 'kem', 'gel-mun': 'gel' };
const FEELT = {
  kem: ['Chạm thử chất kem', 'Quệt tay lên ảnh. Kem dày và giữ vệt một lúc rồi mới liền lại.'],
  gel: ['Chạm thử chất gel', 'Quệt tay lên ảnh. Gel mọng nước, lún xuống rồi bật lại.'],
  bot: ['Chạm thử lớp bọt', 'Quệt tay lên ảnh. Bọt mịn xẹp theo ngón tay rồi phồng lên chậm.'],
  long: ['Chạm thử độ lỏng', 'Chạm vào ảnh. Dung dịch loãng nên gợn sóng và tan ra rất nhanh.']
};
const HEADS = { '': ['Tất cả sản phẩm', '47 món, lọc theo da của bạn.', 'h-all', '#d2eafb'], am: ['Cho da thiếu ẩm', 'Nhiều loại Hyaluronic Acid, dùng hằng ngày.', 'h-am', '#d0e8fa'], sang: ['Cho da thâm, xỉn màu', 'Tranexamic Acid, vitamin C và E.', 'h-sang', '#dfe6fc'], mun: ['Cho da mụn, nhạy cảm', 'Làm dịu và dưỡng ẩm cho da dễ nổi mụn.', 'h-mun', '#dbf2eb'], lao: ['Cho da có nếp nhăn', 'Retinol, Niacinamide và Ceramide.', 'h-lao', '#fce4df'] };
const ROUTES = { find: 'tim-theo-da', shop: 'san-pham', build: 'ghep-chu-trinh', learn: 'huong-dan', cart: 'gio-hang', pay: 'dat-hang', gate: 'thanh-toan', done: 'cam-on', track: 'don-cua-toi', admin: 'quan-ly' };
const TITLES = { find: 'Tìm theo da', shop: 'Sản phẩm', build: 'Ghép chu trình', learn: 'Hướng dẫn', cart: 'Giỏ hàng', pay: 'Đặt hàng', gate: 'Thanh toán', done: 'Cảm ơn bạn', track: 'Đơn của tôi', admin: 'Quản lý đơn' };
const STS = ['Chờ xác nhận', 'Đã đóng gói', 'Đang giao', 'Đã giao'];
const SHIP = 16500, FREE = 300000;
const EVN = [['view_item', 'Xem sản phẩm'], ['add_to_cart', 'Thêm vào giỏ'], ['begin_checkout', 'Bắt đầu đặt thử'], ['demo_purchase', 'Đặt thử xong']];
const TINT = { am: 'var(--sky-chip)', sang: '#dfe6f5', mun: '#d9efe8', lao: '#f7e3e2', tay: '#e8eef3', nang: 'var(--warn-bg)' };
const ROUTE = { am: ['tt-am', 'rm-am', 'nd-kho', 'se-am', 'kem-am'], sang: ['tt-sang', 'rm-sang', 'nd-sang', 'se-sang', 'kem-sang'], mun: ['tt-mun', 'rm-mun', 'nd-mun', 'se-mun', 'gel-mun'], lao: ['tt-am', 'rm-lao', 'nd-kho', 'se-lao', 'kem-am'] };
const TAG = { 'tt-am': 'am', 'tt-am40': 'am', 'tt-sang': 'sang', 'tt-mun': 'mun', 'kem-sang': '', 'uv': 'am' };
const FIRST = ['nd-kho', 'rm-am', 'se-sang', 'se-mun', 'kit-am', 'uv', 'se-lao', 'tt-am', 'nd-dau', 'se-am', 'kem-am', 'gel-mun', 'kem-sang', 'rm-sang', 'rm-mun', 'nd-sang', 'nd-mun', 'rm-lao', 'kem-lao', 'nd-lao', 'mn-am5', 'kit-sang'];
const ORDER = FIRST.concat(CAT.map((p) => p.id).filter((i) => !FIRST.includes(i)));
const VARS = [['nd-kho', 'nd-kho100', 'nd-kho40', 'rf-kho'], ['nd-dau', 'nd-dau100', 'rf-dau'], ['tt-am', 'tt-am40'], ['mn-am', 'mn-am5'], ['mn-sang', 'mn-sang5'], ['mn-mun', 'mn-mun5'], ['mn-lao', 'mn-lao5']];
const SETS = [
  { id: 's-am', name: 'Bộ dưỡng ẩm', need: 'am', items: ['rm-am', 'nd-kho', 'kem-am'], desc: 'Ba bước cơ bản cho da khô, thiếu nước.' },
  { id: 's-sang', name: 'Bộ mờ thâm', need: 'sang', items: ['rm-sang', 'se-sang', 'kem-sang'], desc: 'Có Tranexamic Acid và Niacinamide, dùng cùng chống nắng.' },
  { id: 's-mun', name: 'Bộ da mụn', need: 'mun', items: ['rm-mun', 'nd-mun', 'gel-mun'], desc: 'Làm sạch, làm dịu và dưỡng ẩm không bí da.' },
  { id: 's-lao', name: 'Bộ chăm da lão hóa', need: 'lao', items: ['rm-lao', 'se-lao', 'kem-am'], desc: 'Retinol tập trung ở serum buổi tối, kem dưỡng ẩm giúp giảm khô.' },
  { id: 's-kit1', name: 'Bộ du lịch dưỡng ẩm', need: 'am', items: ['kit-am'], desc: 'Kem rửa mặt, nước dưỡng và kem dưỡng cỡ nhỏ.' },
  { id: 's-kit2', name: 'Bộ du lịch dưỡng trắng', need: 'sang', items: ['kit-sang'], desc: 'Ba món cỡ nhỏ để thử dòng mờ thâm trước.' }
];
const INGS = {
  ha: ['Hyaluronic Acid', 'Hyaluronic Acid (HA)', 'Chất hút nước vốn có trong da. HA phân tử lớn giữ ẩm trên bề mặt, Nano HA nhỏ hơn nên vào được lớp biểu bì. Kết hợp nhiều kích thước giúp giữ ẩm ở nhiều lớp.', 'mọi loại da, nhất là da khô và da dầu thiếu nước.', 'thoa khi da còn hơi ẩm, rồi khóa ẩm bằng bước dưỡng tiếp theo.', 'hyaluron'],
  txa: ['Tranexamic Acid', 'Tranexamic Acid (TXA)', 'Hoạt chất hỗ trợ làm mờ thâm sạm, thường dùng cùng Niacinamide và vitamin C.', 'da có vết thâm, không đều màu.', 'khó thấy kết quả nếu bỏ chống nắng. Nám lâu năm cần bác sĩ da liễu đánh giá.', 'tranexamic'],
  b3: ['Niacinamide', 'Niacinamide (vitamin B3)', 'Hỗ trợ hàng rào bảo vệ da, giúp da đều màu và bớt dầu.', 'da dầu, da xỉn màu, da có nếp nhăn nhỏ.', 'nồng độ 5% thường dễ chịu, nhưng da nhạy cảm vẫn nên thử trước.', 'niacinamide'],
  pha: ['PHA', 'Gluconolactone (PHA)', 'Nhóm axit tẩy tế bào chết có phân tử lớn, vào da chậm nên dịu hơn AHA.', 'da mụn, da nhạy cảm, lỗ chân lông bí tắc.', 'không dùng nhiều loại axit cùng lúc. Chống nắng ban ngày.', 'gluconolactone'],
  ret: ['Retinol', 'Retinol', 'Dẫn xuất vitamin A, hỗ trợ làm mờ nếp nhăn và cải thiện độ đàn hồi khi dùng đều.', 'da có dấu hiệu lão hóa, đã quen với serum.', 'bắt đầu chậm, dùng buổi tối, chống nắng ban ngày. Đang mang thai hoặc cho con bú, hỏi bác sĩ trước.', 'retinol']
};
const KIND = { h: 'Hộp và sản phẩm', k: 'Kết cấu', t: 'Thành phần', m: 'Bao bì mới', s: 'So cùng loại', c: 'Cách dùng', y: 'Trên tay', b: 'Bên trong', o: 'Mặt sau', x: 'Không chứa', e: 'Vì sao refill' };
const SMALL = ['se-lao', 'kem-lao'];
const ALT = { 'nd-kho': 'nd-pre', 'nd-pre': 'nd-kho', 'nd-dau': 'nd-kho', 'nd-dau100': 'nd-kho100', 'nd-kho100': 'nd-pre', 'rf-kho': 'nd-kho', 'rf-dau': 'nd-dau', 'nd-kho40': 'nd-kho100', 'nd-mun': 'nd-dau', 'rm-am': 'rm-gel', 'rm-gel': 'rm-am', 'rm-mun': 'rm-gel', 'kem-sang': 'gel-sang', 'gel-sang': 'kem-sang', 'tt-dau': 'tt-am', 'tt-am': 'tt-dau', 'uv': 'kem-sang' };
const SKIN = [['kho', 'Da khô', ['nd-kho', 'nd-kho100', 'nd-kho40', 'rf-kho', 'nd-pre', 'nd-lao', 'rm-am', 'rm-pre', 'rm-lao', 'se-am', 'kem-am', 'kem-lao', 'kem-mat', 'mn-am', 'mn-am5']], ['dau', 'Da dầu', ['nd-dau', 'nd-dau100', 'rf-dau', 'nd-mun', 'rm-mun', 'gel-mun', 'tt-mun', 'mn-mun', 'mn-mun5']], ['nhay', 'Da mụn, nhạy cảm', ['nd-mun', 'rm-mun', 'se-mun', 'gel-mun', 'tt-mun', 'mn-mun', 'mn-mun5', 'rm-gel', 'kem-am']]];
const MINI = ['nd-kho100', 'nd-dau100', 'nd-kho40', 'tt-am40', 'kit-am', 'kit-sang'];
const FACET = [
  ['skin', 'Loại da', SKIN.map(([k, t, l]) => [k, t, (p) => l.includes(p.id)])],
  ['need', 'Vấn đề da', [['am', 'Thiếu ẩm'], ['sang', 'Thâm, xỉn màu'], ['mun', 'Mụn'], ['lao', 'Dấu hiệu lão hóa']].map(([k, t]) => [k, t, (p) => p.need === k || TAG[p.id] === k])],
  ['ing', 'Thành phần', [['HA', 'Hyaluronic Acid'], ['TXA', 'Tranexamic Acid'], ['B3', 'Niacinamide'], ['VitC', 'Vitamin C'], ['Ret', 'Retinol'], ['Cer', 'Ceramide']].map(([k, t]) => [k, t, (p) => p.ing.includes(k)])],
  ['free', 'Không có trong bảng thành phần', [['pa', 'Paraben', [0]], ['hl', 'Hương liệu, tinh dầu', [1, 4]], ['co', 'Cồn khô', [2]], ['me', 'Menthol, camphor', [6]]].map(([k, t, l]) => [k, t, (p) => !!p.inci && l.every((x) => !CHK[x][1].test(p.inci))])],
  ['step', 'Loại sản phẩm', [['0', 'Tẩy trang'], ['1', 'Rửa mặt'], ['2', 'Nước dưỡng'], ['3', 'Serum'], ['4', 'Kem, gel dưỡng'], ['5', 'Chống nắng'], ['6', 'Mặt nạ'], ['7', 'Bộ du lịch']].map(([k, t]) => [k, t, (p) => String(p.step) === k])],
  ['size', 'Cỡ', [['mini', 'Cỡ nhỏ, dùng thử', (p) => MINI.includes(p.id)], ['refill', 'Túi refill', (p) => p.id.startsWith('rf')], ['full', 'Cỡ thường', (p) => !MINI.includes(p.id) && !p.id.startsWith('rf')]]],
  ['price', 'Khoảng giá', [['1', 'Dưới 100.000 ₫', 1, 100], ['2', '100.000 đến 200.000 ₫', 100, 200], ['3', '200.000 đến 300.000 ₫', 200, 300], ['4', 'Trên 300.000 ₫', 300, 9999]].map(([k, t, a, b]) => [k, t, (p) => p.price >= a && p.price < b])]
];
const NONE = { free: [], skin: [], need: [], ing: [], step: [], size: [], price: [] };
const LINE = { am: ['Advanced Nourish', 'var(--brand)'], sang: ['Perfect White', 'var(--white-line)'], mun: ['Acne Care', 'var(--care)'], lao: ['Pro-Aging', 'var(--error)'] };
const LINEX = { 'nd-pre': ['Gokujyun Premium', '#8a5a00'], 'kem-mat': ['Gokujyun Premium', '#8a5a00'], 'rm-bot': ['Gokujyun', 'var(--brand)'], 'uv': ['Koi-Gokujyun', '#0b6f80'], 'nd-spre': ['Shirojyun Premium', 'var(--white-line)'], 'rm-pre': ['Premium Cleanser', 'var(--brand)'], 'rm-spre': ['Premium Cleanser', 'var(--white-line)'], 'rm-lpre': ['Premium Cleanser', '#7a1f38'], 'tt-dau': LINE.am };
/* Đầu trang: mỗi dòng một chai. [dòng, sản phẩm, tên dòng, tiêu đề, màu chấm, màu trời, màu chân trời] */
const HEROES = [
  ['am', 'nd-kho', 'Advanced Nourish', 'Da khỏe là da đủ ẩm', '#2b95dc', '#4ea6e4', '#cfeafb'],
  ['sang', 'nd-sang', 'Perfect White', 'Cho làn da xỉn màu, có thâm', '#1746a8', '#7d9cec', '#dfe8fd'],
  ['mun', 'nd-mun', 'Acne Care', 'Dịu da mụn mà không bỏ ẩm', '#0f9a83', '#6fcbb5', '#dcf4ed'],
  ['lao', 'nd-lao', 'Pro-Aging', 'Chăm da có dấu hiệu lão hóa', '#c02430', '#ec9f98', '#fde6e1'],
  ['pre', 'nd-pre', 'Gokujyun Premium', 'Bảy loại HA trong một chai', '#e0a92e', '#eec564', '#fdf1cf']
];
const LIDS = { 'kem-am': 1, 'kem-sang': 1, 'kem-lao': 1, 'gel-sang': 1, 'gel-mun': 1, 'se-am': 2, 'se-sang': 2, 'se-mun': 2, 'se-lao': 2 };
const REAL3D = !!window.HL3 && HL3.can();
const NUMV = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const CHK = [['Paraben', /paraben/i], ['Hương liệu', /fragrance|parfum/i], ['Cồn khô', /(^|[,;:.]\s*)(sd )?(alcohol|ethanol)( denat\.?)?\s*(\(|,|;|\.|$)/i], ['Dầu khoáng', /mineral oil|paraffinum/i], ['Tinh dầu', /(pelargonium|lavandula|mentha|citrus|rosmarinus|eucalyptus|rosa |melaleuca|pogostemon|ocimum|helichrysum)[^,]* oil/i], ['Chất tạo màu', /\bCI ?\d{5}/i], ['Menthol, camphor', /\b(menthol|camphor)\b/i]];
const MUNL = CAT.filter((p) => /mụn/.test(p.fit)).map((p) => p.id);
const RET = ['nd-lao', 'rm-lao', 'se-lao', 'kem-lao', 'mn-lao', 'mn-lao5'], LEAVE = RET.filter((i) => i !== 'rm-lao'), ACID = ['se-mun', 'rm-pre'];
const BROW = [[0, 'Tẩy trang', 'buổi tối'], [1, 'Rửa mặt', 'sáng và tối'], [2, 'Nước dưỡng', 'sáng và tối'], [3, 'Serum', 'không bắt buộc'], [4, 'Kem dưỡng', 'khóa ẩm'], [5, 'Chống nắng', 'buổi sáng']];
const STEPN = ['Tẩy trang', 'Rửa mặt', 'Nước dưỡng', 'Serum', 'Kem dưỡng'];
const TOPS = [1, 2, 3, 4].map((k) => CAT.filter((p) => p.step === k && p.price && p.rv).sort((a, b) => b.rv.n - a.rv.n)[0].id);
const GUIDE = [
  { k: 'Da khô', t: 'Da khô căng: rửa dịu, rồi khóa ẩm ngay', s: '3 bước, dưỡng khi da còn ẩm', tex: 4, src: 'https://www.aad.org/public/diseases/a-z/dry-skin-self-care', intro: 'Dưỡng ẩm hiệu quả nhất khi da vẫn còn ẩm sau khi rửa. Nước nóng và rửa quá lâu làm da khô hơn.', warn: 'Da nứt, chảy máu hoặc vẫn khô sau khi chăm đều thì nên gặp bác sĩ da liễu.',
    steps: [['rm-am', 'Rửa mặt bằng nước ấm nhẹ', 'Rửa nhanh, thấm khô bằng khăn mềm và để da còn hơi ẩm.'], ['nd-kho', 'Vỗ nước dưỡng ngay', 'Đừng đợi da khô hẳn. Vỗ nhẹ 4 đến 5 giọt khắp mặt.'], ['kem-am', 'Khóa lại bằng kem', 'Thoa một lớp kem để giữ nước ở lại trên da.']] },
  { k: 'Da dầu', t: 'Da dầu vẫn cần dưỡng ẩm, chỉ cần mỏng hơn', s: '3 bước, ưu tiên dạng lỏng và gel', tex: 5, src: 'https://www.aad.org/news/how-to-treat-acne', intro: 'Rửa mặt nhiều lần không làm da bớt dầu mà dễ gây kích ứng. Hai lần mỗi ngày và sau khi ra mồ hôi là đủ.', warn: 'Kem rửa mặt và gel dưỡng ở đây có menthol và camphor. Da dễ châm chích nên thử trên vùng nhỏ trước.',
    steps: [['rm-mun', 'Rửa hai lần mỗi ngày', 'Dùng đầu ngón tay xoa nhẹ, không chà xát.'], ['nd-dau', 'Cấp nước bằng loại dành cho da dầu', 'Một lớp mỏng là đủ, thoa khi da còn hơi ẩm.'], ['gel-mun', 'Dưỡng bằng gel mỏng', 'Vùng trán, mũi, cằm nhiều dầu có thể bỏ qua bước này.']] },
  { k: 'Da mụn, nhạy cảm', t: 'Da dễ kích ứng: ít món, thêm từng món một', s: '3 bước, mỗi lần chỉ thử một món mới', tex: 1, src: 'https://www.aad.org/public/diseases/acne/skin-care/tips', intro: 'Thử quá nhiều món cùng lúc dễ làm da kích ứng và mụn nặng hơn. Chọn món dịu và cho mỗi món vài tuần.', warn: 'Mụn viêm sâu, hoặc không đỡ sau vài tuần, nên gặp bác sĩ da liễu. Đang dùng thuốc trị mụn thì hỏi bác sĩ trước khi thêm món mới.',
    steps: [['rm-gel', 'Bắt đầu với gel rửa mặt dịu', 'Không xà phòng, không sulfate, nhưng có tinh dầu phong lữ. Thử ở vùng nhỏ trước, dùng ổn rồi mới thêm món tiếp theo.'], ['nd-kho', 'Thêm nước dưỡng không menthol', 'Bảng thành phần của chai này không có menthol, camphor hay cồn khô.'], ['kem-am', 'Kết thúc bằng kem dưỡng ẩm', 'Da đang dùng thuốc trị mụn thường bị khô, nên đừng bỏ bước dưỡng.']] }
];
/* Tinh dầu cũng tạo mùi. Hãng ghi "không hương liệu" mà bảng thành phần có tinh dầu thì nói rõ cho khách */
const QZ = ['skin', 'need', 'own', 'bud'];
/* Giải pháp 1: dẫn đúng món trên gian hàng Shopee chính hãng. Mã UTM để gian hàng biết khách đến từ web */
const SHOPEE = (p) => 'https://shopee.vn/' + (p.sh ? 'product/95753434/' + p.sh : 'hadalabo.officialstore') + '?utm_source=web_nhom&utm_medium=referral&utm_campaign=gp1_website_tu_van&utm_content=' + p.id;
/* Giải pháp 3: mã thử nghiệm cho khách mua lại, dùng khi mở từ lịch nhắc hoặc đã có đơn trên trình duyệt này */
/* Video chính thức trên kênh YouTube Hada Labo Vietnam: [mã video, số giây, năm đăng]. Chỉ tải khi khách bấm. Bỏ dòng nào thì món đó không hiện video */
const VID = { 'nd-kho': ['Dn7dkPOgl4M', 25, 2026], 'nd-kho100': ['Dn7dkPOgl4M', 25, 2026], 'nd-kho40': ['Dn7dkPOgl4M', 25, 2026], 'rf-kho': ['_QcO1bgsVsw', 6, 2023], 'rm-am': ['mThGEchLa5s', 15, 2024], 'tt-am': ['Fj_5dPZgjvc', 15, 2024], 'tt-am40': ['Fj_5dPZgjvc', 15, 2024],
  'se-am': ['P8zGEhuQH3U', 15, 2024], 'se-sang': ['hMv566i-PDM', 23, 2023], 'se-mun': ['lCYC-UHz4Bw', 40, 2026], 'se-lao': ['b8YD9VIplGI', 15, 2026], 'rm-pre': ['sFIyZD4SHv0', 25, 2022], 'rm-spre': ['sFIyZD4SHv0', 25, 2022], 'rm-lpre': ['sFIyZD4SHv0', 25, 2022] };
const RE = { code: 'MUALAI15', rate: .15 };
const OILS = [['pelargonium', 'phong lữ'], ['lavandula', 'oải hương'], ['mentha', 'bạc hà'], ['eucalyptus', 'khuynh diệp'], ['helichrysum', 'cúc bất tử'], ['pogostemon', 'hoắc hương'], ['ocimum', 'húng quế']];
const OILT = (p) => {
  const m = (p.inci || '').match(CHK[4][1]); if (!m) return ''; const o = OILS.find((x) => x[0] === m[1].toLowerCase()), n = 'tinh dầu' + (o ? ' ' + o[1] : '');
  return (/không hương liệu|, hương liệu,/i.test(JSON.stringify([p.points, INFO[p.id]])) ? 'Hãng ghi không hương liệu, nhưng bảng thành phần có ' + n + ', cũng tạo mùi. ' : 'Bảng thành phần có ' + n + '. ') + 'Da dễ kích ứng với mùi nên thử trên vùng da nhỏ trước.';
};
class Store extends View {
  constructor(props) {
    super(props);
    const d = new Date();
    this.state = { sr: false, srv: '', cp: 0, tab: '', md: 0, dr: false, ch: false, chv: '', msgs: [], nudge: false, hush: false, bk: Object.keys(LS('cart', {})).length > 0, gift: false, gmsg: '', bad2: false, reb: '', hl: 0, lid: false, tn: 0, pg: '', cart: LS('cart', {}), ord: LS('ord', []), ev: LS('ev', {}), rev: LS('rev', []), qty: 1, form: { name: '', phone: '', addr: '', city: '', note: '' }, bad: {}, pay: 'qr', vc: '', toast: '', draft: {}, view: null, shot: 0, zoom: '', spin: 0, adv: -1, fs: NONE, fo: false, sort: 'pick', q: '', more: false, set: null, skin: LS('skin', 'kho'), prof: !!LS('skin', null), preg: false, bp: { 1: 'rm-am', 2: 'nd-kho', 4: 'kem-am' }, need: 'am', own: 'none', pv: {}, gd: 0, sa: false, low: false, bud: 2, ing: 'ha', rid: 'nd-kho', gap: 45, copied: false,
      rdate: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') };
  }
  /* Mỗi trang, mỗi món có đường dẫn riêng để chia sẻ và để nút Quay lại hoạt động */
  route() { const s = this.state; return s.pg ? '#/' + ROUTES[s.pg] : s.view ? '#/mon/' + s.view : ''; }
  read() {
    const p = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'); if (p[0] === 'mon' && D[p[1]]) return { ...(p[2] === 'nhac' ? { reb: p[1], vc: RE.code } : {}), pg: '', view: p[1], vid: '', shot: 0, zoom: '', spin: 0, adv: -1, lid: false, tn: 0, qty: 1 };
    const pg = Object.keys(ROUTES).find((k) => ROUTES[k] === p[0]) || ''; return { pg: (pg === 'done' || pg === 'gate') && !this.state.ord.length ? '' : pg, view: null };
  }
  draw() {
    const r = this.route(), now = location.hash;
    if (!this.live) { const f = () => document.documentElement.classList.toggle('at-top', scrollY < 260); f(); addEventListener('scroll', f, { passive: true }); }
    if (!this.live) { this.live = true; Object.assign(this.state, this.read()); history.scrollRestoration = 'manual'; window.addEventListener('popstate', () => { this.pop = this.back = true; this.setState({ ...this.read(), dr: false }); }); window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const q = this.state; if (q.sr || q.dr || q.ch) this.setState(q.sr ? { sr: false } : q.dr ? { dr: false } : { ch: false }); } }); this.shown = this.route(); return super.draw(), this.head(); }
    if (r !== this.shown) this.ys = { ...this.ys, [this.shown || '']: scrollY };
    const ph = document.querySelector('.stage-ph'), gone = this.back && this.wasV && !this.state.view && ph ? { id: this.wasV, a: this.inner(ph), b: ph.closest('.stage').getBoundingClientRect(), bg: ph.closest('.stage').style.backgroundColor, src: ph.src } : null, back = this.back && r !== (this.shown || ''); this.back = false; this.shown = r;
    if (r !== now && !this.pop) history[now === '#/' + ROUTES.gate || r === '#/' + ROUTES.done ? 'replaceState' : 'pushState'](null, '', r || location.pathname + location.search); this.pop = false;
    super.draw(); this.head(); if (back) { scrollTo({ top: this.ys[r] || 0, behavior: 'instant' }); if (gone) this.home(gone); }
  }
  head() {
    const s = this.state; document.title = (s.pg ? TITLES[s.pg] : s.view ? D[s.view].name : 'Chọn đúng sản phẩm cho da') + ' | Hada Labo';
    document.documentElement.style.overflow = s.dr || s.sr ? 'hidden' : ''; const at = s.pg + '|' + (s.view || ''); if (this.at !== undefined && at !== this.at && !this.held) { const e = document.getElementById('app'); e.classList.remove('rise'); void e.offsetWidth; e.classList.add('rise'); } this.at = at; if (s.dr && !this.wasDr) { this.ret = document.activeElement; const x = document.getElementById('dr-x'); if (x) x.focus(); } if (!s.dr && this.wasDr && this.ret && this.ret.isConnected) this.ret.focus({ preventScroll: true }); this.wasDr = s.dr;
    if ((s.view || '') !== (this.wasView || '')) { this.wasView = s.view; if (s.view) this.track('view_item', { id: s.view }); }
    if (s.reb && s.reb !== this.wasReb) { this.wasReb = s.reb; this.track('reminder_return', { id: s.reb }); }
    TOUCH.sync(); const tt = this.totals(), full = tt.sub > 0 && tt.sub - tt.off >= FREE, bn = s.pg === 'build' ? new Set(BROW.map(([k]) => s.bp[k]).filter(Boolean)).size >= 3 : null;
    if (full && this.wasFull === false) setTimeout(() => this.splash(['#gio .drop', '.drawer .drop', '.panel .drop']), this.flown > Date.now() ? this.flown - Date.now() + 350 : 350); this.wasFull = full;
    if (bn && this.wasB === false) setTimeout(() => this.splash(['.bsum .drop']), 350); this.wasB = bn;
    const n = s.msgs.length; if (s.ch && n !== this.wasN) { const b = document.getElementById('ch-b'); if (b) { const l = b.querySelectorAll('.say, .me'), e = l[l.length - 1]; b.scrollTop = e && e.offsetHeight > b.clientHeight - 90 ? e.offsetTop - b.offsetTop - 12 : b.scrollHeight; } } this.wasN = s.ch ? n : -1;
    if (s.view !== this.wasV) { this.wasV = s.view; clearTimeout(this.nt); if (s.view && !s.hush) this.nt = setTimeout(() => { if (this.state.view && !this.state.ch && !this.state.dr && !this.state.hush) this.setState({ nudge: true }); }, 25000); }
  }
  eta() { const d = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return ['chủ nhật', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'][x.getDay()] + ' ' + String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'); }; return 'Dự kiến nhận từ ' + d(ETA[0]) + ' đến ' + d(ETA[1]) + '.'; }
  top(id) { setTimeout(() => { const e = document.getElementById(id); if (e) e.scrollIntoView(); }, 40); }
  money(k) { return k ? (k >= 1000 ? Math.floor(k / 1000) + '.' + String(k % 1000).padStart(3, '0') : String(k)) + '.000 ₫' : 'Chưa có giá'; }
  when(p) {
    if (p.step === 0) return 'Buổi tối, bước đầu tiên';
    if (p.step === 5 || p.id === 'kem-sang') return 'Buổi sáng, bước cuối';
    if (p.step === 6) return 'Buổi tối, sau nước dưỡng';
    if (p.id === 'gel-sang' || p.id === 'kem-lao') return 'Buổi tối, bước cuối';
    if (p.id === 'se-lao') return 'Buổi tối khi mới dùng, sau nước dưỡng';
    return { 1: 'Sáng và tối, làm sạch', 2: 'Sáng và tối, sau rửa mặt', 3: 'Sáng và tối, sau nước dưỡng', 4: 'Sáng và tối, bước khóa ẩm', 7: 'Sáng và tối, đủ ba bước' }[p.step];
  }
  skl() { const k = this.state.skin; return { kho: SKIN[0][2], dau: SKIN[1][2], mun: MUNL }[k] || CAT.filter((p) => /nhạy cảm/.test(p.fit) && !CHK[6][1].test(p.inci || '')).map((p) => p.id); }
  card(id) {
    const p = D[id], lz = p.lz ? 'https://www.lazada.vn/products/i' + p.lz + '.html' : 'https://www.lazada.vn/shop/hada-labo/';
    return { ...p, spU: SHOPEE(p), spS: p.sh ? 'Mua trên Shopee' : 'Tìm trên Shopee', spGo: () => this.track('shopee_click', { id }), mine: this.state.prof && this.skl().includes(id), mineT: { kho: 'Hợp da khô của bạn', dau: 'Hợp da dầu của bạn', mun: 'Hợp da mụn của bạn' }[this.state.skin] || 'Hợp da nhạy cảm của bạn', yes: !!p.price, p1: p.points[0].split(', bản nâng')[0], starT: p.rv ? '★ ' + this.avg(p.rv) : 'Chưa có đánh giá', starN: p.rv ? '(' + NUMV(p.rv.n) + ')' : '', stepT: STEPN[p.step] || '', sizes: [], img: p.src, img2: ((p.gal || []).find((g) => g[0] === 'k') || (p.gal || [])[0] || [])[1] || '', tint: TINT[p.need], priceT: this.money(p.price), long: p.name + ', ' + p.size,
      meta: p.size + (p.rv ? ', ' + this.avg(p.rv) + '/5 từ ' + NUMV(p.rv.n) + ' đánh giá' : ''), line: this.line(p)[0], lineC: this.line(p)[1], when: this.when(p),
      lzU: lz, no: !p.price, addL: p.price ? 'Thêm vào giỏ' : 'Chưa mở bán', addBg: p.price ? 'var(--brand)' : 'var(--ink-off)', add: () => this.add([id]),
      open: () => { this.grab(id); this.setState({ pg: '', from: this.state.pg || (this.state.view ? this.state.from : ''), toast: '', qty: 1, view: id, vid: '', shot: 0, zoom: '', spin: 0, adv: -1, lid: false, tn: 0 }); this.morph(id); } };
  }
  look(on) { return { on, bg: on ? 'var(--brand)' : 'var(--white)', fg: on ? 'var(--white)' : 'var(--ink)', bd: on ? 'var(--brand)' : 'var(--field)' }; }
  opts(list, key, extra) { return list.map(([id, label]) => ({ id, label, ...this.look(this.state[key] === id), pick: () => { if (key === 'skin') SV('skin', id); if (QZ.includes(key)) this.quizStep(key); if (key === 'gap') this.remN = 0; this.setState({ [key]: id, copied: false, ...(extra || {}) }); } })); }
  /* Đo giải pháp 2: bắt đầu khi chọn câu đầu tiên, làm xong khi đã chạm cả bốn câu hoặc thêm bộ gợi ý vào giỏ */
  quizStep(key) { const q = this.qz || (this.qz = new Set()); if (!q.size) this.track('quiz_start'); q.add(key); if (key === 'all') QZ.forEach((x) => q.add(x)); if (QZ.every((x) => q.has(x)) && !this.qzOk) { this.qzOk = true; this.track('quiz_complete'); } }
  result() {
    const s = this.state, k = s.skin, need = s.need, dau = k === 'dau', nd = dau ? 'nd-dau' : 'nd-kho', mini = dau ? 'nd-dau100' : 'nd-kho100';
    /* Bốn nhóm da, mỗi nhóm chỉ gồm món hãng ghi hợp nhóm đó hoặc hợp mọi loại da. Thứ tự trong danh sách là thứ tự ưu tiên */
    const kem = dau ? 'gel-mun' : 'kem-am', rl = dau || s.preg ? 'rm-am' : 'rm-lao';
    const LIST = {
      da: {
        am: [[nd, 'rm-am', kem, mini, 'tt-am'], [nd, 'rm-am', kem, 'se-am', 'tt-am'], ['tt-am', 'rm-am', nd, 'se-am', kem]],
        sang: [['nd-sang', 'kem-sang', 'rm-sang', mini, 'tt-sang'], ['se-sang', 'rm-sang', nd, 'kem-sang', 'tt-sang'], ROUTE.sang],
        lao: [dau ? [mini, 'rm-am', nd, kem, 'tt-am'] : ['nd-lao', 'kem-lao', rl, mini, 'tt-am'], ['se-lao', rl, nd, mini, kem, 'tt-am'], ['tt-am', rl, nd, 'se-lao', kem]] },
      mun: {
        am: [['nd-mun', 'gel-mun', 'rm-mun', 'tt-mun'], ['nd-mun', 'gel-mun', 'rm-mun', 'se-mun', 'tt-mun'], ROUTE.mun],
        sang: [['gel-mun', 'nd-mun', 'rm-mun', 'tt-mun'], ['se-mun', 'rm-mun', 'gel-mun', 'nd-mun', 'tt-mun'], ROUTE.mun] },
      nhay: {
        am: [['kem-am', 'rm-gel', 'tt-am'], ['kem-am', 'rm-gel', 'se-am', 'tt-am'], ['tt-am', 'rm-gel', 'se-am', 'kem-am']],
        sang: [['kem-am', 'rm-gel', 'tt-am'], ['se-sang', 'kem-am', 'rm-gel', 'tt-am'], ['tt-am', 'rm-gel', 'se-sang', 'kem-am']] } };
    LIST.mun.lao = LIST.mun.am; LIST.nhay.lao = LIST.nhay.am;
    const skip = { none: [], rm: [1], nd: [2, 4], se: [3] }[s.own], set = LIST[LIST[k] ? k : 'da'][need][s.bud - 1].filter((id) => !skip.includes(D[id].step) && !(s.preg && RET.includes(id)));
    /* hai mức đầu: chọn bộ 2 đến 3 món, mỗi bước một món, vừa ngân sách, ưu tiên món đứng trước trong danh sách */
    let got = set; if (s.bud < 3) {
      const max = s.bud === 1 ? 350 : 700; let best = -1; got = [];
      for (let m = 1; m < 1 << set.length; m++) { const l = set.filter((_, n) => m >> n & 1), sum = l.reduce((a, id) => a + D[id].price, 0); if (l.length > 3 || sum > max || new Set(l.map((id) => D[id].step)).size < l.length) continue; const v = (l.length > 1 ? 100 : 0) + l.reduce((a, id) => a + set.length - set.indexOf(id), 0); if (v > best) { best = v; got = l; } }
    }
    got = got.slice();
    got.sort((a, b) => D[a].step - D[b].step);
    const why = {
      da: { am: 'Da thiếu nước cần làm sạch dịu nhẹ rồi cấp ẩm ngay.', sang: 'Ưu tiên món có hoạt chất làm mờ thâm, sau đó đến làm sạch và cấp ẩm.', lao: got.some((x) => RET.includes(x)) ? 'Ưu tiên món có Retinol và Niacinamide, đi cùng cấp ẩm để giảm khô. Không xếp chồng nhiều món Retinol.' : s.preg ? 'Đã bỏ các món Retinol. Còn lại là làm sạch và cấp ẩm, hãy hỏi bác sĩ nếu muốn thêm món chống lão hóa.' : 'Mức này chưa đủ cho serum Retinol, nên bắt đầu từ làm sạch và cấp ẩm.' },
      mun: { am: 'Dòng riêng cho da mụn, ưu tiên bù nước mà không bí da.', sang: 'Dòng riêng cho da mụn, ưu tiên món có Tranexamic Acid cho vết thâm.', lao: 'Hãng không có món vừa cho da mụn vừa cho nếp nhăn. Nên ổn định da mụn trước, đây là các món dành cho da mụn.' },
      nhay: { am: 'Da nhạy cảm cần làm sạch dịu rồi khóa ẩm. Đã tránh các món có menthol và camphor.', sang: got.includes('se-sang') ? 'Làm dịu trước, rồi thêm một món mờ thâm. Hãy thử serum ở vùng da nhỏ trước khi dùng cả mặt.' : 'Mức này chưa đủ cho serum mờ thâm. Nên làm dịu và khóa ẩm cho da trước.', lao: 'Retinol dễ gây kích ứng nên chưa gợi ý khi da đang nhạy cảm. Làm dịu và khóa ẩm trước, muốn dùng Retinol thì hỏi bác sĩ da liễu.' } }[LIST[k] ? k : 'da'][need];
    /* Lý do lấy điểm của món liên quan nhất tới điều khách muốn cải thiện */
    const KEY = { am: /HA\b|Hyaluronic|Squalane|ẩm|khô(?!ng)|làm dịu/, sang: /Tranexamic|vitamin C|Niacinamide/i, lao: /Retinol|Niacinamide|Ceramide|Collagen/ }[need], pt = (p) => p.points.find((x) => KEY.test(x)) || p.points[0];
    const low = k === 'mun' && s.bud === 1 && got.every((x) => D[x].step < 2) && got.length ? 'Mức này mới đủ cho phần làm sạch. Nước dưỡng dành cho da mụn giá ' + this.vnd(D['nd-mun'].price * 1000) + ', dùng cùng kem rửa mặt là ' + this.vnd((D['nd-mun'].price + D['rm-mun'].price) * 1000) + '.' : '';
    return { title: 'Cho ' + { kho: 'da thường, khô', dau: 'da dầu', mun: 'da mụn', nhay: 'da nhạy cảm' }[k] + ': ' + got.length + ' món', why, warn: (low ? [low] : []).concat(this.warn(got)), ...this.deal(got), items: got.map((id) => ({ ...this.card(id), whyT: 'Dành cho ' + D[id].fit + '. ' + pt(D[id]) + '.' })) };
  }
  shipLeft(x) { return x >= FREE ? 'Đơn này được miễn phí giao hàng.' : 'Thêm ' + this.vnd(FREE - x) + ' nữa để được miễn phí giao hàng.'; }
  calc(list) {
    const sub = list.reduce((a, [i, n]) => a + D[i].price * 1000 * n, 0), steps = new Set(list.filter(([i, n]) => n > 0 && D[i].step < 7).map(([i]) => D[i].step)).size, off = steps >= 3 ? Math.round(sub * 0.2) : 0;
    return { sub, steps, off, pay: sub - off };
  }
  deal(ids) { const c = this.calc(ids.map((i) => [i, 1])); return { payT: this.vnd(c.pay), saveT: c.off ? 'Giá lẻ ' + this.vnd(c.sub) + ', tiết kiệm ' + this.vnd(c.off) + '.' : c.steps && c.steps < 3 ? 'Thêm ' + (3 - c.steps) + ' bước nữa để giảm 20%.' : '' }; }
  warn(ids) {
    const w = [], r = ids.filter((i) => LEAVE.includes(i)), a = ids.filter((i) => ACID.includes(i)), uv = ids.includes('uv');
    if (this.state.preg && ids.some((i) => RET.includes(i))) w.push('Có món chứa Retinol. Khi mang thai hoặc cho con bú, hãy bỏ món đó và hỏi bác sĩ.');
    if (r.length > 1) w.push('Có ' + r.length + ' món Retinol cùng lúc. Mới dùng thì chỉ nên giữ một món, buổi tối.');
    if (r.length && a.length) w.push('Không dùng Retinol cùng buổi với ' + (a.includes('se-mun') ? 'PHA' : 'AHA') + '. Chia ra các tối khác nhau để đỡ kích ứng.');
    if ((r.length || a.length) && !uv) w.push('Retinol, AHA và PHA cần đi cùng chống nắng ban ngày.');
    if (this.state.prof && ['mun', 'nhay'].includes(this.state.skin) && ids.some((i) => CHK[6][1].test(D[i].inci || ''))) w.push('Có món chứa menthol hoặc camphor. Da nhạy cảm nên thử ở vùng nhỏ trước.');
    return w;
  }
  builder() {
    const s = this.state, ids = BROW.map(([k]) => s.bp[k]).filter((i) => i && !(s.preg && RET.includes(i)));
    return { rows: BROW.map(([k, t, sub]) => ({ t, sy: '#sy-' + ['trangdiem', 'rua', 'giot', 'phantu', 'kem', 'nang', 'dapmat', 'bay'][k], s: sub, items: CAT.filter((p) => p.step === k && p.price && !(s.preg && RET.includes(p.id))).map((p) => { const on = s.bp[k] === p.id; return { ...this.card(p.id), on, bd: on ? 'var(--brand)' : 'var(--line-soft)', bg: on ? 'var(--sky)' : 'var(--white)', pick: () => this.setState((q) => ({ bp: { ...q.bp, [k]: on ? '' : p.id } })) }; }) })),
      dy: (46 - 42 * Math.min(1, new Set(ids.map((i) => D[i].step)).size / 3)).toFixed(1), hint: ids.length >= 3 ? 'Đầy giọt rồi, cả đơn giảm 20%.' : 'Còn ' + (3 - ids.length) + ' bước nữa là đầy giọt.', pics: ids.map((i) => D[i].src), title: ids.length ? 'Chu trình ' + ids.length + ' bước' : 'Chưa chọn món nào', lines: ids.map((i) => this.card(i)), ...this.deal(ids), warn: this.warn(ids), none: !ids.length, btn: ids.length ? 'var(--brand)' : 'var(--ink-off)', add: () => this.add(ids) };
  }
  facts(p) { return CHK.map(([k, r]) => { const y = r.test(p.inci || ''); return { k, v: y ? 'Có' : 'Không thấy', c: y ? 'var(--warn)' : 'var(--ink)' }; }); }
  guide() {
    const s = this.state, g = GUIDE[s.gd], sum = g.steps.reduce((a, x) => a + D[x[0]].price, 0);
    return { ...g, steps: g.steps.map(([i, head, tip]) => ({ ...this.card(i), head, tip })), ...this.deal(g.steps.map((x) => x[0])), shipT: this.calc(g.steps.map((x) => [x[0], 1])).pay >= FREE ? 'Đủ mức miễn phí giao hàng.' : 'Phí giao hàng ' + this.vnd(SHIP) + '.', addAll: () => this.add(g.steps.map((x) => x[0])) };
  }
  heroes() {
    const s = this.state, [pal, id, line, h, , c1, c2] = HEROES[s.hl], p = this.card(id);
    return { ...p, pal, line, h, c1, c2, real: REAL3D, still: 'images/scenes/hero-' + pal + '.jpg', alt: p.name + ' ' + line + ' đứng trên mặt nước', buy: p.price ? 'Thêm vào giỏ, ' + p.priceT : 'Chưa mở bán',
      opts: HEROES.map(([k, , t, , c], i) => ({ t, c, on: i === s.hl, go: () => { this.setState({ hl: i }); this.track('select_line', { line: k }); } })) };
  }
  grid(ids) {
    const seen = {};
    return ids.filter((i) => { const g = VARS.findIndex((v) => v.includes(i)); if (g < 0) return true; if (seen[g]) return false; seen[g] = 1; return true; }).map((i) => {
      const v = VARS.find((x) => x.includes(i)), in_ = v ? v.filter((x) => ids.includes(x)) : [i], id = in_.includes(this.state.pv[v && v[0]]) ? this.state.pv[v[0]] : i;
      return { ...this.card(id), sizes: in_.map((x) => ({ t: (x.startsWith('rf') ? 'Refill ' : '') + D[x].size, on: x === id, bd: x === id ? 'var(--brand)' : 'var(--line)', bg: x === id ? 'var(--sky)' : 'var(--white)', pick: () => { if (v) this.setState((q) => ({ pv: { ...q.pv, [v[0]]: x } })); } })) }; });
  }
  avg(v) { return (v.s.reduce((a, c, i) => a + c * (5 - i), 0) / v.s.reduce((a, c) => a + c, 0)).toFixed(2).replace('.', ','); }
  line(p) { return LINEX[p.id] || (p.step === 6 ? ['Premium Serum Mask', (LINE[p.need] || LINE.am)[1]] : p.step === 0 ? ['Micellar Water', (LINE[TAG[p.id]] || LINE.am)[1]] : LINE[p.need] || LINE.am); }
  view3(cur) {
    const s = this.state, f = ((s.spin % 36) + 36) % 36, a = f * Math.PI / 18, pts = cur.points;
    const go = (i) => () => this.setState({ shot: 0, lid: false, tn: s.tn + 1, adv: i, spin: [cur.geo[0][3] ? 3 : 4, cur.geo[0][3] ? 33 : 32, 0][i], zoom: '' });
    const at = (i) => { const [x, y, z, flat] = cur.geo[i], px = x * Math.cos(a) + z * Math.sin(a), pz = z * Math.cos(a) - x * Math.sin(a); const see = flat ? Math.cos(a) > 0.25 : pz > 0.12 * Math.hypot(x, z);
      return { n: i + 1, x: (50 + px / 1.84 * 100).toFixed(1) + '%', y: (50 - (y * 0.991 - pz * 0.131) / 2.3 * 100).toFixed(1) + '%', op: see ? 1 : 0, pe: see ? 'auto' : 'none', bg: s.adv === i ? 'var(--ink)' : 'var(--brand)', aria: 'Ưu điểm ' + (i + 1) + ': ' + pts[i], pick: go(i) }; };
    const kind = LIDS[cur.id], face = s.adv >= 0 ? (cur.geo[s.adv][3] ? 0 : -Math.atan2(cur.geo[s.adv][0], cur.geo[s.adv][2])) : 0;
    return { real: REAL3D && s.shot === 0, flat: !REAL3D && s.shot === 0, off: s.shot !== 0, f, label: 'Mô hình 3D ' + cur.name + '. Dùng phím mũi tên để xoay.', turn: s.tn ? face.toFixed(3) + '/' + s.tn : '', lid: s.lid ? '1' : '0', lidOn: s.lid, canLid: !!kind, lidL: s.lid ? 'Đóng nắp' : kind === 2 ? 'Rút ống nhỏ giọt' : 'Mở nắp', togLid: () => this.setState({ lid: !s.lid, adv: -1 }),
      near: () => window.HL3 && HL3.zoom(1.35), far: () => window.HL3 && HL3.zoom(1 / 1.35), note: kind ? 'Mặt sau chưa có ảnh nên để trống, phần bên trong là hình minh họa.' : 'Dựng từ ảnh mặt trước của hãng, mặt sau chưa có ảnh nên để trống.',
      hots: pts.slice(0, 3).map((t, i) => ({ n: i + 1, p: cur.geo[i].map((v, j) => j === 1 && v === 0.1 ? -0.02 : v).join(','), bg: s.adv === i ? 'var(--ink)' : 'var(--brand)', aria: 'Ưu điểm ' + (i + 1) + ': ' + t, pick: go(i) })), tx: (-(f % 6) * 100 / 6).toFixed(4) + '%', ty: (-Math.floor(f / 6) * 100 / 6).toFixed(4) + '%', alt: 'Mô hình 3D ' + cur.name + ', góc ' + f * 10 + ' độ',
      dots: pts.slice(0, 3).map((_, i) => at(i)), adv: pts.slice(0, 3).map((t, i) => ({ t, n: i + 1, sel: s.adv === i, bd: s.adv === i ? 'var(--brand)' : 'var(--line-soft)', bgc: s.adv === i ? 'var(--sky)' : 'var(--white)', bg: s.adv === i ? 'var(--ink)' : 'var(--brand)', pick: go(i) })),
      slide: (e) => this.setState({ spin: Number(e.target.value) }),
      down: (e) => { if (e.target.closest && e.target.closest('button')) return; const el = e.currentTarget; this.drag = { x: e.clientX, f, w: el.getBoundingClientRect().width || 400 }; try { el.setPointerCapture(e.pointerId); } catch (_) {} },
      move: (e) => { const d = this.drag; if (!d) return; const n = d.f + Math.round((e.clientX - d.x) / d.w * 30); if (n !== this.state.spin) this.setState({ spin: n, adv: -1 }); },
      up: () => { this.drag = null; } };
  }
  reviews(cur) {
    const v = cur.rv; if (!v) return { has: false, none: true, bars: [], good: [], bad: [] };
    const t = v.s.reduce((a, c) => a + c, 0), few = v.tn < 20, hit = (l) => l.map(([k, n]) => ({ t: k, n: n + ' lượt' })), G = few ? [] : hit(v.h), B = hit(v.l), two = G.length > 0 && B.length > 0,
      gn = few ? 'Mới có ' + v.tn + ' đánh giá có lời, chưa đủ để thống kê điểm hay được khen.' : 'Đếm từ khóa trong ' + v.tn + ' đánh giá có lời hiển thị đầu tiên.', bn = !v.ln ? 'Chưa có đánh giá 1 đến 3 sao nào kèm lời.' : B.length ? 'Đếm từ khóa trong ' + v.ln + ' đánh giá 1 đến 3 sao có lời.' : 'Có ' + v.ln + ' đánh giá 1 đến 3 sao kèm lời, chưa rút ra được điểm chê cụ thể.';
    return { has: true, none: false, avg: this.avg(v), total: NUMV(v.n) + ' đánh giá trên Lazada, ' + NUMV(v.m) + ' có ảnh hoặc video', bars: v.s.map((c, i) => ({ k: (5 - i) + ' sao', n: NUMV(c), w: Math.max(c ? 1 : 0, c / t * 100).toFixed(1) + '%' })),
      two, one: !two, cls: two ? 'rvg' : 'rvg rvg-1', good: G, bad: B, goodNote: gn, badNote: bn, oneT: G.length ? 'Hay được khen' : B.length ? 'Hay bị chê' : 'Còn ít đánh giá', oneL: G.length ? G : B, oneN: (B.length ? [bn, gn] : [gn, bn]).map((v) => ({ v })) };
  }
  pass(p, skip) { const fs = this.state.fs; return FACET.every(([k, , o]) => k === skip || !fs[k].length || o.some(([v, , t]) => fs[k].includes(v) && t(p))); }
  vnd(n) { return NUMV(n) + ' ₫'; }
  track(name, data) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: name, ...(data || {}) }); } catch (e) {} this.setState((s) => { const ev = { ...s.ev, [name]: (s.ev[name] || 0) + 1 }; SV('ev', ev); return { ev }; }); }
  setCart(f) { this.setState((s) => { const c = { ...s.cart }; f(c); Object.keys(c).forEach((k) => { if (!(c[k] > 0) || !D[k]) delete c[k]; else c[k] = Math.min(c[k], 20); }); SV('cart', c); return { cart: c }; }); }
  add(ids, n, quiet) { const ok = ids.filter((i) => D[i].price); if (!ok.length) return; const wait = this.fly(); const now = this.calc([...Object.keys(this.state.cart).filter((i) => D[i]).map((i) => [i, this.state.cart[i]]), ...ok.map((i) => [i, n || 1])]).pay; this.setCart((c) => ok.forEach((i) => { c[i] = (c[i] || 0) + (n || 1); })); this.track('add_to_cart', { items: ok });
    if (quiet) return; if (this.state.pg !== 'shop' && this.state.pg !== 'cart') { const show = () => this.setState({ dr: true, toast: '' }); if (wait) setTimeout(show, wait); else show(); return; } this.setState({ toast: (ok.length > 1 ? 'Đã thêm ' + ok.length + ' món. ' : 'Đã thêm vào giỏ. ') + this.shipLeft(now) }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 4000); }
  /* ----- Ảnh sản phẩm bay giữa danh sách và trang chi tiết ----- */
  calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  /* khung thật của chai trong thẻ ảnh object-fit: contain */
  inner(i) { const r = i.getBoundingClientRect(), c = getComputedStyle(i), l = parseFloat(c.paddingLeft) || 0, w = r.width - 2 * l, h = r.height - 2 * l, k = Math.min(w / (i.naturalWidth || 1), h / (i.naturalHeight || 1)), a = i.naturalWidth * k, b = i.naturalHeight * k; return { left: r.left + (r.width - a) / 2, top: r.top + (r.height - b) / 2, width: a, height: b }; }
  pic(root, id) { return [...root.querySelectorAll('img')].find((i) => i.src.endsWith('/products/' + id + '.webp') && i.getBoundingClientRect().width > 20 && i.naturalWidth); }
  grab(id) {
    this.held = null; const e = window.event; let n = e && e.target && e.target.closest ? e.target.closest('button') : null; if (!n || this.calm()) return;
    for (let k = 0; n && k < 4; k++, n = n.parentElement) { const i = n.id === 'app' ? null : this.pic(n, id); if (i) { const box = i.parentElement.getBoundingClientRect(); this.held = { id, src: i.src, a: this.inner(i), b: box, bg: getComputedStyle(i.parentElement).backgroundColor }; return; } }
  }
  /* bay từ khung a (chai) và b (nền) tới a2, b2 */
  carry(f, a2, b2, bg2, done, soft) {
    const mk = (t, css) => { const d = document.createElement(t); d.className = 'carry'; d.style.cssText = css; document.body.append(d); return d; }, px = (r) => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }), o = { duration: 460, easing: 'cubic-bezier(.3,.75,.2,1)', fill: 'forwards' };
    const p = mk('div', ''), i = mk('img', ''); i.src = f.src; i.alt = ''; p.animate([{ ...px(f.b), backgroundColor: f.bg, borderRadius: '20px' }, { ...px(b2), backgroundColor: bg2, borderRadius: '24px' }], o); i.animate([px(f.a), px(a2)], o).onfinish = () => { done(); requestAnimationFrame(() => { p.remove(); if (soft) i.animate([{ opacity: 1 }, { opacity: 1, offset: .4 }, { opacity: 0 }], 520).onfinish = () => i.remove(); else i.remove(); }); };
  }
  morph(id) {
    const f = this.held; if (!f) { this.top('dau'); return; }
    queueMicrotask(() => { scrollTo({ top: 0, behavior: 'instant' }); this.held = null; const st = document.querySelector('.stage'), ph = st && st.querySelector('.stage-ph'); if (!ph) return; st.classList.add('wait'); let went = false;
      const go = () => { if (went) return; went = true; if (!ph.isConnected || !ph.naturalWidth) { st.classList.remove('wait'); return; } this.carry(f, this.inner(ph), st.getBoundingClientRect(), getComputedStyle(st).backgroundColor, () => st.classList.remove('wait'), true); }; if (ph.complete && ph.naturalWidth) go(); else { ph.onload = go; setTimeout(go, 250); } });
  }
  /* quay lại: chai bay về đúng chỗ cũ trong danh sách */
  home(g) {
    const i = this.pic(document.getElementById('app'), g.id); if (!i || this.calm()) return; const r = i.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight) return; const p = i.parentElement; p.style.visibility = 'hidden';
    this.carry(g, this.inner(i), p.getBoundingClientRect(), getComputedStyle(p).backgroundColor, () => { p.style.visibility = ''; });
  }
  /* giọt đầy: sóng sánh, một vòng gợn và vài giọt nhỏ bắn lên */
  splash(list) {
    if (this.calm()) return; if (document.querySelector('.drawer')) list = ['.drawer .drop']; list.forEach((q) => document.querySelectorAll(q).forEach((d) => { const r = d.getBoundingClientRect(); if (!r.width) return; const x = r.left + r.width / 2, y = r.top + r.height * .62;
      d.animate([{ transform: 'none' }, { transform: 'scale(1.2,.84)', offset: .18 }, { transform: 'scale(.9,1.14) translateY(-4px)', offset: .4 }, { transform: 'scale(1.07,.95)', offset: .62 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
      const put = (cls, kf, o) => { const e = document.createElement('i'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); e.animate(kf, { fill: 'both', ...o }).onfinish = () => e.remove(); }, s = r.width / 40;
      [0, 220].forEach((t) => put('ripp', [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .9 }, { transform: `translate(-50%,-50%) scale(${2.1 * s})`, opacity: 0 }], { duration: 1000, delay: t, easing: 'cubic-bezier(.1,.6,.3,1)' }));
      for (let k = 0; k < 6; k++) { const a = -Math.PI * (.14 + k * .144), l = (30 + (k % 3) * 9) * s, dx = Math.cos(a) * l, dy = Math.sin(a) * l; put('bead', [{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: .5, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx * 1.35}px),calc(-50% + ${dy * .2 + 14}px)) scale(.5)`, opacity: 0 }], { duration: 760, delay: 90, easing: 'cubic-bezier(.2,.7,.4,1)' }); } }));
  }
  /* Giọt nước rơi từ nút vừa bấm vào giỏ */
  fly() {
    const e = window.event, b = document.getElementById('gio'), t = e && e.target && e.target.closest ? e.target.closest('button') : null; if (!t || !b || !t.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    const a = t.getBoundingClientRect(), z = b.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2, dx = z.left + 24 - x, dy = z.top + z.height / 2 - y, d = document.createElement('i'); d.className = 'flyd'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d);
    d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.15)', opacity: 1, offset: .22 }, { transform: `translate(calc(-50% + ${dx * .55}px),calc(-50% + ${dy * .75 - 40}px)) scale(1)`, offset: .62 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.45)`, opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.45,.05,.4,1)' }).onfinish = () => { d.remove(); b.classList.remove('plop'); void b.offsetWidth; b.classList.add('plop'); };
    this.flown = Date.now() + 640; return 640;
  }
  go(pg) { this.setState({ pg, toast: '', dr: false, bk: false, ...(pg !== 'build' && this.state.ch && innerWidth < 960 ? { ch: false } : {}) }); this.top('dau'); }
  totals() { const s = this.state, sub = Object.keys(s.cart).reduce((a, i) => a + D[i].price * 1000 * s.cart[i], 0), vc = s.vc.trim().toUpperCase(), late = vc === RE.code, rate = vc === 'DOAN10' ? .1 : late && (s.reb || s.ord.length) ? RE.rate : 0, code = rate > 0, c3 = this.calc(Object.keys(s.cart).map((i) => [i, s.cart[i]])), set3 = c3.off > 0, off = set3 ? c3.off : code ? Math.round(sub * rate) : 0, ship = sub - off >= FREE || !sub ? 0 : SHIP; return { sub, off, ship, code, late, vc, set3, steps: c3.steps, total: sub - off + ship }; }
  saveOrd(f) { this.setState((s) => { const ord = f(s.ord); SV('ord', ord); return { ord }; }); }
  place() {
    const s = this.state, F = s.form, bad = {}, ph = F.phone.replace(/[\s.-]/g, '');
    if (!/^(0|\+84)\d{9}$/.test(ph)) bad.phone = 'Số điện thoại cần 10 số, bắt đầu bằng 0.';
    if (F.name.trim().length < 2) bad.name = 'Nhập họ và tên người nhận.';
    if (F.addr.trim().length < 5) bad.addr = 'Nhập số nhà, đường và phường xã.';
    if (F.city.trim().length < 2) bad.city = 'Nhập tỉnh hoặc thành phố.';
    this.setState({ bad }); const first = Object.keys(bad)[0];
    if (first) { setTimeout(() => { const e = document.getElementById('f-' + first); if (e) e.focus(); }, 40); return; }
    if (!Object.keys(s.cart).length) return this.go('cart');
    const t = this.totals(), d = new Date(), two = (x) => String(x).padStart(2, '0');
    const o = { id: 'HL' + String(d.getFullYear()).slice(2) + two(d.getMonth() + 1) + two(d.getDate()) + '-' + String(Math.floor(1000 + Math.random() * 9000)), day: two(d.getDate()) + '/' + two(d.getMonth() + 1) + '/' + d.getFullYear(), name: F.name.trim(), phone: ph, to: F.addr.trim() + ', ' + F.city.trim() + (F.note.trim() ? ' (' + F.note.trim() + ')' : ''), pay: s.pay, items: Object.entries(s.cart), total: t.total, st: 0, paid: 0, gift: s.gift ? s.gmsg.trim() : '', eta: this.eta() };
    this.saveOrd((l) => [o].concat(l)); this.track('demo_purchase', { demo_id: o.id, demo_total: t.total }); this.setCart((c) => Object.keys(c).forEach((k) => { c[k] = 0; })); this.setState({ vc: '', reb: '', gift: false, gmsg: '', bad2: false }); this.go(s.pay === 'vi' || s.pay === 'the' ? 'gate' : 'done');
  }
  shop(cur) {
    const s = this.state, ids = Object.keys(s.cart).filter((i) => D[i]), t = this.totals(), n = ids.reduce((a, i) => a + s.cart[i], 0);
    const steps = ids.map((i) => D[i].step), need = ids.length && ROUTE[D[ids[0]].need] ? D[ids[0]].need : 'am', miss = steps.includes(7) ? null : ROUTE[need].find((i) => !steps.includes(D[i].step) && D[i].price), sg = miss ? this.card(miss) : null;
    const pill = (on) => ({ on, bg: on ? 'var(--brand)' : 'var(--white)', fg: on ? 'var(--white)' : 'var(--ink)', bd: on ? 'var(--brand)' : 'var(--field)' });
    const view = (o) => ({ ...o, totalT: this.vnd(o.total), items: o.items.map(([i, q]) => (D[i] ? D[i].name + ', ' + D[i].size : i) + ' × ' + q).join('; '), payT: ({ cod: 'Tiền mặt khi nhận hàng', vi: 'Ví điện tử', the: 'Thẻ' }[o.pay] || 'Quét mã QR') + (o.pay === 'cod' ? '' : o.paid === 2 ? ', đã trả' : o.paid === 1 ? ', khách báo đã chuyển' : ', chưa trả'), payN: PAYN[o.pay] || PAYN.qr, canc: o.st < 0, canCancel: o.st === 0, cancel: () => this.saveOrd((l) => l.map((x) => x.id === o.id ? { ...x, st: -1 } : x)),
      steps: STS.map((x, i) => ({ t: x, w: i === o.st ? 700 : 400, c: i <= o.st ? 'var(--ink)' : 'var(--ink-off)', bg: i <= o.st ? 'var(--brand)' : 'var(--line-soft)' })), sts: STS.concat(['Đã hủy']).map((x, i) => { const v = i === 4 ? -1 : i; return { t: x, ...pill(o.st === v), pick: () => this.saveOrd((l) => l.map((y) => y.id === o.id ? { ...y, st: v } : y)) }; }),
      rate: o.st !== 3 ? [] : o.items.filter(([i]) => D[i] && !s.rev.some((q) => q.o === o.id && q.p === i)).map(([i]) => { const k = o.id + i, d = s.draft[k] || { n: 0, skin: '', v: '' }, up = (x) => this.setState((q) => ({ draft: { ...q.draft, [k]: { ...(q.draft[k] || { n: 0, skin: '', v: '' }), ...x } } }));
        return { pic: d.pic || '', file: (e) => { const fl = e.target.files && e.target.files[0]; if (!fl) return; const im = new Image(), u = URL.createObjectURL(fl); im.onload = () => { const z = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * z); c.height = Math.round(im.height * z); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); up({ pic: c.toDataURL('image/jpeg', 0.7) }); }; im.onerror = () => { this.setState({ toast: 'Không đọc được ảnh này' }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 3000); }; im.src = u; }, name: D[i].name, v: d.v, set: (e) => up({ v: e.target.value }), stars: [1, 2, 3, 4, 5].map((z) => ({ n: z, ...pill(d.n === z), pick: () => up({ n: z }) })), skins: ['Da khô', 'Da dầu', 'Da hỗn hợp', 'Da nhạy cảm'].map((z) => ({ t: z, ...pill(d.skin === z), pick: () => up({ skin: z }) })),
          send: () => { if (!d.n || !d.skin) { this.setState({ toast: 'Chọn số sao và loại da trước' }); clearTimeout(this.tt); this.tt = setTimeout(() => this.setState({ toast: '' }), 3000); return; } this.setState((q) => { const rev = [{ o: o.id, p: i, n: d.n, skin: d.skin, text: d.v.trim(), pic: d.pic || '', day: o.day }].concat(q.rev); SV('rev', rev); return { rev }; }); } }; }) });
    const orders = s.ord.map(view), good = s.ord.filter((o) => o.st >= 0), mx = Math.max(1, ...EVN.map(([k]) => s.ev[k] || 0)), F = {};
    ['name', 'phone', 'addr', 'city', 'note'].forEach((k) => { F[k] = { v: s.form[k], err: s.bad[k] || '', bad: !!s.bad[k], bd: s.bad[k] ? 'var(--error)' : 'var(--field)', set: (e) => { const v = e.target.value; this.setState((q) => ({ form: { ...q.form, [k]: v }, bad: { ...q.bad, [k]: '' } })); } }; });
    return { pCart: s.pg === 'cart', pPay: s.pg === 'pay', pDone: s.pg === 'done', pGate: s.pg === 'gate', pTrack: s.pg === 'track', pAdmin: s.pg === 'admin', cartL: n ? 'Giỏ hàng (' + n + ')' : 'Giỏ hàng', empty: !n, filled: n > 0,
      goCart: () => this.go('cart'), goTrack: () => this.go('track'), goAdmin: () => this.go('admin'), goShop: () => this.goAll(), goPay: () => { this.track('begin_checkout', { value: t.total }); this.go('pay'); },
      lines: ids.map((i) => ({ ...this.card(i), n: s.cart[i], sumT: this.vnd(D[i].price * 1000 * s.cart[i]), up: () => this.setCart((c) => { c[i] += 1; }), dn: () => this.setCart((c) => { c[i] -= 1; }), rm: () => this.setCart((c) => { c[i] = 0; }) })),
      cartWarn: this.warn(ids), sug: sg ? { on: true, ...sg, addq: () => this.add([sg.id], 1, true) } : { on: false },
      sum: { total: this.vnd(t.total), n: n || '', dy: (46 - 42 * Math.min(1, n ? Math.max(.12, (t.sub - t.off) / FREE) : 0)).toFixed(1), offOn: t.off > 0, offT: this.vnd(t.off), rows: [{ k: n + ' món', v: this.vnd(t.sub) }].concat(t.off ? [{ k: t.set3 ? 'Mua từ 3 bước, giảm 20%' : 'Mã ' + t.vc, v: '−' + this.vnd(t.off) }] : []).concat([{ k: 'Phí giao hàng', v: t.ship ? this.vnd(t.ship) : 'Miễn phí' }]), deal: t.set3 ? 'Đã giảm 20% cho cả đơn.' : t.steps ? 'Thêm ' + (3 - t.steps) + ' bước chăm da khác nữa, cả đơn giảm 20%.' : '', hint: this.shipLeft(t.sub - t.off), pct: String(Math.min(100, Math.round((t.sub - t.off) / FREE * 100))), barC: t.ship ? 'var(--brand)' : 'var(--care)' },
      f: F, pays: PAYS.map(([k, a, b, tag]) => ({ t: a, d: b, tag, [k]: true, on: s.pay === k, pick: () => { this.setState({ pay: k }); this.track('add_payment_info', { payment_type: k }); } })), eta: this.eta(), tinh: TINH.map((v) => ({ v })), placeS: { qr: 'Đặt và quét mã', cod: 'Đặt thử', vi: 'Đặt và mở ví', the: 'Đặt và trả thẻ' }[s.pay],
      again: s.ord[0] && !s.form.addr ? { on: true, t: 'Dùng địa chỉ lần trước', use: () => { const o = s.ord[0], m = o.to.replace(/ \(.*\)$/, ''), i = m.lastIndexOf(', '); this.setState((q) => ({ bad: {}, form: { ...q.form, name: o.name, phone: o.phone, addr: m.slice(0, i), city: m.slice(i + 2) } })); } } : { on: false },
      gift: { on: s.gift, v: s.gmsg, tog: () => this.setState({ gift: !s.gift }), set: (e) => this.setState({ gmsg: e.target.value }) },
      dr: { on: s.dr, t: 'Giỏ thử', open: () => this.setState({ dr: true, bk: false }), off: () => this.setState({ dr: false }), start: () => { this.setState({ dr: false, pg: '', view: null }); this.top('hom-nay'); } },
      back: { on: s.bk && n > 0 && !s.pg && !s.view, t: 'Giỏ của bạn vẫn còn đây, ' + n + ' món.', go: () => this.go('pay'), off: () => this.setState({ bk: false }) },
      ...this.after(), ...this.along(),
      vc: { v: s.vc, set: (e) => this.setState({ vc: e.target.value }), msg: !s.vc.trim() ? '' : t.code ? (t.set3 ? 'Đơn đã giảm 20%, không cộng thêm mã.' : t.late ? 'Đã giảm 15% cho khách mua lại.' : 'Đã giảm 10%.') : t.late ? 'Mã này dành cho khách đã mua hoặc mở từ lịch nhắc.' : 'Mã này không dùng được.' }, place: () => this.place(), placeL: { qr: 'Đặt thử và quét mã, ', cod: 'Đặt thử, ', vi: 'Đặt thử và mở ví, ', the: 'Đặt thử và trả thẻ, ' }[s.pay] + this.vnd(t.total),
      orders, noOrd: !orders.length, last: orders[0] || {}, toast: { on: !!s.toast, t: s.toast },
      stats: [{ k: 'Đơn đang có', v: String(good.length) }, { k: 'Doanh thu', v: this.vnd(good.reduce((a, o) => a + o.total, 0)) }, { k: 'Giá trị trung bình mỗi đơn', v: good.length ? this.vnd(Math.round(good.reduce((a, o) => a + o.total, 0) / good.length)) : '0 ₫' }, { k: 'Đơn đã hủy', v: String(s.ord.length - good.length) }],
      gps: [['1. Bấm sang Shopee', 'shopee_click'], ['2. Bấm trắc nghiệm ở đầu trang', 'quiz_cta'], ['2. Bắt đầu trắc nghiệm', 'quiz_start'], ['2. Làm xong trắc nghiệm', 'quiz_complete'], ['2. Thêm bộ gợi ý vào giỏ', 'quiz_add_set'], ['3. Đặt lịch nhắc mua lại', 'reminder_set'], ['3. Quay lại từ lịch nhắc', 'reminder_return']].map(([k, e]) => ({ k, e, n: String(s.ev[e] || 0) })),
      funnel: EVN.map(([k, l]) => ({ k: l, n: String(s.ev[k] || 0), w: ((s.ev[k] || 0) / mx * 100).toFixed(1) + '%' })),
      ownMany: s.rev.filter((q) => q.p === cur.id).length > 1, ownSort: () => this.setState({ low: !s.low }), ownSortL: s.low ? 'Xem mới nhất trước' : 'Xem điểm thấp trước',
      own: s.rev.filter((q) => q.p === cur.id).sort((a, b) => s.low ? a.n - b.n : 0).map((q) => ({ pic: q.pic || '', star: q.n, skin: q.skin.toLowerCase(), text: q.text || 'Không để lại lời nhận xét.', day: q.day })),
      qty: { n: s.qty, up: () => this.setState({ qty: Math.min(20, s.qty + 1) }), dn: () => this.setState({ qty: Math.max(1, s.qty - 1) }), add: () => this.add([cur.id], s.qty), addL: cur.price ? 'Thêm vào giỏ thử, ' + this.vnd(cur.price * 1000 * s.qty) : 'Chưa có giá niêm yết', now: () => { if (!cur.price) return; this.add([cur.id], s.qty, true); this.track('begin_checkout', {}); this.go('pay'); } } };
  }
  /* Trang cảm ơn, mã QR và cổng thanh toán thử */
  after() {
    const s = this.state, o = s.ord[0]; if (!o) return { qr: { on: false }, first: [], thank: {}, gate: {} };
    const up = (x) => this.saveOrd((l) => l.map((y, i) => i ? y : { ...y, ...x })), ready = !!(PAY.bin && PAY.acc), on = s.pg === 'done' && (o.pay === 'qr' || o.pay === 'bank'), id = o.id.replace('-', '');
    return { qr: { on, demo: !ready, src: on ? QRSVG(ready ? vietqr(PAY.bin, PAY.acc, o.total, id) : 'DON THU ' + id + ' - KHONG CHUYEN TIEN') : '', alt: (ready ? 'Mã QR chuyển khoản đơn ' : 'Mã QR mẫu cho đơn ') + o.id, file: 'QR ' + o.id + '.svg', rows: [['Số tiền', this.vnd(o.total)], ['Nội dung', id]].concat(ready ? [['Số tài khoản', PAY.acc], ['Chủ tài khoản', PAY.name]] : []).map(([k, v]) => ({ k, v })), sent: !!o.paid, bg: o.paid ? 'var(--care)' : 'var(--brand)', l: o.paid ? 'Đã báo, cửa hàng sẽ kiểm tra' : 'Tôi đã chuyển khoản', paid: () => up({ paid: 1 }) },
      thank: { h: 'Cảm ơn ' + o.name.trim().split(/\s+/).slice(-2).join(' ') + ', đã nhận đơn rồi', p: o.gift ? 'Món quà sẽ đi kèm lời nhắn của bạn.' : 'Bạn vừa dành cho mình một điều nhỏ mà đáng. ' + (o.pay === 'cod' ? 'Khi hàng tới, cứ mở ra xem rồi mới trả tiền.' : o.paid === 2 ? 'Tiền đã trả xong, giờ chỉ việc chờ hàng.' : 'Quét mã bên dưới để hoàn tất.') },
      first: o.items.map(([i]) => D[i]).filter(Boolean).sort((a, b) => a.step - b.step).slice(0, 4).map((p) => ({ ...this.card(p.id), how: (p.how || [''])[p.step > 3 && p.how[1] ? 1 : 0] })),
      gate: { bad: s.bad2, ok: () => { up({ paid: 2 }); this.setState({ bad2: false }); this.go('done'); }, fail: () => this.setState({ bad2: true }), qr: () => { up({ pay: 'qr' }); this.setState({ bad2: false }); this.go('done'); }, cod: () => { up({ pay: 'cod' }); this.setState({ bad2: false }); this.go('done'); } } };
  }
  /* Banner đầu trang, tự chuyển mỗi 7 giây cho tới khi khách chạm vào */
  /* Banner trượt ngang như hadalabo.com.vn: 5 giây một lần, mỗi lần trượt 1,5 giây (thời gian trượt nằm ở .camp-s trong layout.css) */
  camp() {
    const s = this.state, n = CAMP.length, [, id, , alt] = CAMP[s.cp], p = this.card(id), url = (i, m) => 'images/banner/' + CAMP[i][0] + (m ? '-m' : '') + '.webp', seen = this.seen = this.seen || {};
    seen[s.cp] = 1;
    const to = (i, dir) => { const q = this.state; if (i === q.cp || this.busy) return; const im = new Image(), run = () => { if (this.busy || i === this.state.cp) return; this.busy = true; setTimeout(() => { this.busy = false; }, 1500); this.el = 0; seen[i] = 1; this.setState((x) => ({ cp: i, cw: x.cp, cd: dir || (i > x.cp ? 1 : -1) })); }; im.onload = run; im.src = url(i, innerWidth < 721); };
    const pick = (i, dir) => { this.el = 0; to(i, dir); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* Tự chuyển liên tục. Chỉ tạm đếm khi khách đang ở nút tròn, đang mở khung khác, đã cuộn qua hoặc ẩn trang */
    if (!this.ct && !calm) this.ct = setInterval(() => { const q = this.state, el = document.querySelector('.camp-tabs'); if (q.pg || q.view || q.dr || q.ch || document.hidden || !el || document.querySelector('.camp-pic').getBoundingClientRect().bottom < 80 || (matchMedia('(hover: hover)').matches && el.matches(':hover')) || el.querySelector(':focus-visible')) return; this.el = (this.el || 0) + 250; if (this.el >= 5000) to((q.cp + 1) % n, 1); }, 250);
    return { alt, name: p.name, priceT: p.priceT, sub: p.size, open: () => { if (this.swiped) { this.swiped = false; return; } p.open(); },
      t0: (e) => { this.tx = e.changedTouches[0].clientX; this.swiped = false; }, t1: (e) => { const d = e.changedTouches[0].clientX - this.tx; if (Math.abs(d) < 45) return; this.swiped = true; setTimeout(() => { this.swiped = false; }, 400); pick((s.cp + (d < 0 ? 1 : n - 1)) % n, d < 0 ? 1 : -1); },
      slides: CAMP.map((c, i) => ({ pc: seen[i] ? url(i) : NOPIC, mob: seen[i] ? url(i, 1) : NOPIC, bg: seen[i] ? 'url(' + url(i, 1) + ')' : 'none', o: i === s.cp ? 1 : 0, cls: 'camp-s' + (i === s.cp ? (s.cw == null ? ' on' : s.cd > 0 ? ' on in' : ' on in-r') : i === s.cw ? (s.cd > 0 ? ' out' : ' out-r') : '') })),
      tabs: CAMP.map(([, i, t], n) => ({ ...this.card(i), t, bar: 'camp-t' + (n === s.cp && !calm ? ' run' : ''), on: n === s.cp, go: () => { pick(n); this.track('select_promotion', { name: t }); } })) };
  }
  video(p) {
    const v = VID[p.id]; if (!v) return { on: false }; const live = this.state.vid === p.id;
    return { on: true, wait: !live, live, play: () => { this.setState({ vid: p.id }); this.track('video_start', { id: p.id, video_id: v[0] }); }, src: 'https://www.youtube-nocookie.com/embed/' + v[0] + '?autoplay=1&rel=0&playsinline=1&hl=vi', href: 'https://www.youtube.com/watch?v=' + v[0], label: 'Phát video ' + p.name + ', ' + v[1] + ' giây', len: v[1] + ' giây', note: 'Video quảng cáo của hãng, đăng năm ' + v[2] + '. Con số trong video là công bố của hãng.' };
  }
  /* Bốn tab Hiệu quả, Thành phần, Cách dùng, Đánh giá, đều mở ngay trong khung. Dữ liệu ở js/info.js, đánh giá ở js/products.js */
  info(p) {
    const s = this.state, d = INFO[p.id], T = [['Hiệu quả', 'diu', d.e], ['Thành phần', 'phantu', d.i], ['Cách dùng', 'thoa', d.u]].filter((x) => x[2].length).concat([['Đánh giá', 'sao', []]]), n = Math.max(0, T.findIndex((x) => p.id + x[0] === s.tab)), L = T[n], k = L[0], isRv = k === 'Đánh giá'; let b = 0;
    const need = ROUTE[p.need] ? p.need : TAG[p.id] || 'am', ban = { 'nd-spre': 'shiro', 'rm-spre': 'ruamat', 'rm-pre': 'ruamat', 'rm-lpre': 'ruamat', 'nd-pre': 'premium', 'kem-mat': 'premium', uv: 'giot' }[p.id] || { am: p.step < 2 ? 'muahe' : 'giot', sang: 'trang', mun: 'mun', lao: 'aging2' }[need], c = CAMP.find((x) => x[0] === ban);
    return { tabs: T.map(([t, y], i) => ({ t, sy: '#sy-' + y, on: String(i === n), go: () => { this.setState({ tab: p.id + t }); this.track('view_info', { tab: t }); } })), isRv, isInfo: !isRv, oilTab: k === 'Hiệu quả' && OILT(p).startsWith('Hãng'),
      info: L[2].map((x) => { const y = k === 'Thành phần', u = k === 'Cách dùng', o = y ? x[1].split('|') : ['']; return { isSy: !!x[0], isOrb: !x[0], sy: '#sy-' + x[0], cls: x[0] ? 'sybox' : 'orb orb-' + need, o1: o[0], o2: o[1] || '', fit: o[0].length > 5 ? 'orb-s' : '', t: u ? (x[2] ? 'Bước ' + ++b : 'Ghi nhớ') : y ? x[2] : x[1], p: y ? x[3] : u ? x[1] : x[2] }; }),
      infoNote: k === 'Cách dùng' ? 'Hướng dẫn của hãng. Thử trên vùng da nhỏ trước, ngưng dùng nếu da đỏ hoặc rát.' : 'Theo công bố của hãng trên hadalabo.com.vn. Hiệu quả tùy cơ địa mỗi người.',
      ban: true, banP: 'images/banner/' + ban + '.webp', banM: 'images/banner/' + ban + '-m.webp', banA: c ? c[3] : ban === 'giot' ? 'Một giọt vỗ ẩm mượt: nước dưỡng Hada Labo 4 loại HA' : 'Lotion dưỡng trắng cao cấp Shirojyun Premium' };
  }
  /* Món đi cùng giỏ: những bước còn thiếu của đúng dòng khách đang chọn */
  along() {
    const c = Object.keys(this.state.cart).filter((i) => D[i]); if (!c.length) return { duoT: 'Nhiều đánh giá nhất trên Lazada', duoL: TOPS.map((i) => this.card(i)) };
    const k = c.map((i) => D[i].need || TAG[i]).find((x) => ROUTE[x]) || 'am', have = c.map((i) => D[i].step), L = ROUTE[k].concat('uv', 'mn-' + k).filter((i, n, a) => a.indexOf(i) === n && D[i] && D[i].price && !c.includes(i) && !have.includes(D[i].step));
    return { duoT: 'Đi cùng giỏ này', duoL: L.concat(TOPS.filter((i) => !c.includes(i) && !L.includes(i))).slice(0, 4).map((i) => this.card(i)) };
  }
  /* Khung tìm kiếm trên đầu trang */
  finder() {
    const s = this.state, f = SEARCH(s.srv), ids = f.ids || TOPS, n = f.ids ? f.ids.length : 0, off = () => this.setState({ sr: false }), all = (v) => { this.setState({ sr: false }); this.track('search', { search_term: v }); this.jump('all', { q: v }); };
    return { on: s.sr, v: s.srv, set: (e) => this.setState({ srv: e.target.value }), off, open: () => { this.setState({ sr: true, srv: '', dr: false }); setTimeout(() => { const i = document.getElementById('sr-i'); if (i) i.focus(); }, 30); }, go: (e) => { if (e && e.preventDefault) e.preventDefault(); if (this.state.srv.trim()) all(this.state.srv); },
      said: f.ids && f.ids.length ? f.said : '', msg: !f.ids ? 'Nhiều đánh giá nhất trên Lazada' : n ? n + ' món hợp với câu bạn tìm' : 'Chưa thấy món nào khớp. Thử một trong các gợi ý dưới đây.', more: n > 4, moreT: 'Xem cả ' + n + ' món',
      items: ids.slice(0, 4).map((i) => { const c = this.card(i); return { ...c, addA: 'Thêm ' + c.name + ' vào giỏ', open: () => { off(); c.open(); }, add1: () => { off(); this.add([i]); } }; }),
      tips: ['Cấp ẩm', 'Trị mụn', 'Mờ thâm', 'Retinol', 'Chống nắng', 'Tẩy trang', 'Cỡ du lịch'].map((t) => ({ t, go: () => this.setState({ srv: t }) })) };
  }
  /* phần chạm thử trên trang chi tiết */
  feel(p) {
    const own = FEELS[p.id], id = own ? p.id : p.step === 1 ? 'rm-pre' : p.step === 2 || p.step === 3 ? 'nd-lao' : p.step === 4 ? (p.name.startsWith('Gel') ? 'gel-mun' : 'kem-am') : '', use = id === 'se-am' ? 'nd-lao' : id, t = TEX.find((x) => x[0] === use), drop = use === 'nd-lao' && TAG[p.id] !== 'lao' && p.need !== 'lao'; if (!t) return { on: false };
    const k = FEELS[use]; if (drop) return { on: true, src: 'images/water-drops.jpg', feel: k, h: FEELT[k][0], p: FEELT[k][1], alt: 'Ảnh minh họa giọt nước', note: 'Ảnh giọt nước minh họa độ lỏng, không phải ảnh chụp món này. Chuyển động là mô phỏng.' };
    return { on: true, src: t[2], feel: k, h: FEELT[k][0], p: FEELT[k][1], alt: 'Ảnh kết cấu ' + t[1].toLowerCase(), note: (use === p.id ? 'Ảnh kết cấu thật của món này' : 'Ảnh kết cấu của ' + D[use].name.charAt(0).toLowerCase() + D[use].name.slice(1) + ', món cùng dạng') + '. Chuyển động là mô phỏng.' };
  }
  mood() {
    const s = this.state, [t, id, say, act] = MOODS[s.md], x = SETS.find((q) => q.id === id), d = this.deal(x.items), one = D[x.items[0]].step === 7;
    return { t, say, act, still: 'images/scenes/' + id + '.jpg', payT: d.payT, saveT: one ? 'Ba món cỡ nhỏ' : d.saveT.replace(/^Giá lẻ/, 'Mua lẻ').replace(/\.$/, ''), cta: one ? 'Thử bộ nhỏ này' : 'Lấy cả ba món', add: () => this.add(x.items), ask: () => { this.setState({ ch: true, hush: true, nudge: false }); this.say(t, ADVISOR.feel(this, s.md)); } };
  }
  /* Khung tư vấn: câu trả lời nằm trong js/advisor.js */
  say(me, bot) { this.setState((q) => ({ chv: '', msgs: q.msgs.concat(me ? [{ me: true, t: me }] : [], bot || []) })); }
  openChat() { this.setState({ ch: true, hush: true, nudge: false, dr: false }); this.track('chat_open', { item: this.state.view || '' }); if (!this.state.msgs.length || this.state.view !== this.ctx) { this.ctx = this.state.view; this.say('', ADVISOR.hello(this)); } }
  chat() {
    const s = this.state, last = s.msgs[s.msgs.length - 1] || {}, ask = (t) => this.say(t, ADVISOR.answer(this, t));
    return { on: s.ch, shut: !s.ch && !s.dr && !s.sr && !['pay', 'gate', 'admin'].includes(s.pg), bot: innerWidth < 961 && (s.view && !s.pg || s.pg === 'build') ? '96px' : '20px', nudge: s.nudge && !!s.view && !s.pg, nudgeT: 'Còn phân vân? Hỏi mình về món này', hush: () => this.setState({ nudge: false, hush: true }), open: () => this.openChat(), off: () => this.setState({ ch: false }), reset: () => { this.ctx = s.view; this.setState({ msgs: ADVISOR.hello(this) }); },
      v: s.chv, set: (e) => this.setState({ chv: e.target.value }), send: (e) => { e.preventDefault(); const t = this.state.chv.trim(); if (t) ask(t); },
      msgs: s.msgs.map((m) => ({ t: m.t, side: m.me ? 'flex-end' : 'flex-start', cls: m.me ? 'me' : 'say', href: m.href || '', hrefT: m.hrefT || '', items: (m.ids || []).map((i) => { const c = this.card(i), has = s.cart[i] > 0; return { ...c, addS: c.no ? 'Hết' : has ? 'Đã thêm' : 'Thêm', addA: 'Thêm ' + c.name + ' vào giỏ', addq: () => this.add([i], 1, true), open: () => { c.open(); if (innerWidth < 961) this.setState({ ch: false }); } }; }), all: !!m.all, allT: m.all ? 'Lấy cả ' + m.ids.length + ' món, ' + this.deal(m.ids).payT : '', addAll: () => { this.add(m.ids, 1, true); this.setState({ ch: false, dr: true }); } })),
      opts: (last.opts || []).map((o) => ({ t: o, go: () => ask(o) })) };
  }
  unit(p) { return p.price && /ml|g$/.test(p.size) ? Math.round(p.price * 1000 / parseInt(p.size, 10)).toLocaleString('de-DE') + ' ₫/' + (p.size.includes('ml') ? 'ml' : 'g') : ''; }
  alt(id) {
    if (ALT[id]) return ALT[id];
    const p = D[id], same = VARS.find((v) => v.includes(id)) || [];
    const all = ORDER.filter((i) => i !== id && D[i].step === p.step && !same.includes(i) && D[i].price);
    return all.find((i) => D[i].need === p.need) || all[0] || 'nd-kho';
  }
  gallery(cur) {
    const s = this.state, list = [['', cur.img]].concat(cur.gal || []), n = Math.max(0, Math.min(s.shot, list.length) - 1), k = list[n][0];
    return { many: true, shot: list[n][1], shotAlt: cur.name + (k ? ', ' + KIND[k].toLowerCase() : ''), pad: k ? '0' : '9%', shotBg: k ? 'var(--mist)' : cur.tint,
      zoomed: !!s.zoom, zoomL: s.zoom ? 'Thu nhỏ ảnh' : 'Phóng to ảnh', cursor: s.zoom ? 'zoom-out' : 'zoom-in', scale: s.zoom ? 2.2 : 1, origin: s.zoom || '50% 50%',
      zoom: (e) => { if (s.zoom) return this.setState({ zoom: '' }); let o = '50% 50%'; const r = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null; if (r && e.clientX) o = Math.round((e.clientX - r.left) / r.width * 100) + '% ' + Math.round((e.clientY - r.top) / r.height * 100) + '%'; this.setState({ zoom: o }); },
      shotNote: (s.zoom ? 'Bấm lần nữa để thu nhỏ.' : 'Bấm vào ảnh để phóng to.') + (k !== 't' ? '' : SMALL.includes(cur.id) ? ' Mốc 7 ngày là công bố của hãng, có phần dựa trên khảo sát ý kiến 22 người.' : ' Công dụng trên ảnh là công bố của hãng, kết quả tùy da.'),
      shots: [['3', cur.img]].concat(list).map(([t, src], i) => ({ src, label: t === '3' ? 'Xoay 3D' : t ? KIND[t] : 'Ảnh gốc', on: i === s.shot, bd: i === s.shot ? 'var(--brand)' : 'var(--line-soft)', bg: t && t !== '3' ? 'var(--white)' : cur.tint, pad: t && t !== '3' ? '0' : '8px', pick: () => this.setState({ shot: i, zoom: '' }) })) };
  }
  jump(f, extra) { this.setState({ fs: f === 'all' ? NONE : f === 'tay' ? { ...NONE, step: ['0'] } : f === 'nang' ? { ...NONE, step: ['5'] } : { ...NONE, need: [f] }, q: '', more: false, pg: 'shop', view: null, ...(extra || {}) }); this.top('dau'); }
  goAll() { this.setState({ pg: 'shop', view: null, toast: '' }); this.top('dau'); }
  renderVals() {
    const s = this.state, res = this.result(), fd = SEARCH(s.q);
    let ids = ORDER.filter((id) => { const p = D[id];
      if (!this.pass(p)) return false;
      return !fd.ids || fd.ids.includes(id); });
    if (fd.ids && s.sort === 'pick') ids.sort((a, b) => fd.ids.indexOf(a) - fd.ids.indexOf(b));
    if (s.sort === 'pick' && s.prof && !fd.ids) { const l = this.skl(); ids = ids.filter((i) => l.includes(i)).concat(ids.filter((i) => !l.includes(i))); }
    if (s.sort === 'low') ids = ids.slice().sort((a, b) => (D[a].price || 9999) - (D[b].price || 9999));
    if (s.sort === 'rate') ids = ids.slice().sort((a, b) => (D[b].rv ? D[b].rv.n : 0) - (D[a].rv ? D[a].rv.n : 0));
    if (s.sort === 'high') ids = ids.slice().sort((a, b) => D[b].price - D[a].price);
    const sc = (i) => { const v = D[i].rv; return v && v.n >= 100 ? parseFloat(this.avg(v).replace(',', '.')) : 0; };
    if (s.sort === 'star') ids = ids.slice().sort((a, b) => sc(b) - sc(a));
    const cells = this.grid(ids), hasMore = !s.more && cells.length > 12;
    const cur = this.card(s.view || 'nd-kho'), g = INGS[s.ing];
    const need = ROUTE[cur.need] ? cur.need : (TAG[cur.id] || 'am');
    const unit = this.unit(cur), al = this.card(this.alt(cur.id)), low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
    const vs = VARS.find((v) => v.includes(cur.id)) || [];
    const base = new Date((s.rdate || '2026-12-30') + 'T00:00:00'); base.setDate(base.getDate() + s.gap);
    const ymd = (x) => '' + x.getFullYear() + String(x.getMonth() + 1).padStart(2, '0') + String(x.getDate()).padStart(2, '0');
    const nx = new Date(base); nx.setDate(nx.getDate() + 1);
    const rp = this.card(s.rid), so = SETS.find((x) => x.id === s.set);
    return {
      ...this.shop(cur), home: !s.pg && !s.view, detail: !s.pg && !!s.view,
      goHome: () => { this.setState({ pg: '', view: null }); this.top('dau'); },
      goBack: () => { const f = s.from; this.back = true; this.setState({ view: null, pg: f || '' }); },
      concerns: [['am', 'Da thiếu ẩm', ['rm-am', 'nd-kho'], 'Advanced Nourish', '#bfe0f5', 'var(--ink)', 'Nhiều loại Hyaluronic Acid, dùng hằng ngày.'], ['sang', 'Thâm, xỉn màu', ['rm-sang', 'se-sang'], 'Perfect White', 'var(--white-line)', 'var(--white)', 'Tranexamic Acid, vitamin C và E.'], ['mun', 'Mụn, nhạy cảm', ['rm-mun', 'se-mun'], 'Acne Care', 'var(--care)', 'var(--white)', 'Làm dịu và dưỡng ẩm cho da dễ nổi mụn.'], ['lao', 'Dấu hiệu lão hóa', ['rm-lao', 'se-lao'], 'Pro-Aging', '#8f121b', 'var(--white)', 'Retinol, Niacinamide và Ceramide.'], ['tay', 'Tẩy trang', ['tt-am', 'tt-sang'], 'Micellar Water', '#dfe5f3', 'var(--ink)', 'Sạch lớp trang điểm và kem chống nắng.'], ['nang', 'Chống nắng', ['uv'], 'Koi-Gokujyun', '#a6dfe8', 'var(--ink)', 'Dưỡng ẩm và SPF50+ trong một bước.']].map(([f, label, l, line, tint, ink, hero]) => ({ label, line, tint, ink, hero, still: 'images/scenes/need-' + f + '.jpg', aria: label + ', ' + line, cta: 'Xem ' + CAT.filter((p) => f === 'tay' ? p.step === 0 : f === 'nang' ? p.step === 5 : p.need === f || TAG[p.id] === f).length + ' món', imgs: l.map((i) => D[i].src), pick: () => this.jump(f) })),
      quiz: [
        { title: '1. Da bạn thuộc loại nào?', opts: this.opts([['kho', 'Thường, khô'], ['dau', 'Dầu'], ['mun', 'Mụn'], ['nhay', 'Nhạy cảm, dễ đỏ']], 'skin', { prof: true }) },
        { title: '2. Bạn muốn cải thiện điều gì trước?', opts: this.opts([['am', 'Thiếu ẩm'], ['sang', 'Thâm, không đều màu'], ['lao', 'Dấu hiệu lão hóa']], 'need') },
        { title: '3. Bạn đã có món nào còn dùng?', opts: this.opts([['none', 'Chưa có'], ['rm', 'Sữa rửa mặt'], ['nd', 'Nước dưỡng, kem dưỡng'], ['se', 'Serum']], 'own') },
        { title: '4. Ngân sách của bạn?', opts: this.opts([[1, 'Dưới 350.000 ₫'], [2, 'Dưới 700.000 ₫'], [3, 'Đủ chu trình']], 'bud') }
      ],
      res, openUv: this.card('uv').open, hero: this.heroes(), camp: this.camp(), lineArt: LINES.map(([img, t, p, f, w, alt]) => ({ img: 'images/scenes/' + img + '.webp', t, f, p, alt, go: () => { this.track('select_promotion', { name: t }); if (w.view) this.card(w.view).open(); else { this.setState((q) => ({ more: false, fs: { ...q.fs, need: [], step: [], ...w } })); this.go('shop'); } } })),
      moods: MOODS.map(([t], i) => ({ t, sy: '#sy-' + ['khokhao', 'xin', 'mun', 'nhan', 'batdau'][i], on: i === s.md, pick: () => { this.setState({ md: i }); this.track('select_mood', { mood: MOODS[i][1] }); } })), mood: this.mood(), ch: this.chat(),
      shead: (() => { const k = s.fs.need.length === 1 ? s.fs.need[0] : '', x = HEADS[k] || HEADS['']; return { t: x[0], p: x[1], img: 'images/scenes/' + x[2] + '.webp', bg: x[3] }; })(),
      quick: [['', 'Tất cả'], ['am', 'Thiếu ẩm'], ['sang', 'Thâm, xỉn màu'], ['mun', 'Mụn'], ['lao', 'Nếp nhăn']].map(([k, t]) => ({ t, sy: '#sy-' + ({ am: 'am', sang: 'sang', mun: 'mun', lao: 'chac' }[k] || 'gop'), on: k ? s.fs.need.length === 1 && s.fs.need[0] === k : !s.fs.need.length, go: () => this.setState({ more: false, fs: { ...s.fs, need: k ? [k] : [] } }) })), tops: TOPS.map((i) => this.card(i)), goAll: () => this.jump('all', {}),
      goQuiz: () => this.go('find'), heroQuiz: () => { this.track('quiz_cta', { from: 'hero' }); this.go('find'); }, goRem: () => { const o = s.ord[0], id = o && o.items[0] && o.items[0][0]; if (id) this.setState({ rid: id }); this.go('track'); this.top('mua-lai'); }, pFind: s.pg === 'find', sr: this.finder(), pBuild: s.pg === 'build', goBuild: () => this.go('build'), bd: this.builder(), preg: { on: s.preg, set: () => this.setState({ preg: !s.preg }) }, pShop: s.pg === 'shop', pLearn: s.pg === 'learn',
      nav: [['shop', 'Sản phẩm', () => this.jump('all', {})], ['find', 'Tìm theo da', () => this.go('find')], ['build', 'Ghép chu trình', () => this.go('build')], ['learn', 'Hướng dẫn', () => this.go('learn')], ['track', 'Đơn của tôi', () => this.go('track')]].map(([k, t, go]) => ({ t, go, on: !!k && s.pg === k ? 'page' : 'false', w: k && s.pg === k ? 700 : 500 })),
      gds: GUIDE.map((g, i) => ({ ...g, img: TEX[g.tex][2], ...this.look(s.gd === i), open: () => { this.setState({ gd: i }); this.go('learn'); } })), gd: this.guide(),
      setLess: !s.sa, setAll: () => this.setState({ sa: true }),
      copyLabel: s.copied ? 'Đã chép' : 'Chép kết quả',
      addRes: () => { this.quizStep('all'); this.track('quiz_add_set', { items: res.items.map((p) => p.id) }); this.add(res.items.map((p) => p.id)); },
      copy: () => { const t = res.title + '\n' + res.items.map((p) => p.name + ', ' + p.priceT).join('\n'); try { navigator.clipboard.writeText(t).then(() => this.setState({ copied: true }), () => {}); } catch (e) {} },
      sets: (s.sa ? SETS : [SETS[0], SETS[1], SETS[4]]).map((x) => { const on = s.set === x.id; return { ...x, tint: TINT[x.need], still: 'images/scenes/' + x.id + '.jpg', imgs: x.items.map((i) => D[i].src), ...this.deal(x.items), ...(D[x.items[0]].step === 7 ? { saveT: '' } : {}), on, bg: on ? 'var(--brand)' : 'var(--white)', fg: on ? 'var(--white)' : 'var(--brand)', add: () => this.add(x.items), cta: on ? 'Đóng lại' : 'Xem từng món', pick: () => { this.setState({ set: on ? null : x.id }); if (!on) this.top('bo-mo'); } }; }),
      setOpen: !!so, setItems: so ? so.items.map((i) => this.card(i)) : [],
      q: s.q, setQ: (e) => this.setState({ q: e.target.value }), sort: s.sort, setSort: (e) => this.setState({ sort: e.target.value }),
      facets: FACET.map(([k, name, o]) => ({ name, opts: o.map(([v, label, t]) => { const on = s.fs[k].includes(v), n = CAT.filter((p) => t(p) && this.pass(p, k)).length; return { label, on, n, op: n || on ? 1 : 0.45, pick: () => this.setState({ more: false, fs: { ...s.fs, [k]: on ? s.fs[k].filter((x) => x !== v) : s.fs[k].concat(v) } }) }; }) })),
      chips: FACET.flatMap(([k, , o]) => o.filter(([v]) => s.fs[k].includes(v)).map(([v, label]) => ({ label, aria: 'Bỏ lọc ' + label, off: () => this.setState({ fs: { ...s.fs, [k]: s.fs[k].filter((x) => x !== v) } }) }))),
      hasChips: Object.values(s.fs).some((l) => l.length), clearF: () => this.setState({ fs: NONE, q: '' }),
      togF: () => this.setState({ fo: !s.fo }), fOpen: s.fo, fCls: s.fo ? 'fbox' : 'fbox fclosed', fLabel: (s.fo ? 'Ẩn bộ lọc' : 'Mở bộ lọc') + (Object.values(s.fs).flat().length ? ' (' + Object.values(s.fs).flat().length + ')' : ''),
      v3: this.view3(cur), rv: this.reviews(cur),
      countT: ids.length ? ids.length + ' sản phẩm' + (cells.length < ids.length ? ', các cỡ gộp trong ' + cells.length + ' thẻ' : '') : 'Không có sản phẩm nào khớp. Thử bỏ bớt bộ lọc.',
      list: hasMore ? cells.slice(0, 12) : cells, hasMore, showMore: () => this.setState({ more: true }), moreLabel: 'Xem thêm ' + (cells.length - 12) + ' thẻ sản phẩm',
      all: ORDER.map((id) => this.card(id)),
      ings: this.opts(Object.keys(INGS).map((k) => [k, INGS[k][0]]), 'ing'),
      ing: { name: g[1], what: g[2], fit: g[3], care: g[4], find: () => this.jump('all', { q: g[5] }) },
      rem: { code: RE.code, id: s.rid, date: s.rdate, setId: (e) => this.setState({ rid: e.target.value }), setDate: (e) => this.setState({ rdate: e.target.value }), gaps: this.opts([[30, 'Sau 30 ngày'], [45, 'Sau 45 ngày'], [60, 'Sau 60 ngày']], 'gap'), when: String(base.getDate()).padStart(2, '0') + '/' + String(base.getMonth() + 1).padStart(2, '0') + '/' + base.getFullYear(), add: () => { this.add([s.rid], 1, true); this.go('cart'); },
        cal: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Mua lại ' + rp.name) + '&dates=' + ymd(base) + '/' + ymd(nx) + '&details=' + encodeURIComponent('Mở đúng món đang dùng: ' + location.href.split('#')[0] + '#/mon/' + rp.id + '/nhac\nMã ' + RE.code + ' giảm 15%, mã thử nghiệm của đồ án.'), set: () => this.track('reminder_set', { id: s.rid, days: s.gap }) },
      textures: TEX.map(([id, texName, tex]) => ({ ...this.card(id), texName, tex, feel: FEELS[id] })),
      cmp: { heads: [cur, al], rows: [['Giá', cur.priceT, al.priceT], ['Giá theo dung tích', unit || 'Chưa có', this.unit(al) || 'Chưa có'], ['Hợp với', cur.fit, al.fit], ['Khi dùng', cur.when, al.when], ['Điểm chính', cur.points[0], al.points[0]]].map(([k, a, b]) => ({ k, a, b })) },
      cur: { ...cur, ...this.gallery(cur), eta: this.eta(), ...this.info(cur), tch: this.feel(cur), vid: this.video(cur), ask: () => this.openChat(), whenL: low(cur.when), care0: cur.care[0], unit, siteU: cur.site ? 'https://hadalabo.com.vn/san-pham/' + cur.site + '/' : 'https://hadalabo.com.vn/san-pham/', revLabel: 'Xem trên trang hãng',
        build: () => { this.setState((q) => ({ view: null, bp: cur.step < 6 && cur.price ? { ...q.bp, [cur.step]: cur.id } : q.bp })); this.go('build'); }, spU: SHOPEE(cur), spT: cur.sh ? 'Mua trên Shopee chính hãng' : 'Mở gian hàng Shopee chính hãng', spGo: () => this.track('shopee_click', { id: cur.id }), spN: cur.sh ? 'Mở đúng sản phẩm này ở gian hàng thật của hãng.' : 'Nhóm chưa có link riêng cho món này. Bấm để mở gian hàng của hãng rồi tìm “' + cur.name + ', ' + cur.size + '”.', re: s.reb === cur.id, reT: 'Đến lúc mua lại rồi. Mã ' + RE.code + ' giảm 15% đã điền sẵn ở bước đặt hàng. Đây là mã thử nghiệm của đồ án.', hasFact: !!cur.inci, oil: OILT(cur), facts: this.facts(cur), proof: SMALL.includes(cur.id) ? 'Hãng công bố hiệu quả sau 7 ngày, một phần dựa trên khảo sát ý kiến 22 người. Kết quả tùy da.' : 'Công dụng là công bố của hãng, kết quả tùy da.',
        priceNote: cur.price ? 'Giá niêm yết ngày 30/12/2026. Giá và ưu đãi trên Shopee có thể khác.' : 'Sản phẩm này chưa mở bán vì chưa có giá niêm yết.',
        hasVar: vs.length > 1, vars: vs.map((i) => ({ label: (i.startsWith('rf') ? 'Túi refill ' : '') + D[i].size, sub: D[i].price ? this.money(D[i].price) : 'Chưa mở bán', on: i === cur.id, bd: i === cur.id ? 'var(--brand)' : 'var(--field)', bg: i === cur.id ? 'var(--sky)' : 'var(--white)', open: () => this.setState({ view: i, shot: 0, zoom: '', spin: 0, adv: -1, lid: false, tn: 0 }) })),
        inciT: cur.inci || 'Trang gốc chưa hiển thị bảng thành phần cho sản phẩm này. Hãy xem trên bao bì hoặc hỏi gian hàng chính hãng trước khi mua.',
        pair: ROUTE[need].filter((i) => D[i].step !== cur.step && i !== cur.id).slice(-3).map((i) => this.card(i)) }
    };
  }
}

new Store({}).mount(document.getElementById('app'), document.getElementById('view'));
