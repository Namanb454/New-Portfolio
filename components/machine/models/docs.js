/* eslint-disable */
// Every document on the page is drawn here, in units of 1000 x 1414 (A4). No image files.
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SANS = 'Helvetica,Arial,sans-serif', MONO = '"Courier New",Courier,monospace', SERIF = '"Times New Roman",Times,serif';
export const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function page(scale, tint, fn) {
  const c = document.createElement('canvas'); c.width = 1000 * scale; c.height = 1414 * scale; const g = c.getContext('2d'); g.scale(scale, scale);
  g.fillStyle = tint; g.fillRect(0, 0, 1000, 1414);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '70,60,40'},${rnd() * .05})`; g.fillRect(rnd() * 1000, rnd() * 1414, 1 + rnd() * 9, 1 + rnd() * 2); } // fibres
  const marks = {}, t = (s, x, y, size = 21, o = {}) => { g.fillStyle = o.c || '#1b1c20'; g.font = `${o.w || 400} ${size}px ${o.f || SANS}`; g.textAlign = o.a || 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); const w = g.measureText(s).width; if (o.m) marks[o.m] = [(o.a === 'right' ? x - w : x) - 9, y - size * .92, w + 18, size * 1.28]; };
  const line = (x1, y1, x2, y2, w = 1.5, col = '#1b1c20') => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  fn(g, t, line);
  for (const y of [471, 942]) { const q = g.createLinearGradient(0, y - 7, 0, y + 7); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.48, 'rgba(0,0,0,.05)'); q.addColorStop(.52, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, y - 7, 1000, 14); } // letter folds
  return { canvas: c, marks };
}
function barcode(g, x, y, w, h) { g.fillStyle = '#16171a'; let p = x; while (p < x + w) { const b = 1.5 + rnd() * 5; g.fillRect(p, y, b, h); p += b + 1.5 + rnd() * 5; } }
function sign(g, x, y, col = '#1d2f86') { g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); let px = x, py = y; for (let i = 0; i < 9; i++) { const nx = px + 12 + rnd() * 20, ny = y - 28 + rnd() * 48; g.bezierCurveTo(px + 14, py - 46 * rnd(), nx - 16, ny + 34 * rnd(), nx, ny); px = nx; py = ny; } g.stroke(); }

function table(g, t, line, y, cols, rows, o = {}) {
  line(80, y, 920, y, 2.5); cols.forEach(([h, x, a]) => t(h, x, y + 30, 17, { w: 700, a })); line(80, y + 44, 920, y + 44); let Y = y + 84;
  rows.forEach((r, i) => { r.forEach((v, j) => t(v, cols[j][1], Y, 20, { a: cols[j][2], f: o.f, w: o.f === MONO ? 700 : 400, m: o.mark && o.mark[0] === i && o.mark[1] === j ? 'cell' : null })); Y += o.h || 46; }); line(80, Y - 22, 920, Y - 22); return Y;
}
const COLS = [['Description', 80], ['Qty', 560, 'right'], ['Unit price', 730, 'right'], ['Amount', 920, 'right']];

export function invoice(s = 1.6) {
  return page(s, '#fbfbf9', (g, t, line) => {
    g.fillStyle = '#c33b2b'; g.beginPath(); g.arc(112, 118, 32, 0, 7); g.fill(); g.fillStyle = '#fbfbf9'; g.beginPath(); g.arc(122, 118, 17, 0, 7); g.fill();
    t('Harrow Office Supply', 164, 112, 32, { w: 700, m: 'from' }); t('18 Mill Lane, Dayton, OH 45402', 164, 142, 18); t('INVOICE', 920, 126, 46, { w: 700, a: 'right' });
    line(80, 196, 920, 196, 1); t('Bill to', 80, 240, 17, { w: 700 }); t('Northfield Clinics', 80, 270, 22); t('400 Garden Street', 80, 298, 20); t('Columbus, OH 43215', 80, 326, 20);
    [['Invoice number', 'H-2291'], ['Order number', 'PO-0874'], ['Invoice date', '15 Dec 2026'], ['Due date', '14 Jan 2027']].forEach(([a, b], i) => { t(a, 590, 240 + i * 32, 19, { w: 700 }); t(b, 920, 240 + i * 32, 21, { a: 'right', m: i === 3 ? 'due' : null }); });
    let y = table(g, t, line, 420, COLS, [['Toner cartridge, black', '12', '185.00', '2,220.00'], ['A4 paper, box of 5 reams', '40', '38.50', '1,540.00'], ['Label printer', '1', '1,000.00', '1,000.00'], ['Delivery', '1', '60.00', '60.00']], { h: 56, mark: [2, 3] });
    t('Subtotal', 640, y + 26, 21); t('4,820.00', 920, y + 26, 21, { a: 'right' }); t('Tax (exempt)', 640, y + 64, 21); t('0.00', 920, y + 64, 21, { a: 'right' }); line(630, y + 86, 920, y + 86, 2.5); t('Total due', 640, y + 128, 29, { w: 700 }); t('$4,820.00', 920, y + 128, 31, { w: 700, a: 'right', m: 'total' });
    t('Payment', 80, 1080, 18, { w: 700 }); ['Bank transfer within 30 days of the invoice date.', 'Please quote the invoice number with your payment.', 'Late payments may be charged interest at 1.5% a month.'].forEach((l, i) => t(l, 80, 1112 + i * 28, 18));
    barcode(g, 80, 1242, 300, 58); t('H-2291-0874', 80, 1326, 16, { f: MONO }); t('Page 1 of 1', 920, 1326, 16, { a: 'right' });
  });
}
export function order(s = 1.6) {
  return page(s, '#f7efc4', (g, t, line) => {
    t('PURCHASE ORDER', 80, 126, 44, { w: 700 }); t('Northfield Clinics', 920, 112, 26, { w: 700, a: 'right' }); t('400 Garden Street, Columbus, OH 43215', 920, 140, 17, { a: 'right' }); line(80, 196, 920, 196, 4);
    t('Supplier', 80, 240, 17, { w: 700 }); t('Harrow Office Supply', 80, 270, 22); t('18 Mill Lane', 80, 298, 20); t('Dayton, OH 45402', 80, 326, 20);
    [['Order number', 'PO-0874'], ['Order date', '1 Dec 2026'], ['Ordered by', 'Purchasing']].forEach(([a, b], i) => { t(a, 590, 240 + i * 32, 19, { w: 700 }); t(b, 920, 240 + i * 32, 21, { a: 'right' }); });
    let y = table(g, t, line, 420, COLS, [['Toner cartridge, black', '12', '185.00', '2,220.00'], ['A4 paper, box of 5 reams', '40', '38.50', '1,540.00'], ['Label printer', '1', '460.00', '460.00'], ['Delivery', '1', '60.00', '60.00']], { h: 56, mark: [2, 3], f: MONO });
    line(630, y + 14, 920, y + 14, 2.5); t('Order total', 640, y + 58, 27, { w: 700 }); t('$4,280.00', 920, y + 58, 30, { w: 700, a: 'right', m: 'total' });
    t('Approved by', 80, 1130, 18, { w: 700 }); line(80, 1230, 430, 1230); sign(g, 110, 1208); t('Buyer’s copy', 920, 1326, 17, { a: 'right' });
  });
}
export function letter(o, s = 1.2) {
  return page(s, o.tint || '#fbfbf9', (g, t, line) => {
    t(o.from, 80, 130, 30, { w: 700, f: o.f }); t(o.addr, 80, 160, 17, { f: o.f }); if (o.date) t(o.date, 920, 130, 20, { a: 'right', f: o.f }); line(80, 196, 920, 196, o.rule || 1.5); t(o.title, 80, 268, o.big || 34, { w: 700, f: o.f }); let y = 330;
    for (const p of o.body) { if (p === '') { y += 20; continue; } const m = p[0] === '*', h = p[0] === '#'; t(p.replace(/^[*#]/, ''), 80, y, h ? 21 : 22, { f: o.f, w: h ? 700 : 400, m: m ? 'hit' : null }); y += 34; }
    if (o.rows) { y = table(g, t, line, y + 6, o.cols, o.rows, { h: 48, f: o.f }); t(o.sum[0], 80, y + 30, 25, { w: 700, f: o.f }); t(o.sum[1], 920, y + 30, 27, { w: 700, a: 'right', f: o.f, m: 'hit' }); }
    if (o.sign) { sign(g, 90, 1220); line(80, 1244, 430, 1244); t(o.sign, 80, 1274, 18, { f: o.f }); } t(o.foot || 'Page 1', 920, 1326, 16, { a: 'right', f: o.f });
  });
}
export const lease = () => letter({ from: 'Alder Street Properties', addr: '9 Alder Street, Columbus, OH', title: 'Commercial Lease Agreement', f: SERIF, rule: 3, sign: 'For the Landlord', foot: 'Page 3 of 18', body: ['#4. Term', '4.1  The Tenant takes the Premises for a term of five years beginning', 'on 1 October 2023.', '*4.2  The term ends on 30 September 2028.', '4.3  The Tenant may ask to renew by giving written notice no later than', 'six months before the end of the term.', '', '#5. Rent', '5.1  Rent is payable monthly in advance on the first day of each month.', '5.2  Rent is reviewed once a year, on the anniversary of the start date.', '5.3  The Landlord must give sixty days’ written notice of any change.', '', '#6. Repairs', '6.1  The Tenant keeps the interior in good repair and condition.', '6.2  The Landlord is responsible for the roof, the structure and the', 'shared areas of the Building.', '', '#7. Use', '7.1  The Premises may be used as offices and for no other purpose', 'without the Landlord’s consent in writing.'] });
export const freight = () => letter({ from: 'Tri-County Freight', addr: 'Depot 4, Route 33, Lancaster, OH', date: '31 Mar 2026', title: 'Statement for March 2026', tint: '#eef3fb', f: MONO, big: 30, body: ['Customer: Northfield Clinics', 'Account:  NC-1180', ''], cols: [['Delivery', 80], ['Date', 520], ['Amount', 920, 'right']], rows: [['Pallet, Dayton to Columbus', '6 Mar', '812.00'], ['Pallet, Akron to Columbus', '17 Mar', '764.40'], ['Pallet, Dayton to Columbus', '27 Mar', '740.00']], sum: ['Total for March', '$2,316.40'] });
export const prices = () => letter({ from: 'Corden Packaging', addr: '2200 Harbor Road, Toledo, OH', date: '4 Dec 2026', title: 'A change to our prices', sign: 'Accounts team', body: ['Dear customer,', '', 'Thank you for your business this year. The cost of board and', 'transport has gone up, and we have held our prices for as long', 'as we could.', '', '*Our prices will rise by 6% from 1 February 2027.', '', 'Orders placed before that date will be charged at the current', 'price, even if they are delivered later.', '', 'If you have any questions, please contact your account manager.', '', 'Yours faithfully,'] });
export const policy = () => letter({ from: 'Meridian Mutual', addr: 'Business insurance', date: 'Policy MM-55210', title: 'Your policy at a glance', tint: '#fbeef0', rule: 5, foot: 'Page 1 of 24', body: ['#Insured', 'Northfield Clinics, 400 Garden Street, Columbus, OH', '', '#Period of cover', '1 July 2026 to 30 June 2027', '', '#What is covered', 'Buildings and contents, including medical equipment', 'Business interruption for up to twelve months', 'Public liability', '', '#What you pay if you claim', '*You pay the first $2,500 of each claim.', 'Claims for water damage are assessed separately.', '', '#How to claim', 'Call us within fourteen days of the event. Keep damaged items', 'until an assessor has seen them.'] });
export const request = () => letter({ from: 'Payment request', addr: 'Prepared by Foolscap. Waiting for a person.', date: '18 Dec 2026', title: 'Harrow Office Supply', big: 44, body: ['Invoice H-2291, corrected by the supplier to match order PO-0874.', ''], cols: [['Item', 80], ['Qty', 560, 'right'], ['Amount', 920, 'right']], rows: [['Toner cartridge, black', '12', '2,220.00'], ['A4 paper, box of 5 reams', '40', '1,540.00'], ['Label printer', '1', '460.00'], ['Delivery', '1', '60.00']], sum: ['To pay by 14 Jan 2027', '$4,280.00'], foot: 'Request 0412' });
const statement = () => letter({ from: 'First Lakes Bank', addr: 'Business checking', date: 'November 2026', title: 'Account statement', tint: '#f3f8f1', rule: 6, body: [], cols: [['Date', 80], ['Details', 220], ['Amount', 920, 'right']], rows: Array.from({ length: 16 }, (_, i) => [`${2 + i} Nov`, ['Card payment', 'Transfer received', 'Direct debit', 'Check deposit'][i % 4], money(40 + rnd() * 2400).slice(1)]), sum: ['Closing balance', '$48,102.77'] });
const receipt = () => page(1, '#fdfdfc', (g, t, line) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, 1000, 1414); g.save(); g.translate(500, 700); g.rotate(-.04); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-212, -588, 440, 1190); g.fillStyle = '#fffefa'; g.fillRect(-220, -600, 440, 1190); const m = (s, y, z = 24, a = 'center', x = 0) => t(s, x, y, z, { f: MONO, a, w: 700 }); m('LAKESIDE HARDWARE', -530, 30); m('Store 12  Reg 3', -490); let y = -400; for (const [n, p] of [['Extension lead', 18.99], ['LED bulb x6', 27.5], ['Door closer', 41], ['Batteries AA', 12.49], ['Cable ties', 6.25]]) { m(n, y, 23, 'left', -190); m(p.toFixed(2), y, 23, 'right', 190); y += 46; } m('TOTAL', y + 30, 34, 'left', -190); m('106.23', y + 30, 34, 'right', 190); m('CARD ****4410', y + 100); m('THANK YOU', y + 160); barcode(g, -150, y + 220, 300, 90); g.restore(); });
const handwritten = () => page(1, '#fdf9e6', (g, t, line) => { for (let y = 160; y < 1380; y += 44) line(0, y, 1000, y, 1.2, '#a9c4e6'); line(130, 0, 130, 1414, 2, '#e39a9a'); for (let y = 148; y < 1000; y += 44) { let x = 150; const end = 500 + rnd() * 400; while (x < end) { const w = 40 + rnd() * 90; g.strokeStyle = '#24367f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); for (let q = x; q < x + w; q += 9) g.quadraticCurveTo(q + 3, y - 8 - rnd() * 20, q + 9, y - rnd() * 4); g.stroke(); x += w + 18; } } });

// 4 x 2 sheet of documents for the hundreds of loose pages
export function atlas(cell) {
  const c = document.createElement('canvas'), w = cell, h = Math.round(cell * 1.414); c.width = w * 4; c.height = h * 2; const g = c.getContext('2d');
  [invoice(1), lease(), freight(), statement(), order(1), receipt(), policy(), handwritten()].forEach((d, i) => g.drawImage(d.canvas, (i % 4) * w, (i >> 2) * h, w, h)); return c;
}
export function stampInk(text, col) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 360; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = col; g.lineWidth = 20; g.beginPath(); g.roundRect(24, 24, 976, 312, 34); g.stroke(); g.lineWidth = 5; g.beginPath(); g.roundRect(50, 50, 924, 260, 20); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 200; do g.font = `700 ${z -= 4}px "Schibsted Grotesk",Helvetica,sans-serif`; while (g.measureText(text).width > 850); g.fillText(text, 512, 190);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.globalAlpha = rnd() * .75; const r = rnd() ** 5 * 9 + .6; g.beginPath(); g.arc(rnd() * 1024, rnd() * 360, r, 0, 7); g.fill(); } return c;
}
