/* Bộ symbol của website, vẽ lại theo ý nghĩa các symbol trên hadalabo.com.vn để nét ở mọi cỡ.
   Mỗi symbol nằm trong khung 48 x 48. Nét dùng màu chữ hiện tại, mảng nhạt dùng biến --f.
   Dùng trong index.html: <svg class="sy" viewBox="0 0 48 48"><use href="#sy-ten"></use></svg> */
(() => {
  const f = 'fill="var(--f)" stroke="none"', s = 'fill="currentColor" stroke="none"';
  const drop = (x, y, r, a = '') => `<path ${a} d="M${x} ${y - r * 1.7}c${r * .55} ${r * .8} ${r} ${r * 1.25} ${r} ${r * 1.9}a${r} ${r} 0 0 1-${2 * r} 0c0-${r * .65} ${r * .45}-${r * 1.1} ${r}-${r * 1.9}z"/>`;
  const star = (x, y, r) => `<path ${s} d="M${x} ${y - r}q${r * .16} ${r * .84} ${r} ${r}q-${r * .84} ${r * .16}-${r} ${r}q-${r * .16}-${r * .84}-${r}-${r}q${r * .84}-${r * .16} ${r}-${r}z"/>`;
  /* khuôn mặt dùng chung cho các bước thoa, vỗ, rửa */
  const face = `<path ${f} d="M14 17c0-7 4-11 10-11s10 4 10 11v6c0 7-4 12-10 12s-10-5-10-12z"/><path ${s} d="M13 20C12 9 17 4 24 4s12 5 11 16c-2-1-3-4-3-6-5 1-10 0-13-3-1 4-3 7-6 9z"/><path d="M14.500 20v3c0 7 4 11.500 9.500 11.500S33.500 30 33.500 23v-3M19 22.500q1.500 1.200 3 0M26 22.500q1.500 1.200 3 0M21 28.500q3 2.200 6 0"/>`;
  const hands = '<path d="M5 44c1-6 3-9 6-12l1.500-7c.5-2 3-1.500 3 .5V33M43 44c-1-6-3-9-6-12l-1.500-7c-.5-2-3-1.500-3 .5V33"/>';
  const palm = `<path ${f} d="M4 33c5-3 9-3 13-1h9c3 0 3 4 0 4h-6 9l10-4c3-1 5 2 2 4l-11 6H16L4 41z"/><path d="M4 33c5-3 9-3 13-1h9c3 0 3 4 0 4h-7M27 36h2l10-4c3-1 5 2 2 4l-11 6H16L4 41"/>`;
  const jar = `<rect ${f} x="8" y="24" width="32" height="18" rx="5"/><path d="M8 29a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5zM10 24v-4h28v4"/>`;
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const c = Math.cos(a * Math.PI / 180), d = Math.sin(a * Math.PI / 180), n = (v) => v.toFixed(1); return `<path d="M${n(x + c * (r + 3))} ${n(y + d * (r + 3))}L${n(x + c * (r + 6))} ${n(y + d * (r + 6))}"/>`; }).join('');
  const skin = `<path ${f} d="M4 28c5-3 8-3 13 0s9 3 14 0 8-3 13 0v14H4z"/><path d="M4 28c5-3 8-3 13 0s9 3 14 0 8-3 13 0"/>`;
  const maskS = 'M12 12c4-3 20-3 24 0 2 6 1 14-1 19-2 6-7 10-11 10s-9-4-11-10c-2-5-3-13-1-19z';
  const LIB = {
    /* hiệu quả */
    am: drop(19, 23, 10.5, f) + drop(19, 23, 10.5) + drop(37, 17, 5.500) + '<path d="M13 28c1 3 3 5 6 5"/>',
    lau: `<circle ${f} cx="24" cy="26" r="16"/><path d="M35 14.700A16 16 0 1 1 24 10h4M24 5l5 5-5 5"/>` + drop(24, 25, 6),
    hang: `<path ${f} d="M24 5l15 5v12c0 10-6 17-15 21C15 39 9 32 9 22V10z"/><path d="M24 5l15 5v12c0 10-6 17-15 21C15 39 9 32 9 22V10z"/>` + drop(24, 25, 6),
    tham: '<path d="M12 6v14M24 4v18M36 6v14M8 16l4 4 4-4M20 18l4 4 4-4M32 16l4 4 4-4"/>' + `<path ${f} d="M4 31c5-3 8-3 13 0s9 3 14 0 8-3 13 0v11H4z"/><path d="M4 31c5-3 8-3 13 0s9 3 14 0 8-3 13 0M4 39c5-3 8-3 13 0s9 3 14 0 8-3 13 0"/>`,
    tang: `<path ${f} d="M5 16l19-9 19 9-19 9z"/><path d="M5 16l19-9 19 9-19 9zM5 24l19 9 19-9M5 32l19 9 19-9"/>`,
    chac: face + '<path d="M7 34V20M3.500 24L7 20l3.500 4M41 34V20M37.500 24L41 20l3.500 4M17 42q7 4 14 0"/>',
    sang: `<circle ${f} cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="17"/><path ${s} d="M24 7a17 17 0 0 0 0 34z" opacity=".22"/>` + star(29, 21, 9) + star(18, 32, 4.500) + star(17, 16, 3),
    sach: `<path ${f} d="M4 16h13c4 0 4 5 3 10-1 6-1 14 4 14s5-8 4-14c-1-5-1-10 3-10h13v28H4z"/><path d="M4 16h13c4 0 4 5 3 10-1 6-1 14 4 14s5-8 4-14c-1-5-1-10 3-10h13"/><circle ${s} cx="24" cy="31" r="2"/><circle ${s} cx="22" cy="12" r="2.200"/><circle ${s} cx="29" cy="7" r="1.700"/><path d="M34 11l5-5M39 11V6h-5"/>`,
    khit: `<path ${f} d="M4 20h12c5 0 4 16 8 16s3-16 8-16h12v22H4z"/><path d="M4 20h12c5 0 4 16 8 16s3-16 8-16h12M6 11h11M13 7l4 4-4 4M42 11H31M35 7l-4 4 4 4"/>`,
    ngay7: `<rect ${f} x="7" y="10" width="34" height="32" rx="6"/><rect x="7" y="10" width="34" height="32" rx="6"/><path d="M7 19h34M16 5v9M32 5v9"/><path d="M19 25h10l-6 12" stroke-width="3"/>`,
    xanh: `<path ${f} d="M14 39C6 24 16 9 41 7c1 23-9 35-27 32z"/><path d="M6 43C14 28 22 21 32 16M14 39C6 24 16 9 41 7c1 23-9 35-27 32z"/>`,
    dalieu: `<path ${f} d="M19 6v13L8 37c-2 4 0 6 3 6h26c3 0 5-2 3-6L29 19V6z"/><path d="M16 6h16M19 6v13L8 37c-2 4 0 6 3 6h26c3 0 5-2 3-6L29 19V6M18 32l4.500 4.500L31 28"/>`,
    tangam: drop(18, 25, 10, f) + drop(18, 25, 10) + '<path d="M38 41V10M31 17l7-7 7 7"/>',
    diu: `<path ${f} d="M9 28C3 16 14 6 24 16 34 6 45 16 39 28c-3 6-9 10-15 14C18 38 12 34 9 28z"/><path d="M9 28C3 16 14 6 24 16 34 6 45 16 39 28c-3 6-9 10-15 14C18 38 12 34 9 28z"/>` + drop(24, 28, 4.500),
    mun: face + `<circle ${s} cx="18" cy="26" r="1.500"/><circle ${s} cx="29.500" cy="27.500" r="1.500"/><circle ${s} cx="24" cy="16.500" r="1.300"/><circle cx="37" cy="37" r="7" fill="var(--bgsy,#fff)"/><path d="M33.500 37h7"/>`,
    mat: `<path ${f} d="M4 24c10-15 30-15 40 0-10 15-30 15-40 0z"/><path d="M4 24c10-15 30-15 40 0-10 15-30 15-40 0z"/><circle cx="24" cy="24" r="7"/><circle ${s} cx="24" cy="24" r="3"/>`,
    nang: `<circle ${f} cx="24" cy="24" r="9"/>` + sun(24, 24, 9),
    bay: `<path ${f} d="M43 5c3 3 0 7-3 10l-6 6 5 18-4 4-9-15-8 8 1 6-3 3-4-8-8-4 3-3 6 1 8-8L6 14l4-4 18 5 6-6c3-3 7-6 9-4z"/><path d="M43 5c3 3 0 7-3 10l-6 6 5 18-4 4-9-15-8 8 1 6-3 3-4-8-8-4 3-3 6 1 8-8L6 14l4-4 18 5 6-6c3-3 7-6 9-4z"/>`,
    trangdiem: `<rect ${f} x="8" y="22" width="13" height="21" rx="3"/><path d="M8 25a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3zM11 22v-9l7-6v15M32 43V24M36 43V24M32 43h4M31 24h6l-1-18h-4zM31 10h-3M31 15h-3M31 20h-3M37 10h3M37 15h3M37 20h3"/>`,
    moida: `<circle ${f} cx="17" cy="19" r="12"/><circle cx="17" cy="19" r="12"/><circle cx="31" cy="19" r="12"/><circle cx="24" cy="31" r="12"/>`,
    gop: [[7, 7], [27, 7], [7, 27], [27, 27]].map(([x, y], i) => `<rect ${i % 3 ? '' : f} x="${x}" y="${y}" width="14" height="14" rx="4"/><rect x="${x}" y="${y}" width="14" height="14" rx="4"/>`).join(''),
    /* thành phần */
    khong: `<circle ${f} cx="24" cy="24" r="18"/>` + drop(24, 24, 7) + '<circle cx="24" cy="24" r="18"/><path d="M11.300 11.300l25.400 25.400"/>',
    ph: `<path ${f} d="M6 30a18 18 0 0 1 36 0z"/><path d="M6 30a18 18 0 0 1 36 0M24 30V17M12 30a12 12 0 0 1 3-8M36 30a12 12 0 0 0-3-8"/><circle ${s} cx="24" cy="30" r="3"/><text x="24" y="45" text-anchor="middle" font-size="12" font-weight="700" ${s}>pH</text>`,
    phantu: `<circle ${f} cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="8"/><circle cx="9" cy="13" r="4"/><circle cx="39" cy="11" r="5"/><circle cx="37" cy="38" r="4"/><circle cx="11" cy="37" r="5"/><path d="M12.500 15.500l5 4M35 14.500l-5 4.500M34 35l-4-5M15 33.500l4-4"/>`,
    cay: `<path ${f} d="M24 22C10 22 7 14 7 6c12 0 17 6 17 16zM24 30c0-10 5-15 17-15 0 9-5 15-17 15z"/><path d="M24 44V22C10 22 7 14 7 6c12 0 17 6 17 16M24 30c0-10 5-15 17-15 0 9-5 15-17 15M12 11l12 11"/>`,
    visinh: `<circle ${f} cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="11"/><path d="M24 13V6M24 42v-7M13 24H6M42 24h-7M16 16l-5-5M37 37l-5-5M32 16l5-5M11 37l5-5"/><circle ${s} cx="20" cy="21" r="2"/><circle ${s} cx="28" cy="23" r="1.600"/><circle ${s} cx="23" cy="29" r="1.800"/>`,
    traicay: `<circle ${f} cx="24" cy="26" r="16"/><circle cx="24" cy="26" r="16"/><circle cx="24" cy="26" r="11"/><path d="M24 15v22M14.500 20.500l19 11M33.500 20.500l-19 11M24 10c1-4 4-6 9-6 0 4-4 6-9 6z"/>`,
    dau: `<ellipse ${f} cx="17" cy="30" rx="9" ry="12"/><ellipse cx="17" cy="30" rx="9" ry="12"/><circle cx="17" cy="23" r="2"/><path d="M17 18C18 10 24 6 33 5M26 7c2 5 7 7 13 5-1-5-6-8-13-5z"/>` + drop(36, 33, 6),
    vai: `<path ${f} d="${maskS}"/><path d="${maskS}M17 20q2.500-2 5 0-2.500 2-5 0zM26 20q2.500-2 5 0-2.500 2-5 0zM20 32q4-2 8 0-4 3-8 0zM24 21v6"/>`,
    /* cách dùng */
    giot: palm + drop(24, 17, 6.500, f) + drop(24, 17, 6.500),
    thoa: face + hands,
    rua: face + hands + drop(8, 14, 3, s) + drop(41, 14, 3, s) + drop(4.500, 24, 2, s) + drop(44, 24, 2, s),
    botmat: face + '<circle cx="9" cy="32" r="5" fill="var(--bgsy,#fff)"/><circle cx="39" cy="32" r="5" fill="var(--bgsy,#fff)"/><circle cx="15" cy="39" r="4" fill="var(--bgsy,#fff)"/><circle cx="33" cy="39" r="4" fill="var(--bgsy,#fff)"/><circle cx="24" cy="41" r="4" fill="var(--bgsy,#fff)"/>',
    kem: jar + `<path ${f} d="M14 20c0-6 5-6 9-9 2-1 2-4 5-5 0 3 3 4 3 7s4 3 4 7z"/><path d="M14 20c0-6 5-6 9-9 2-1 2-4 5-5 0 3 3 4 3 7s4 3 4 7"/>`,
    bot: `<path ${f} d="M7 35c-3-8 5-10 8-13 3-4 3-9 10-14 1 6 5 8 5 13 6 0 14 6 11 14-3 6-31 6-34 0z"/><path d="M7 35c-3-8 5-10 8-13 3-4 3-9 10-14 1 6 5 8 5 13 6 0 14 6 11 14-3 6-31 6-34 0zM15 31c5-1 9-3 11-8"/>`,
    bong: `<ellipse ${f} cx="19" cy="27" rx="14" ry="14"/><circle cx="19" cy="27" r="14"/><circle cx="19" cy="27" r="9" stroke-dasharray="2 4"/>` + drop(38, 16, 5.500) + drop(41, 34, 3, s),
    ngaydem: `<path ${f} d="M24 6a18 18 0 0 0 0 36z"/><circle cx="24" cy="24" r="18"/><path d="M24 6v36M31 15a9 9 0 1 0 5 15 10 10 0 0 1-5-15"/><path d="M18 24h.01M18 16l-2-2M18 32l-2 2M14 24h-3"/><path ${s} d="M24 18a6 6 0 0 0 0 12z"/>`,
    sangsom: `<path ${f} d="M12 34a12 12 0 0 1 24 0z"/><path d="M4 34h40M10 41h28M12 34a12 12 0 0 1 24 0M24 16V9M10 21l-4-4M38 21l4-4"/>`,
    dem: `<path ${f} d="M38 29A17 17 0 1 1 20 9a14 14 0 0 0 18 20z"/><path d="M38 29A17 17 0 1 1 20 9a14 14 0 0 0 18 20z"/>` + star(34, 13, 6),
    tiep: `<rect ${f} x="5" y="18" width="13" height="24" rx="3"/><path d="M5 21a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM8 18V9h7v9M24 29h18M35 22l7 7-7 7"/>`,
    dapmat: `<path ${f} d="${maskS}"/><path d="${maskS}M18 21h4M26 21h4M21 32h6"/><circle cx="37" cy="36" r="8" fill="var(--bgsy,#fff)"/><path d="M37 31v5l3.500 2"/>`,
    xe: `<path ${f} d="M10 12h28v31H10z"/><path d="M10 12h28v31H10zM10 20h28M14 12l4-7M30 5l8 7M22 5h4"/>` + drop(24, 33, 5),
    lamnuoc: `<path ${f} d="M9 20c0-5 4-9 9-9h12v8H20c-2 0-3 1-3 3v2H9z"/><path d="M9 24v-4c0-5 4-9 9-9h12v8H20c-2 0-3 1-3 3v2zM30 9h6v12h-6zM22 11V5M17 5h10"/>` + drop(13, 34, 4) + drop(13, 45, 2.500, s) + drop(25, 37, 3),
    nho: `<circle ${f} cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="18"/><path d="M24 14v13" stroke-width="3"/><circle ${s} cx="24" cy="34" r="2.200"/>`,
    /* cửa hàng */
    sao: `<path ${f} d="M24 5l6 12 13 2-9.500 9 2.500 13-12-6-12 6 2.500-13L5 19l13-2z"/><path d="M24 5l6 12 13 2-9.500 9 2.500 13-12-6-12 6 2.500-13L5 19l13-2z"/>`,
    doi: `<path ${f} d="M12 16h24v24H12z"/><path d="M12 16h24v24H12zM12 24h24M20 16v8M28 16v8M8 10a22 22 0 0 1 32 0M40 4v6h-6"/>`,
    xeg: `<path ${f} d="M3 13h25v21H3z"/><path d="M8 34H3V13h25v21H18M28 20h9l8 8v6h-4M31 34h-3"/><circle cx="13" cy="35" r="5"/><circle cx="36" cy="35" r="5"/>`,
    hoi: `<path ${f} d="M6 8h36v26H22l-9 8v-8H6z"/><path d="M6 8h36v26H22l-9 8v-8H6zM15 18h18M15 25h11"/>`,
    khokhao: face + '<path d="M17 24l2 3-2 3M31 24l-2 3 2 3M24 15v3"/>',
    xin: `<circle ${f} cx="24" cy="24" r="17"/><path d="M41 24a17 17 0 1 1-34 0 17 17 0 0 1 34 0M17 21h4M27 21h4M18 32q6-4 12 0"/><circle ${s} cx="14" cy="27" r="1.500"/><circle ${s} cx="33" cy="28" r="1.500"/>`,
    nhan: face + '<path d="M10 14q-4 6-3 12M38 14q4 6 3 12M16 25l-2 1M32 25l2 1M14 29l2-1M34 29l-2-1M20 38h8M21 42h6"/>',
    batdau: `<circle ${f} cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="18"/><path ${s} d="M32 16l-5 11-11 5 5-11z"/>`,
    tuyp: `<path ${f} d="M12 5h24l-4 28H16z"/><path d="M12 5h24l-4 28H16zM18 33h12v9H18zM12 10h24"/>`
  };
  const box = document.createElement('div'); box.hidden = true;
  box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + Object.entries(LIB).map(([k, v]) => `<symbol id="sy-${k}" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${v}</g></symbol>`).join('') + '</svg>';
  document.body.prepend(box); window.SYMBOLS = Object.keys(LIB);
})();
