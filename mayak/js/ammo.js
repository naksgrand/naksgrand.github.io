// Магазин на экране боя: сколько патронов осталось и сколько выстрелено. Один рисунок равен одному патрону;
// в очень больших магазинах один рисунок стоит за несколько, точное число всегда написано рядом.
const AMMO = (() => {
  const INK = '#0b2730', MOST = 50, ROW = 25; let cv, g, was = '';
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  // рисунки в клетке 1 на 1: контур, левая светлая грань, правая тёмная, вторая деталь
  const BULLET = [[.5, 0], [.8, .2], [.8, .38], [.95, .46], [.95, .86], [1, .9], [1, 1], [0, 1], [0, .9], [.05, .86], [.05, .46], [.2, .38], [.2, .2]];
  const SHAPES = {
    bullet: { body: BULLET, cut: .4, top: ['#ff8a6c', '#d8402f'], low: ['#ffd968', '#d99a10'] },
    shell: { body: [[.08, .06], [.92, .06], [.92, .7], [1, .72], [1, 1], [0, 1], [0, .72], [.08, .7]], cut: .68, top: ['#f0604c', '#b93223'], low: ['#ffd968', '#d99a10'], wide: 1.5 },
    drop: { body: [[.5, 0], [.95, .55], [.9, .82], [.65, 1], [.35, 1], [.1, .82], [.05, .55]], cut: 0, low: ['#9be4f5', '#3aa5c9'], wide: 1.5 },
    flame: { body: [[.55, 0], [.8, .35], [1, .3], [.95, .8], [.7, 1], [.3, 1], [.05, .8], [.05, .5], [.3, .5]], cut: 0, low: ['#ffc23e', '#ef5a24'], wide: 1.4 },
    cell: { body: [[.3, 0], [.7, 0], [.7, .1], [1, .1], [1, 1], [0, 1], [0, .1], [.3, .1]], cut: .34, top: ['#fff6dc', '#cdbb8e'], low: ['#b58cff', '#7a4fd0'], wide: 1.3 },
    nail: { body: [[0, 0], [1, 0], [1, .14], [.68, .14], [.68, .75], [.5, 1], [.32, .75], [.32, .14], [0, .14]], cut: 0, low: ['#e8f1f2', '#93a9b0'] },
    ball: { body: [[.3, .2], [.7, .2], [1, .45], [1, .72], [.7, 1], [.3, 1], [0, .72], [0, .45]], cut: 0, low: ['#ffd968', '#d99a10'], wide: 2.4 },
    rocket: { body: [[.5, 0], [.85, .28], [.85, .72], [1, 1], [0, 1], [.15, .72], [.15, .28]], cut: .3, top: ['#f0604c', '#b93223'], low: ['#fff6dc', '#c9b88a'], wide: 1.6 },
  };
  const KIND = { water: 'drop', dart: 'nail', ball: 'ball', nail: 'nail', flare: 'rocket', harpoon: 'nail', grenade: 'ball', flame: 'flame', rocket: 'rocket', bolt: 'cell', cannon: 'ball', storm: 'cell', frost: 'drop', boomer: 'ball', bee: 'nail', vortex: 'cell', horn: 'shell' };
  const kind = G => SHAPES[KIND[G.shot] || (G.sound === 'laser' ? 'cell' : G.pellets > 1 ? 'shell' : 'bullet')];
  function one(S, x, y, w, h, live) {
    const at = q => q.map(([a, b]) => [x + a * w, y + b * h]), o = Math.min(1.3, w * .16);
    if (!live) { g.globalAlpha = .5; poly(at(S.body), '#5f8794'); g.globalAlpha = 1; poly(at(S.body).map(([a, b]) => [x + w / 2 + (a - x - w / 2) * (1 - 2 * o / w), y + h / 2 + (b - y - h / 2) * (1 - 2 * o / h)]), INK); return; } // выстрелен: пустой контур
    g.save(); g.beginPath(); at(S.body).forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.clip();
    const c = y + S.cut * h; for (const [t, y0, y1] of [[S.top, y, c], [S.low, c, y + h]]) if (t && y1 > y0) { g.fillStyle = t[0]; g.fillRect(x, y0, w * .55, y1 - y0); g.fillStyle = t[1]; g.fillRect(x + w * .55, y0, w * .45, y1 - y0); }
    if (S.top) { g.fillStyle = INK; g.globalAlpha = .55; g.fillRect(x, c - .5, w, 1); g.globalAlpha = 1; } g.restore();
  }
  // left: сколько осталось, all: сколько помещается, fill: перезарядка от 0 до 1 или -1, room: самая большая ширина
  function draw(G, left, fill, room) {
    if (!cv) { cv = document.getElementById('mag'); g = cv.getContext('2d'); }
    const all = G.magazine, k = Math.ceil(all / MOST), n = Math.ceil(all / k), live = fill < 0 ? Math.ceil(left / k) : Math.floor(fill * n), dpr = Math.min(3, devicePixelRatio || 1), key = [G.id, live, fill >= 0, room, dpr].join(); if (key === was) return; was = key;
    const S = kind(G), rows = Math.ceil(n / ROW), per = Math.ceil(n / rows), h = rows > 1 ? 15 : 22, big = n <= 10 ? 1.25 : 1, w = Math.min(h * .4 * (S.wide || 1) * big, room / per - 1.4), step = w + Math.max(1.4, Math.min(3, w * .25)), W = Math.ceil(per * step + 13), H = rows * (h + 3) + 9;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // обойма: тёмный короб со срезанными углами и стальным дном
    const box = (a, t) => [[a + 5, a], [W - a - 5, a], [W - a, a + 5], [W - a, t], [W - a - 4, t], [a + 4, t], [a, t], [a, a + 5]];
    poly(box(0, H), INK); poly(box(1.5, H - 1.5), '#1b4552'); poly([[1.5, H - 5], [W - 1.5, H - 5], [W - 1.5, H - 1.5], [1.5, H - 1.5]], '#9fb4ba');
    for (let i = 0; i < n; i++) one(S, 7 + (i % per) * step, 4 + Math.floor(i / per) * (h + 3), w, h, i < live);
    // черта между оставшимися и выстрелянными
    if (fill < 0 && live > 0 && live < n) { const r = Math.floor(live / per), x = 7 + (live % per) * step - (step - w) / 2; g.fillStyle = '#fff6dc'; g.fillRect(x - 1, 3 + r * (h + 3), 2, h + 2); }
    cv.style.opacity = fill < 0 ? 1 : .8;
  }
  return { draw };
})();
