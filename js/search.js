/* Tìm kiếm: hiểu chữ không dấu, từ tiếng Anh và gõ sai một, hai chữ.
   Thêm cách gọi khác của sản phẩm vào SAME: [từ khách gõ, từ trên nhãn], viết không dấu. */
const SEARCH = (() => {
  const SAME = [['makeup remover', 'tay trang'], ['cleansing oil', 'dau tay trang'], ['micellar water', 'nuoc tay trang'], ['micellar', 'tay trang'], ['nuoc hoa hong', 'nuoc duong'], ['nuoc can bang', 'nuoc duong'], ['sun screen', 'chong nang'], ['sunscreen', 'chong nang'], ['sunblock', 'chong nang'], ['kcn', 'chong nang'], ['spf', 'chong nang'], ['toner', 'nuoc duong'], ['lotion', 'nuoc duong'], ['cleanser', 'rua mat'], ['face wash', 'rua mat'], ['srm', 'rua mat'], ['moisturizer', 'kem duong'], ['cream', 'kem duong'], ['eye cream', 'vung mat'], ['sheet mask', 'mat na'], ['mask', 'mat na'], ['essence', 'serum'], ['tinh chat', 'serum'], ['acne', 'mun'], ['anti aging', 'lao hoa'], ['aging', 'lao hoa'], ['wrinkle', 'nep nhan'], ['whitening', 'duong trang'], ['brightening', 'duong trang'], ['txa', 'tranexamic'], ['vitamin b3', 'niacinamide'], ['b3', 'niacinamide'], ['axit', 'acid'], ['travel', 'du lich'], ['combo', 'bo'], ['tham', 'thamnam'], ['nam', 'thamnam'], ['dom nau', 'thamnam'], ['da dau', 'dadau'], ['da kho', 'dakho'], ['da nhon', 'dadau'], ['cap am', 'duong am']];
  const SKIP = 'cho da loai nao gi la va cua toi minh em ban muon can tim mua san pham hang hada labo dung de co khong duoc tot nhat re mot cai chai tuyp hop tri mo giup lam kieu'.split(' ');
  const LINE = { am: 'advanced nourish thieu am', sang: 'perfect white thamnam xin mau', mun: 'acne care mun nhay cam', lao: 'pro aging lao hoa nep nhan retinol' };
  const STEP = ['tay trang', 'rua mat', 'nuoc duong', 'serum', 'kem duong', 'chong nang spf uv', 'mat na', 'bo du lich mini'];
  /* tên loại sản phẩm: gặp là chỉ tìm trong bước đó */
  const KIND = [['tay trang', 0], ['rua mat', 1], ['chong nang', 5], ['mat na', 6], ['du lich', 7], ['nuoc duong', 2], ['serum', 3], ['kem duong', 4], ['gel duong', 4], ['kem', 4]];
  const cut = (t) => plain(t).split(/[^a-z0-9%+]+/).filter(Boolean);
  let DOC = null, WORDS = null;
  const load = () => { if (DOC) return; DOC = CAT.map((p) => ({ id: p.id, a: new Set(cut(p.name)), b: new Set(cut([p.name, STEP[p.step], LINE[TAG[p.id] || p.need] || '', p.points.join(' '), p.fit, /da dầu|da hỗn hợp/i.test(p.name + p.fit) ? 'dadau' : '', /da khô|da thường/i.test(p.name + p.fit) || p.need === 'am' && p.step === 4 ? 'dakho' : '', p.ing.join(' ')].join(' '))), c: new Set(cut(p.inci || '')) })); WORDS = [...new Set(DOC.flatMap((d) => [...d.b]).concat(['hyaluronic', 'niacinamide', 'retinol', 'ceramide', 'tranexamic', 'collagen'], SAME.flatMap((x) => x[0].split(' '))))].filter((w) => w.length > 3); };
  /* số chữ phải sửa, tính cả lỗi đảo hai chữ cạnh nhau */
  const far = (a, b) => { const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
  const fix = (w) => { if (w.length < 4 || WORDS.some((x) => x.startsWith(w))) return w; const max = w.length > 5 ? 2 : 1; let best = w, n = max + 1; WORDS.forEach((x) => { if (Math.abs(x.length - w.length) > max || x[0] !== w[0]) return; const k = far(w, x); if (k < n) { n = k; best = x; } }); return best; };
  /* trả về { ids, said }: said là câu đã sửa nếu khách gõ sai */
  return (text) => {
    load(); const typed = cut(text), good = typed.map((w) => SKIP.includes(w) ? w : fix(w)); if (!typed.length) return { ids: null, said: '' };
    const said = good.some((x, i) => x !== typed[i]) ? good.join(' ') : ''; let q = ' ' + good.join(' ') + ' ', step = -1;
    SAME.forEach(([a, b]) => { q = q.split(' ' + a + ' ').join(' ' + b + ' '); });
    for (const [k, n] of KIND) if (q.includes(' ' + k + ' ')) { step = n; q = q.replace(' ' + k + ' ', ' '); break; }
    const all = q.trim().split(' ').filter(Boolean), keep = all.filter((w) => !SKIP.includes(w)), w = keep.length || step >= 0 ? keep : all;
    const hit = (set, x) => set.has(x) ? 1 : x.length > 2 && [...set].some((t) => t.startsWith(x)) ? 0.6 : 0;
    const L = DOC.filter((d) => step < 0 || D[d.id].step === step).map((d) => { let s = 0, m = 0; w.forEach((x) => { const v = Math.max(hit(d.a, x) * 5, hit(d.b, x) * 2, hit(d.c, x)); if (v) m++; s += v; }); return { id: d.id, s, m }; });
    const top = Math.max(0, ...L.map((x) => x.m)); if (step < 0 && (!top || top < (w.length < 3 ? w.length : Math.ceil(w.length * 0.6)))) return { ids: [], said };
    return { ids: L.filter((x) => x.m === top).sort((a, b) => b.s - a.s || ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).map((x) => x.id), said };
  };
})();
