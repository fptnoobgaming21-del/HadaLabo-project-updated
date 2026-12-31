/* Khung tư vấn tự động. Không gửi câu hỏi đi đâu, mọi câu trả lời viết sẵn ở đây.
   Sửa câu trả lời: tìm trong TOPIC. Mỗi mục: [từ khóa nhận ra, hàm trả lời].
   Một câu trả lời gồm t (chữ), ids (món gợi ý), all (cho mua cả nhóm), opts (nút bấm tiếp theo). */
const ADVISOR = (() => {
  /* Bỏ dấu để khách gõ kiểu nào cũng hiểu. Những từ mất dấu dễ nhầm (khô và khó, nám và năm) được đánh dấu trước. */
  const KEEP = { 'khô': 'da kho', 'khó': 'khoo', 'nám': 'da nam', 'thâm': 'da tham', 'rát': 'da rat', 'căng': 'da cang', 'quà': 'qua tang', 'rất': 'raat', 'đau': 'daau' };
  const no = (s) => s.toLowerCase().normalize('NFC').split(/(\s+)/).map((w) => KEEP[w.replace(/[^\p{L}]/gu, '')] || w).join('').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9+% ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const START = ['Chọn giúp tôi', 'Đang mang thai dùng được món nào?', 'Giao hàng bao lâu?', 'Lỡ không hợp thì sao?'];
  const FEEL = ['Khô căng, khó chịu', 'Xỉn màu, kém tươi', 'Nổi mụn, dễ đỏ', 'Bắt đầu có nếp nhăn', 'Chưa biết bắt đầu từ đâu'];
  const cur = (S) => S.state.view && !S.state.pg ? D[S.state.view] : null;
  const low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const vnd = (n) => NUMV(n) + ' ₫';
  const human = () => HUMAN.zalo || HUMAN.phone ? { href: HUMAN.zalo ? 'https://zalo.me/' + HUMAN.zalo : 'tel:' + HUMAN.phone, hrefT: HUMAN.zalo ? 'Nhắn người thật qua Zalo' : 'Gọi ' + HUMAN.phone } : {};

  function feel(S, i) {
    const [, id, say, act] = MOODS[i], x = SETS.find((q) => q.id === id), one = D[x.items[0]].step === 7;
    return [{ t: say + '\n\n' + act, ids: x.items, all: !one, opts: [i === 3 ? 'Đang mang thai dùng được món nào?' : 'Dùng theo thứ tự nào?', 'Lỡ không hợp thì sao?', 'Có món nào rẻ hơn không?', 'Chọn lại cảm giác khác'], feel: i }];
  }
  function hello(S) {
    const p = cur(S);
    if (p) return [{ t: 'Bạn đang xem ' + low(p.name) + '. Bạn muốn biết điều gì trước khi mua?', opts: ['Món này hợp da mình không?', 'Dùng thế nào?', 'Có gì cần lưu ý?', 'So với món gần giống', 'Chọn giúp tôi'] }];
    return [{ t: 'Chào bạn. Kể mình nghe da bạn đang thế nào, mình gợi ý món hợp và báo giá luôn.', opts: FEEL }];
  }

  /* Câu hỏi về món đang xem */
  const ITEM = [
    [/hop (voi )?da|hop khong|co hop|danh cho ai/, (p) => ({ t: 'Món này hợp với ' + p.fit + '.\n\n' + p.points[0] + '.' + (RET.includes(p.id) ? ' Có Retinol nên bỏ qua nếu bạn đang mang thai hoặc cho con bú.' : ''), opts: ['Dùng thế nào?', 'Có gì cần lưu ý?', 'So với món gần giống'] })],
    [/dung the nao|cach dung|su dung|dung sao|boi the nao/, (p, S) => ({ t: S.when(p) + '.\n\n' + (p.how || []).map((x, i) => (i + 1) + '. ' + x).join('\n'), opts: ['Có gì cần lưu ý?', 'Nên dùng kèm món nào?'] })],
    [/luu y|can than|tac dung phu|kich ung khong/, (p) => ({ t: (p.care || []).join('\n') + (CHK[6][1].test(p.inci || '') ? '\nCó menthol hoặc camphor, da nhạy cảm có thể thấy châm chích.' : ''), opts: ['Nên dùng kèm món nào?', 'Lỡ không hợp thì sao?'] })],
    [/so (voi|sanh)|gan giong|khac gi|khac nhau/, (p, S) => { const a = D[S.alt(p.id)]; return { t: p.name + ': ' + low(p.points[0]) + '. Hợp ' + p.fit + '.\n\n' + a.name + ': ' + low(a.points[0]) + '. Hợp ' + a.fit + '.', ids: [p.id, a.id], opts: ['Món này hợp da mình không?', 'Chọn giúp tôi'] }; }],
    [/dung kem|ket hop|mua kem|chung voi/, (p) => { const n = ROUTE[p.need] ? p.need : TAG[p.id] || 'am', l = [p.id].concat(ROUTE[n].filter((i) => D[i].step !== p.step && i !== p.id).slice(1, 3)).sort((a, b) => D[a].step - D[b].step); return { t: 'Đi cùng hai món này là đủ ba bước, cả đơn giảm 20%.', ids: l, all: true, opts: ['Dùng theo thứ tự nào?', 'Lỡ không hợp thì sao?'] }; }],
    [/gia bao nhieu|bao nhieu tien/, (p, S) => ({ t: p.name + ' ' + p.size + ' giá ' + S.money(p.price) + '. Mua từ ba bước khác nhau, cả đơn giảm 20%.', ids: [p.id], opts: ['Nên dùng kèm món nào?', 'Có món nào rẻ hơn không?'] })]
  ];

  /* Câu hỏi chung */
  const TOPIC = [
    [/tu sat|muon chet|khong muon song/, () => ({ t: 'Nghe bạn nói vậy mình lo cho bạn. Đây chỉ là khung tư vấn mỹ phẩm tự động nên không giúp được đúng cách. Bạn hãy gọi ngay cho một người bạn tin tưởng. Nếu đang nguy hiểm, gọi cấp cứu 115.', opts: [] })],
    [/sung (mat|moi|hong|len)|kho+ tho|phong rop|chay mu|chay mau|nhiem trung|noi me day/, () => ({ t: 'Bạn ngưng mọi món đang dùng, rửa nhẹ bằng nước sạch và đi khám sớm nhé. Nếu sưng mặt, sưng môi hoặc khó thở, hãy gọi 115 ngay. Lúc này đừng thêm sản phẩm mới.', opts: ['Lỡ không hợp thì sao?'] })],
    [/mang thai|co bau|ba bau|co thai|cho con bu/, () => ({ t: 'Khi mang thai hoặc cho con bú, hãy bỏ các món có Retinol, tức là cả dòng Pro-Aging. Ba món dưỡng ẩm dưới đây không có Retinol.\n\nBạn vẫn nên đưa bảng thành phần cho bác sĩ xem trước khi dùng.', ids: ['rm-am', 'nd-kho', 'kem-am'], all: true, set: { preg: true }, opts: ['Dùng theo thứ tự nào?', 'Giao hàng bao lâu?'] })],
    [/kich ung|di ung|khong hop|doi tra|tra hang|hoan tien|do rat\b|lo khong/, () => ({ t: 'Mua trên Shopee thì theo chính sách trả hàng của Shopee và gian hàng. Mức đổi trả 30 ngày trên website này là đề xuất của đồ án, chưa áp dụng thật.\n\nĐể đỡ lo, thử một chút ở quai hàm trước vài ngày. Thấy đỏ hoặc rát thì ngưng, chưa đỡ thì gặp bác sĩ da liễu.', opts: ['Muốn thử cỡ nhỏ trước', 'Giao hàng bao lâu?', 'Chọn giúp tôi'] })],
    [/co nho|thu truoc|du lich|mini|dung thu/, () => ({ t: 'Các cỡ nhỏ để thử trước. Bộ du lịch có đủ ba bước nên tiết kiệm nhất.', ids: ['kit-am', 'kit-sang', 'nd-kho100'], opts: ['Lỡ không hợp thì sao?', 'Chọn giúp tôi'] })],
    [/giao hang|bao lau|khi nao (nhan|toi)|phi giao|phi ship|ship|van chuyen/, (S) => ({ t: 'Mua thật thì xem thời gian và phí giao trên Shopee. Còn trên bản thử này:\n\n' + S.eta() + '\n\nPhí giao ' + vnd(SHIP) + ', đơn từ ' + vnd(FREE) + ' được miễn phí. Bạn được mở kiểm tra trước khi nhận.', opts: ['Trả tiền bằng cách nào?', 'Lỡ không hợp thì sao?'] })],
    [/tra tien|thanh toan|chuyen khoan|momo|zalopay|the visa|\bcod\b|tien mat|\bqr\b/, () => ({ t: 'Nhanh nhất là quét mã QR bằng ứng dụng ngân hàng hoặc ví. Muốn chắc chắn thì chọn tiền mặt, mở hàng ra xem rồi mới trả. Có thêm ví điện tử và thẻ.', opts: ['Giao hàng bao lâu?', 'Có mã giảm giá không?'] })],
    [/giam gia|khuyen mai|ma giam|voucher|uu dai|sale/, () => ({ t: 'Mua từ ba bước chăm da khác nhau, cả đơn tự giảm 20%, không cần mã. Mua lẻ thì nhập DOAN10 để giảm 10%.', ids: ['rm-am', 'nd-kho', 'kem-am'], all: true, opts: ['Chọn giúp tôi', 'Có món nào rẻ hơn không?'] })],
    [/re hon|re nhat|\bdat (qua|the|vay)|mac qua|it tien|gia mem|tiet kiem|hoc sinh|sinh vien/, (S) => { const m = lastFeel(S), l = { 0: ['rm-am', 'nd-kho100'], 1: ['rm-sang', 'kit-sang'], 2: ['rm-mun', 'mn-mun'], 3: ['rm-lao', 'mn-lao'] }[m] || ['kit-am', 'rm-am', 'nd-kho100']; return { t: 'Bắt đầu nhẹ ví với mấy món này, sau thấy hợp rồi thêm.', ids: l.filter((i) => D[i] && D[i].price).sort((a, b) => D[a].price - D[b].price), opts: ['Lỡ không hợp thì sao?', 'Có mã giảm giá không?'] }; }],
    [/tra gop/, () => ({ t: 'Cửa hàng chưa có trả góp. Mua đủ ba bước khác nhau thì cả đơn giảm 20%.', opts: ['Có món nào rẻ hơn không?', 'Trả tiền bằng cách nào?'] })],
    [/gia bao nhieu|bao nhieu tien/, () => ({ t: 'Bạn hỏi giá món nào? Bộ ba bước dưỡng ẩm dưới đây là bộ dễ bắt đầu nhất.', ids: ['rm-am', 'nd-kho', 'kem-am'], all: true, opts: ['Có món nào rẻ hơn không?', 'Chọn giúp tôi'] })],
    [/chinh hang|hang that|hang gia|nguon goc/, () => ({ t: 'Đây là cửa hàng mẫu của đồ án sinh viên, chưa bán hàng thật. Khi mua Hada Labo ở nơi khác, bạn xem tem phụ tiếng Việt, số lô và hạn dùng, hoặc mua ở gian chính hãng.', href: 'https://hadalabo.com.vn/', hrefT: 'Trang chính thức của Hada Labo', opts: ['Chọn giúp tôi'] })],
    [/thu tu|buoc nao truoc|truoc hay sau|serum hay kem|quy trinh|chu trinh|routine/, () => ({ t: 'Loãng trước, đặc sau:\n1. Tẩy trang (tối)\n2. Rửa mặt\n3. Nước dưỡng\n4. Serum\n5. Kem dưỡng\n6. Chống nắng (sáng)\n\nMới bắt đầu chỉ cần rửa mặt, nước dưỡng và kem dưỡng.', opts: ['Chọn giúp tôi', 'Có món nào rẻ hơn không?'] })],
    [/don cua toi|don hang|kiem tra don|theo doi/, (S) => { const o = S.state.ord[0]; return { t: o ? 'Đơn gần nhất là ' + o.id + ', trạng thái: ' + (o.st < 0 ? 'đã hủy' : low(STS[o.st])) + '. Xem đủ ở trang Đơn của tôi.' : 'Trên trình duyệt này chưa có đơn nào.', opts: ['Giao hàng bao lâu?', 'Chọn giúp tôi'] }; }],
    [/nguoi that|nhan vien|tu van vien|goi dien|zalo|hotline|lien he/, () => { const x = human(); return { t: x.href ? 'Bạn bấm bên dưới để gặp người của cửa hàng.' : 'Cửa hàng mẫu này chưa có người trực. Bạn cứ hỏi ở đây, hoặc liên hệ hãng qua trang chính thức.', ...(x.href ? x : { href: 'https://hadalabo.com.vn/', hrefT: 'Trang chính thức của Hada Labo' }), opts: START }; }],
    [/chon giup|goi y|tu van|khong biet (mua|chon)|cam giac khac|bat dau (tu dau|the nao)$/, () => ({ t: 'Da bạn đang giống câu nào nhất?', opts: FEEL })],
    [/retinol/, () => ({ t: 'Retinol hỗ trợ làm mờ nếp nhăn khi dùng đều. Bắt đầu 2 đến 3 tối mỗi tuần, luôn chống nắng ban ngày. Không dùng khi mang thai hoặc cho con bú.', ids: ['se-lao', 'kem-lao', 'nd-lao'], opts: ['Đang mang thai dùng được món nào?', 'Dùng theo thứ tự nào?'] })],
    [/niacinamide|b3/, () => ({ t: 'Niacinamide giúp da đều màu và bớt dầu, dễ dùng với đa số loại da.', ids: ['se-sang', 'se-lao', 'nd-sang'], opts: ['Dùng theo thứ tự nào?', 'Chọn giúp tôi'] })],
    [/tranexamic|da (bi |hoi |em |minh |da )*(tham|nam)\b|vet tham|xin mau|khong deu mau|trang da|sang da|kem tuoi/, (S) => feel(S, 1)[0]],
    [/(khong|ko|chua) (bi )?mun/, () => ({ t: 'Vậy mình bỏ qua dòng cho da mụn. Da bạn giống câu nào nhất?', opts: FEEL.filter((x) => !x.startsWith('Nổi')) })],
    [/mun|nhay cam|de do/, (S) => feel(S, 2)[0]],
    [/nep nhan|lao hoa|chay xe|tuoi 30|tuoi 40/, (S) => feel(S, 3)[0]],
    [/da dau|nhon|bong dau|lo chan long/, () => ({ t: 'Da dầu vẫn cần nước, chỉ cần lớp mỏng hơn. Bộ này dạng lỏng và gel, ít bí da.', ids: ['rm-mun', 'nd-dau', 'gel-mun'], all: true, opts: ['Có gì cần lưu ý?', 'Lỡ không hợp thì sao?', 'Có món nào rẻ hơn không?'] })],
    [/da (em |minh |toi |hoi |bi |rat |raat |qua |da )*(kho|cang|rat)\b|bong troc|thieu nuoc|hyaluronic|duong am|cap am/, (S) => feel(S, 0)[0]],
    [/chong nang|spf|nang/, () => ({ t: 'Gel dưỡng ẩm có SPF50+, dùng buổi sáng ở bước cuối. Ra nắng lâu thì thoa lại sau khoảng hai giờ.', ids: ['uv'], opts: ['Dùng theo thứ tự nào?', 'Chọn giúp tôi'] })],
    [/toner|lotion|nuoc hoa hong|nuoc duong/, () => ({ t: 'Nước dưỡng là lớp lót giữ ẩm, dùng ngay sau khi rửa mặt. Chọn theo da: khô, hỗn hợp hoặc dầu, thâm xỉn.', ids: ['nd-kho', 'nd-dau', 'nd-sang'], opts: ['Dùng theo thứ tự nào?', 'Chọn giúp tôi'] })],
    [/tay trang|makeup|trang diem/, () => ({ t: 'Có trang điểm hoặc thoa chống nắng thì nên tẩy trang mỗi tối trước khi rửa mặt.', ids: ['tt-am', 'tt-mun', 'tt-dau'], opts: ['Dùng theo thứ tự nào?', 'Chọn giúp tôi'] })],
    [/mat na/, () => ({ t: 'Mặt nạ dùng buổi tối, sau nước dưỡng, 2 đến 3 lần mỗi tuần là vừa.', ids: ['mn-am', 'mn-sang', 'mn-mun'], opts: ['Dùng theo thứ tự nào?'] })],
    [/chua biet/, (S) => feel(S, 4)[0]],
    [/qua tang|mua tang|tang (me|ban|nguoi|vo|chi)|cho me|sinh nhat/, () => ({ t: 'Tặng người khác thì chọn bộ dưỡng ẩm là dễ hợp nhất. Lúc đặt hàng, đánh dấu ô mua tặng để in kèm lời nhắn.', ids: ['kit-am', 'nd-pre', 'kem-am'], opts: ['Giao hàng bao lâu?', 'Lỡ không hợp thì sao?'] })],
    [/^(cam on|cam on ban|thanks|ok|oke|duoc roi)\b/, () => ({ t: 'Không có gì. Cần thêm gì bạn cứ hỏi nhé.', opts: START })],
    [/^(xin )?(chao|hi|hello|alo)\b/, () => ({ t: 'Chào bạn. Da bạn dạo này thế nào?', opts: FEEL })]
  ];
  function lastFeel(S) { const m = S.state.msgs.slice().reverse().find((x) => x.feel != null); return m ? m.feel : -1; }

  /* "serum nào cấp ẩm": khách nói cả loại sản phẩm lẫn nhu cầu */
  const KIND = [[/tay trang/, 1], [/rua mat/, 2], [/toner|lotion|nuoc duong|nuoc hoa hong/, 3], [/serum|tinh chat/, 4], [/kem duong|gel duong/, 5], [/mat na/, 6]];
  const WANT = [['mun', /\bmun\b|nhay cam/], ['sang', /tham|\bnam\b|xin|trang da|duong trang|sang da/], ['lao', /lao hoa|nep nhan|retinol/], ['am', /\bam\b|kho\b|cang\b|thieu nuoc/]];
  function find(q) {
    const k = KIND.find((x) => x[0].test(q)), w = WANT.find((x) => x[1].test(q)); if (!k || !w || /(khong|chua) (bi )?mun/.test(q)) return null;
    const l = CAT.filter((p) => p.price && (p.need === w[0] || TAG[p.id] === w[0]) && k[0].test(no(p.name))).slice(0, 3).map((p) => p.id);
    return l.length ? [{ t: 'Hợp nhất với câu bạn hỏi:', ids: l, opts: ['Dùng theo thứ tự nào?', 'Lỡ không hợp thì sao?', 'Có mã giảm giá không?'] }] : null;
  }

  function answer(S, text) {
    const q = no(text), i = FEEL.findIndex((f) => no(f) === q); if (i >= 0) return feel(S, i);
    if (/tự tử|tự hại/.test(text.toLowerCase().normalize('NFC'))) return [TOPIC[0][1](S)];
    for (const [re, f] of TOPIC.slice(0, 2)) if (re.test(q)) return [f(S)];
    const p = cur(S); if (p) for (const [re, f] of ITEM) if (re.test(q)) return [f(p, S)];
    const hit1 = /mang thai|co bau|bau|cho con bu/.test(q) ? null : find(q); if (hit1) return hit1;
    if (/luu y/.test(q)) { const m = S.state.msgs.slice().reverse().find((x) => x.ids && x.ids.length); if (m) return [{ t: 'Trước khi dùng:\n' + (S.warn(m.ids).concat(m.ids.map((x) => (D[x].care || [])[0])).filter((x, k, a) => x && a.indexOf(x) === k).slice(0, 3).join('\n')), opts: ['Lỡ không hợp thì sao?', 'Dùng theo thứ tự nào?'] }]; }
    for (const [re, f] of TOPIC) if (re.test(q)) { const r = f(S); if (r.set) S.setState(r.set); return [r]; }
    const w = q.split(' ').filter((x) => x.length > 2), hit = ORDER.map((id) => [id, w.filter((x) => no(D[id].name + ' ' + D[id].points.join(' ')).split(' ').includes(x)).length]).filter((x) => x[1] >= Math.max(1, Math.ceil(w.length / 2)) && D[x[0]].price).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
    if (w.length && hit.length) return [{ t: 'Mình tìm thấy mấy món gần với câu bạn hỏi:', ids: hit, opts: ['Chọn giúp tôi', 'Lỡ không hợp thì sao?'] }];
    return [{ t: 'Câu này mình chưa trả lời được. Bạn thử hỏi về loại da, thành phần, cách dùng, giao hàng hoặc đổi trả nhé.', ...human(), opts: START }];
  }
  return { hello, answer, feel };
})();
