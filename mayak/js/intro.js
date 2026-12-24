// Сценки: проигрыватель и вступление (как Капитан Спрут украл огонь маяка). Плавания между островами и финал лежат в tales.js.
// Каждая идёт один раз, пересмотреть можно в настройках. Всё снято прямо в игре: те же модели и острова, только своя камера.
// Хранится в браузере: mayak-intro (вступление), mayak-tale (остальные; won: Спрут побеждён, а финал ещё не показан).
// Сценка состоит из кадров (shots). d: сколько секунд, cam: откуда и куда смотрит камера в начале и в конце, cues: что происходит в какую секунду,
// run: движение, каждый кадр, pose: поза Тихона поверх обычной.
const INTRO = (() => {
  const T = THREE, KEY = 'mayak-intro', TALE = 'mayak-tale', $ = id => document.getElementById(id), V = (x, y, z) => new T.Vector3(x, y, z);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, part = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
  let g, on = false, next = null, n = -1, t = 0, time = 0, fired = 0, props = null, iris = null, line = null, bolt = 0, jolt = 0, dark = 0, glowAt = null, R = null, cur = null, sky = null;
  const seen = new Set(), reels = {}; let won = false;
  try { const o = JSON.parse(localStorage.getItem(TALE) || '{}'); for (const k of o.seen || []) seen.add(k); won = !!o.won; } catch (e) {} try { if (localStorage.getItem(KEY)) seen.add('start'); } catch (e) {}
  const store = () => { try { if (seen.has('start')) localStorage.setItem(KEY, '1'); localStorage.setItem(TALE, JSON.stringify({ seen: [...seen].filter(k => k !== 'start'), won })); } catch (e) {} };

  // ---------- где что стоит ----------
  const PORCH = { x: -1.5, z: -21.5 }, LAMP = V(-7, 10.2, -29);
  // пляж за маяком: o: сколько метров от кромки воды в море (минус: на сушу), s: вдоль берега
  let DIR, OUT; const coast = a => { DIR = a; OUT = Math.atan2(Math.cos(a), Math.sin(a)); }; coast(-2.18);
  const at = (o, s = 0, y = 0) => { const r = g.shore(DIR) * 0.978 + o; return V(Math.cos(DIR) * r - Math.sin(DIR) * s, y, Math.sin(DIR) * r + Math.cos(DIR) * s); };
  const NIGHT = { night: true, sky: '#2b4060', hemi: ['#9db6e6', '#36405c', 1.25], sun: ['#a9c0f5', 1.5], water: '#255a80', foam: '#a9c2d4', fog: [30, 105], clouds: 0.8, steep: 13 };

  // ---------- вещи для сценки ----------
  function build() {
    const { merge, box, ball, cyl, cone, wedge, seg, strand } = MODELS.kit, wood = '#7a4526', woodL = '#a86b3a', red = '#c9402f', cream = '#f3e6cd', iron = '#3f3b47', brass = '#d99a2b', hot = (r, a, b) => new T.Color().setRGB(r, a, b);
    const p = { all: new T.Group() }, add = (k, geo, m) => { const o = p[k] = g.mesh(geo, m); p.all.add(o); return o; };
    // навес со столиком
    const porch = []; for (const x of [-2, 2]) for (const z of [-1.3, 1.3]) porch.push([cyl(0.07, 0.09, z > 0 ? 3 : 3.5, 6), wood, [x, z > 0 ? 1.5 : 1.75, z]]);
    for (let i = 0; i < 8; i++) porch.push([box(0.56, 0.08, 3.2), i % 2 ? red : cream, [-1.96 + i * 0.56, 3.28, 0], [0.17, 0, 0]], [cone(0.3, 0.42, 3), i % 2 ? red : cream, [-1.96 + i * 0.56, 2.86, 1.56], [Math.PI, 0.5, 0], [1, 1, 0.3]]);
    porch.push([cyl(0.72, 0.68, 0.1, 9), woodL, [1.25, 0.8, 0.5]], [cyl(0.4, 0.46, 0.76, 9), wood, [1.25, 0.38, 0.5]], ...[0.14, 0.6].map(y => [cyl(0.47, 0.47, 0.07, 9), iron, [1.25, y, 0.5]]), [cyl(0.36, 0.32, 0.3, 8), woodL, [0, 0.15, -0.05]],
      [cyl(0.2, 0.24, 0.4, 9), brass, [1.5, 1.1, 0.3]], [cyl(0.25, 0.2, 0.08, 9), brass, [1.5, 1.33, 0.3]], [cyl(0.12, 0.2, 0.12, 9), brass, [1.5, 1.43, 0.3]], [cyl(0.16, 0.2, 0.08, 9), '#a86f1c', [1.5, 0.89, 0.3]], [box(0.08, 0.06, 0.14), '#a86f1c', [1.42, 1.0, 0.54], [0, -0.4, 0]], ...[-1, 1].map(s => [box(0.12, 0.05, 0.05), wood, [1.5 + s * 0.28, 1.18, 0.3]]), // самовар
      [cyl(0.2, 0.15, 0.05, 9), '#f1ece6', [1.55, 0.88, 0.86]], ...[0, 1, 2].map(i => [new T.TorusGeometry(0.075, 0.035, 4, 7), '#cc8a3c', [1.5 + i * 0.07, 0.92 + i * 0.015, 0.84 + (i % 2) * 0.05], [Math.PI / 2, 0, i]])); // баранки
    add('porch', merge(porch)).position.set(PORCH.x, 0, PORCH.z);
    add('lantern', merge([[cyl(0.13, 0.13, 0.26, 7), hot(2.8, 1.9, 0.7), [0, 0, 0]]]), g.hot); p.lantern.castShadow = false;
    add('cage', merge([[cyl(0.17, 0.17, 0.05, 7), iron, [0, -0.16, 0]], [cyl(0.06, 0.18, 0.12, 7), iron, [0, 0.19, 0]], [cyl(0.015, 0.015, 0.5, 4), iron, [0, 0.45, 0]], ...[0, 1.57, 3.14, 4.71].map(a => [box(0.02, 0.3, 0.02), iron, [Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15]])]));
    for (const k of ['lantern', 'cage']) p[k].position.set(PORCH.x - 1.15, 2.45, PORCH.z + 1.35);
    // кружка и чайник
    add('mug', merge([[cyl(0.17, 0.14, 0.28, 9), '#3f7fb0', [0, 0, 0]], [cyl(0.175, 0.175, 0.04, 9), cream, [0, 0.13, 0]], [cyl(0.14, 0.14, 0.02, 9), '#8a4a1c', [0, 0.15, 0]], [new T.TorusGeometry(0.09, 0.028, 4, 8), '#3f7fb0', [0.2, 0, 0]]]));
    add('pot', merge([[ball(0.24, 1), red, [0, 0, 0], [0, 0, 0], [1, 0.85, 1]], [cyl(0.12, 0.15, 0.05, 8), cream, [0, 0.2, 0]], [ball(0.05, 0), brass, [0, 0.26, 0]], [seg([0.17, -0.02, 0], [0.42, 0.2, 0], 0.075, 0.04, 6), red], [new T.TorusGeometry(0.15, 0.03, 4, 8, 3.6), iron, [-0.22, 0.02, 0], [0, 0, 1.4]], ...[0, 1, 2, 3].map(i => [ball(0.045, 0), cream, [Math.sin(i * 1.57 + 0.5) * 0.2, -0.02, Math.cos(i * 1.57 + 0.5) * 0.2]])]));
    add('tea', new T.CylinderGeometry(0.022, 0.03, 1, 5).translate(0, -0.5, 0), new T.MeshBasicMaterial({ color: '#c8762c' })); p.tea.castShadow = false;
    // целая лодка: такая же, как разбитые на берегу
    const half = [[-1.5, 0.5], [-0.7, 0.8], [0.25, 0.82], [1.05, 0.55], [1.75, 0.04]], boat = [[box(1.1, 0.08, 2.5), '#5c3d28', [0, 0.1, 0]], [box(1.06, 0.5, 0.1), '#3f8a80', [0, 0.42, -1.5]], [box(0.14, 0.85, 0.16), '#2f6d68', [0, 0.5, 1.78], [0.2, 0, 0]], [box(1.5, 0.08, 0.32), '#b87a45', [0, 0.42, -0.35]], [box(1.0, 0.08, 0.28), woodL, [0, 0.46, 0.8]]];
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) { const [z0, w0] = half[i], [z1, w1] = half[i + 1], up = i === 3 ? 0.18 : 0, l = Math.hypot(z1 - z0, w1 - w0), a = Math.atan2((w1 - w0) * x, z1 - z0), mx = x * (w0 + w1) / 2, mz = (z0 + z1) / 2;
      boat.push([box(0.1, 0.34, l + 0.04), '#2f6d68', [mx * 0.86, 0.22, mz], [0, a, x * -0.25]], [box(0.1, 0.3, l + 0.06), '#3f8a80', [mx, 0.5 + up / 2, mz], [-up / 2, a, x * -0.12]], [box(0.17, 0.07, l + 0.08), '#5aa89a', [mx * 1.02, 0.67 + up / 2, mz], [-up / 2, a, 0]]); }
    add('boat', merge(boat));
    add('oar', merge([[cyl(0.045, 0.05, 2.1, 6), woodL, [0, 0, 0]], [wedge(0.3, 0.6, 0.06, 0.6, 1), cream, [0, -1.25, 0]], [box(0.31, 0.1, 0.07), red, [0, -1.42, 0]], [cyl(0.07, 0.07, 0.12, 6), wood, [0, 1.05, 0]]]));
    add('hammer', merge([[cyl(0.035, 0.04, 0.62, 6), woodL, [0, 0.16, 0]], [box(0.16, 0.16, 0.36), iron, [0, 0.48, 0]], [box(0.17, 0.17, 0.07), '#8a8790', [0, 0.48, 0.17]]]));
    add('cup', merge([[cyl(0.25, 0.2, 0.4, 9), '#3f7fb0', [0, 0, 0]], [cyl(0.255, 0.255, 0.05, 9), cream, [0, 0.19, 0]], [cyl(0.21, 0.21, 0.02, 9), '#8a4a1c', [0, 0.21, 0]]])); // большая кружка Спрута
    // обломки лодки
    const chips = [merge([[box(0.2, 0.06, 1.15), '#3f8a80', [0, 0, 0]], [cone(0.1, 0.24, 3), '#5aa89a', [0, 0, 0.66], [Math.PI / 2, 0, 0], [1, 1, 0.3]]]), merge([[box(0.16, 0.06, 0.8), '#5aa89a', [0, 0, 0]]]), merge([[box(0.24, 0.07, 0.95), '#b87a45', [0, 0, 0]], [cone(0.12, 0.2, 3), woodL, [0.03, 0, -0.52], [-Math.PI / 2, 0, 0], [1, 1, 0.3]]])];
    p.chips = Array.from({ length: 16 }, (_, i) => { const o = g.mesh(chips[i % 3]); o.visible = false; p.all.add(o); return { o, v: V(0, 0, 0), w: V(0, 0, 0), live: false }; });
    // украденный огонь
    p.fire = new T.Group(); for (const [r, h, y, c, a] of [[0.55, 1.5, 0.2, hot(2.4, 0.7, 0.08), 0], [0.4, 1.15, 0.12, hot(2.8, 1.5, 0.25), 1], [0.24, 0.75, 0, hot(3, 2.6, 1.3), 2]]) { const o = new T.Mesh(merge([[cone(r, h, 6), c, [0, y + 0.1, 0], [0, a, 0]], [ball(r * 0.98, 0), c, [0, y - h / 2 + 0.12, 0]]]), g.hot); o.scale.z = 1; p.fire.add(o); } p.all.add(p.fire);
    // звено щупальца: из таких складывается любое, сколь угодно длинное
    p.link = g.pool(merge([[cyl(0.93, 1, 1.12, 8), '#e2664a', [0, 0, 0]], [cyl(0.3, 0.4, 0.26, 7), '#ffd2a8', [0.34, -0.05, 0.9], [Math.PI / 2, 0, 0]], [cyl(0.3, 0.4, 0.26, 7), '#ffd2a8', [-0.34, -0.05, 0.9], [Math.PI / 2, 0, 0]], [ball(0.3, 0), '#b0432e', [0.3, 0.1, -0.84], [0, 0, 0], [1, 0.8, 0.4]]]), 90);
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2; c.height = 256; const q = x.createLinearGradient(0, 0, 0, 256); [[0, '#0c1730'], [0.35, '#1a2c4a'], [0.62, NIGHT.sky], [1, NIGHT.sky]].forEach(([k, v]) => q.addColorStop(k, v)); x.fillStyle = q; x.fillRect(0, 0, 2, 256); p.sky = new T.CanvasTexture(c); p.sky.colorSpace = T.SRGBColorSpace;
    return p;
  }

  // ---------- щупальце ----------
  // Идёт из точки a через b и c, а конец закручен вокруг точки e: wrap: радиус завитка, turn: сколько радиан, from: с какого угла, tilt: насколько завиток спускается, up: завиток стоит вертикально, вдоль курса лодки
  const LINKS = 26, pts = Array.from({ length: LINKS + 1 }, () => V(0, 0, 0)), mt = new T.Matrix4(), bx = V(0, 0, 0), by = V(0, 0, 0), bz = V(0, 0, 0), white = new T.Color(1.15, 1.15, 1.15), end = V(0, 0, 0);
  function tentacle(a, b, c, e, { wrap = 0.6, turn = 3, from = 0, tilt = 0, up = 0, r0 = 0.8, r1 = 0.14, split = 0.62 } = {}) {
    const curl = (q, o) => { const w = from + q * turn, r = wrap * (up ? 1 - q * 0.55 : 1); return up ? o.set(e.x + Math.cos(w) * r * Math.sin(OUT), e.y + Math.sin(w) * r, e.z + Math.cos(w) * r * Math.cos(OUT)) : o.set(e.x + Math.cos(w) * r, e.y + tilt * (0.5 - q), e.z + Math.sin(w) * r); }; curl(0, end);
    for (let i = 0; i <= LINKS; i++) { const u = i / LINKS, o = pts[i]; if (u > split) { curl((u - split) / (1 - split), o); continue; } const k = u / split, m = 1 - k; o.set(0, 0, 0).addScaledVector(a, m * m * m).addScaledVector(b, 3 * m * m * k).addScaledVector(c, 3 * m * k * k).addScaledVector(end, k * k * k); o.x += Math.sin(time * 2.1 + u * 7) * 0.14 * k * m * 4; }
    for (let i = 0; i < LINKS; i++) { const u = i / LINKS, r = mix(r0, r1, u ** 0.85), o = pts[i]; by.copy(pts[i + 1]).sub(o); const l = by.length() || 0.01; by.divideScalar(l); bz.copy(e).sub(o); bz.addScaledVector(by, -bz.dot(by)); if (bz.lengthSq() < 1e-4) bz.set(1, 0, 0); bz.normalize(); bx.crossVectors(by, bz);
      mt.makeBasis(bx.multiplyScalar(r), by.multiplyScalar(l * 1.12), bz.multiplyScalar(r)); mt.setPosition((o.x + pts[i + 1].x) / 2, (o.y + pts[i + 1].y) / 2, (o.z + pts[i + 1].z) / 2); g.push(props.link, mt, white); }
  }
  function fire(x, y, z, s = 1) { // огонь маяка в щупальце
    const f = props.fire; f.visible = true; f.position.set(x, y, z); f.children.forEach((o, i) => { const k = 1 + 0.13 * Math.sin(time * (13 + i * 4) + i * 2); o.scale.set(s * (2 - k), s * k, s * (2 - k)); o.rotation.y = time * (i % 2 ? 2 : -1.5); });
    FX.glow(x, y, z, 3.4 * s, '#ffb040', 0.9); FX.floor(x, z, 5 * s, '#ff9a3c', 0.5); if (Math.random() < 0.5) FX.puff(x + rnd(-0.2, 0.2), y + 0.4, z + rnd(-0.2, 0.2), { fire: true, vy: 2.4, life: 0.45, s0: 0.16 * s, s1: 0.05 }); glowAt = [x, y, z, '#ff9a3c', 60];
  }

  // ---------- позы Тихона ----------
  const hand = V(0, 0, 0);
  // вещь в руке: рука сгибается в локте на видеокарте, поэтому место кисти считается так же, как там
  function hold(o, side, rx = 0, ry = 0, rz = 0, dy = 0, dz = 0.12, h = g.hero) {
    const arm = h.j['arm' + side], b = h.bend['arm' + side].value, c = Math.cos(b.x), s = Math.sin(b.x), y = -0.72 - b.y, z = dz; arm.updateMatrix(); hand.set(0, c * y - s * z + b.y, s * y + c * z).applyMatrix4(arm.matrix);
    if (o.parent !== h.top) h.top.add(o); o.visible = true; o.position.copy(hand); o.position.y += dy; o.rotation.set(rx, ry, rz);
  }
  function arm(side, x, y, z, bend, h = g.hero) { h.j['arm' + side].rotation.set(x, y, z); h.bend['arm' + side].value.x = bend; }
  function sit(knee = 1.35, thigh = -1.45, wide = 0.12, h = g.hero) { for (const [k, s] of [['L', 1], ['R', -1]]) { h.j['leg' + k].rotation.set(thigh, 0, s * wide); h.bend['leg' + k].value.x = knee; } }
  function legs(w, thighL, kneeL, thighR, kneeR) { const h = g.hero; for (const [k, a, b] of [['L', thighL, kneeL], ['R', thighR, kneeR]]) { const r = h.j['leg' + k].rotation, v = h.bend['leg' + k].value; r.x = mix(r.x, a, w); v.x = mix(v.x, b, w); } }
  // посадка в лодку: q = 0 стоит на дне, q = 1 сидит на скамье; ступни при этом остаются на месте
  const HOP = 1.3, LAND = 1.92, seat = q => mix(0.15, -0.28, q), inBoat = q => props.boat.position.y + mix(0.14, -0.06, q), from = () => { const p = at(-0.7); return Math.max(g.ground(p.x, p.z), 0) - 0.12; };
  const settle = t => t < LAND ? 0.4 : mix(mix(0.4, 0.8, part(t, LAND, LAND + 0.14)) - 0.2 * part(t, LAND + 0.14, LAND + 0.36), 1, part(t, LAND + 0.36, LAND + 0.75));
  function carry(r, l, wide, bend) { arm('R', r, 0, -wide, bend); arm('L', l, 0, wide, bend); g.axe.visible = g.gun.visible = true; hold(g.axe, 'R', r + bend + 1.65, 0, 0, 0.06); hold(g.gun, 'L', l + bend + 1.55, 0, 0, 0.05, 0.1); }
  function bare() { g.gun.visible = g.axe.visible = false; }
  function paddle(w) { // гребёт одним веслом то слева, то справа
    const s = Math.sin(w); arm('L', -1.25 - s * 0.25, -0.35, 0, -0.45); arm('R', -1.25 + s * 0.25, 0.35, 0, -0.45); const o = props.oar; if (o.parent !== g.hero.top) g.hero.top.add(o); o.visible = true; o.position.set(s * 0.12, 1.0 + Math.abs(s) * 0.05, 0.72 + Math.cos(w) * 0.12); o.rotation.set(Math.cos(w) * 0.25, 0, s * 1.05);
    g.hero.top.rotation.z += s * 0.07;
  }
  const S = () => g.S, stand = (p, yaw, vx = 0, vz = 0) => { const s = S(); s.x = p.x; s.z = p.z; s.yaw = yaw; if (!vx && !vz) s.legYaw = yaw; s.vx = vx; s.vz = vz; };
  const look = (x, y) => { const h = g.hero.j.head; h.rotation.x += x; h.rotation.y += y; };

  // ---------- щепки ----------
  function smash(p) { props.chips.forEach((c, i) => { const a = i * 2.4, v = rnd(2, 6.5); c.live = c.o.visible = true; c.o.position.set(p.x + rnd(-0.6, 0.6), p.y + rnd(0.2, 0.8), p.z + rnd(-0.6, 0.6)); c.o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); c.v.set(Math.cos(a) * v, rnd(5, 11), Math.sin(a) * v); c.w.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); }); }
  function chipStep(dt) { for (const c of props.chips) { if (!c.live) continue; const o = c.o, G = Math.max(g.ground(o.position.x, o.position.z) + 0.05, -0.5); c.v.y -= 17 * dt; o.position.addScaledVector(c.v, dt); o.rotation.x += c.w.x * dt; o.rotation.y += c.w.y * dt; o.rotation.z += c.w.z * dt; if (o.position.y < G && c.v.y < 0) { if (c.v.y < -3 && G < -0.3) FX.splash(o.position.x, o.position.z); o.position.y = G; c.v.multiplyScalar(0.3); c.v.y *= -0.8; c.w.multiplyScalar(0.3); o.rotation.x *= 0.6; o.rotation.z *= 0.6; if (c.v.length() < 0.7) c.live = false; } } }
  function wreck() { const spots = [[-1.2, 2.2], [-2.8, -2.4], [0.3, -1.6], [-0.4, 3.6], [-3.6, 1.6], [1.4, 1.2], [1.2, -3.4], [2.6, 3]]; props.chips.forEach((c, i) => { c.live = false; const q = spots[i]; c.o.visible = !!q; if (!q) return; const p = at(...q); c.o.position.set(p.x, Math.max(g.ground(p.x, p.z) + 0.06, -0.55), p.z); c.o.rotation.set(rnd(-0.12, 0.12), i * 1.9, rnd(-0.12, 0.12)); }); }
  const chop = (x, z, k = 1) => { for (let i = 0; i < 10; i++) FX.puff(x + rnd(-0.8, 0.8) * k, -0.3, z + rnd(-0.8, 0.8) * k, { vx: rnd(-3, 3) * k, vy: rnd(3, 7) * k, vz: rnd(-3, 3) * k, life: rnd(0.4, 0.8), s0: 0.12 * k, s1: 0.34 * k, c: '#8fb4cc' }); g.burst(x, -0.3, z, '#9cc4dc', Math.round(16 * k), 7 * k, 0.2); FX.splash(x, z); };

  // ---------- кадры ----------
  const say = (text, side = 1) => () => { line = { text, side, t: 0, n: 0, hum: Math.min(1.9, 0.5 + tr(text).length * (/[\u3000-\uffff]/.test(tr(text)) ? 0.11 : 0.045)) }; $('say').firstElementChild.textContent = tr(text); $('say').hidden = false; $('say').classList.remove('in'); void $('say').offsetWidth; $('say').classList.add('in'); };
  const hush = () => { line = null; $('say').hidden = true; };
  const play = (k, o) => () => SOUND.play(k, o), thunder = (k = 1) => () => { bolt = k; setTimeout(() => on && SOUND.play('thunder', { v: k }), 350); };
  const zombies = []; let boss = null;
  const captain = (o, s, yaw) => { const p = at(o, s); boss = g.spawn('captain', p.x, p.z); Object.assign(boss, { born: 1.05, yaw, state: 'go', move: '' }); };
  const thief = lift => { const p = V(boss.x, 0, boss.z), sx = Math.cos(OUT), sz = -Math.sin(OUT), e = V(p.x + sx * 2.7, 4.6 + lift + Math.sin(time * 2.4) * 0.25, p.z + sz * 2.7); // Спрут держит огонь над водой
    tentacle(V(p.x + sx * 2.2, -2, p.z + sz * 2.2), V(p.x + sx * 4.6, 0.6, p.z + sz * 4.6), V(p.x + sx * 5, 3.6 + lift, p.z + sz * 5), e, { wrap: 0.75, turn: 5, r0: 0.55, r1: 0.12, tilt: 0.5, from: 0 }); fire(e.x, e.y + 0.35, e.z, 0.85); };
  const SHOTS = reels.start = { map: 'island', shots: [
    { // маяк в шторм
      d: 3.1, cam: () => [[2.5, 2.2, -4], [-4.6, 5.9, -27], [1.4, 2.7, -7.5], [-4.8, 6.2, -27]], cues: [[0.9, thunder(1)]],
      start() { stand(PORCH, 0.42); }, pose() { tea(n, t); } },
    { // чай под навесом
      d: 5.1, cam: () => [[1.5, 1.9, -15.6], [-0.95, 1.75, -21.5], [1.1, 1.75, -16.5], [-1.05, 1.75, -21.5]],
      cues: [[0.15, play('pour')], [1.75, say('Сорок лет, и ни одного происшествия', -1)], [4.5, hush]], pose() { tea(n, t); } },
    { // щупальце забирает огонь
      d: 4.3, cam: () => [[4.2, 2.2, -12.5], [-6.4, 7.6, -29], [3.4, 2.4, -13.6], [-6.8, 8.6, -29]], cues: [[0.1, play('fall')], [0.5, play('whoosh')], [1.55, play('splat')], [2.35, steal], [2.75, play('roar-captain', { v: 0.6, rate: 1.1 })]],
      run() { grab(t); if (t > 1.55 && t < 2.35) { jolt = Math.max(jolt, 0.05); if (Math.random() < 0.3) g.burst(LAMP.x + rnd(-1, 1), 11, LAMP.z + 1, '#ffe9a8', 1, 3, 0.12); } }, pose() { tea(n, t); } },
    { // темно
      d: 3.7, cam: () => [[0.9, 1.75, -17.2], [-1.25, 1.75, -21.5], [0.5, 1.65, -17.9], [-1.3, 1.7, -21.5]], cues: [[1.05, say('Даже чай не дали допить!', -1)], [1.05, () => { jolt = 0.12; }], [3.3, hush]], pose() { tea(n, t); } },
    { // бежит к лодке, прыгает и садится на скамью
      d: 3.2, cam: () => [[...at(7.6, -5, 2)], [...at(-4, 1.4, 1.5)], [...at(7.6, -4, 1.7)], [...at(1.9, 0.2, 0.5)]],
      cues: [[0, () => { armed = true; }], [HOP, play('swing')], [LAND, () => { SOUND.play('land'); for (const s of [-1.1, 1.1]) { const p = at(2.2, s); chop(p.x, p.z, 0.5); } }]],
      run() { const u = clamp(t / HOP), fly = clamp((t - HOP) / (LAND - HOP)), q = settle(t), o = 2.1 + 0.7 * part(t, LAND, this.d), dip = t > LAND ? Math.exp(-(t - LAND) * 3.2) * Math.sin((t - LAND) * 11) : 0;
        boat(at(o), dip * 0.1, dip * 0.2); const from = -0.7, to = o + seat(q), p = at(fly > 0 ? mix(from, to, fly) : mix(-9.6, from, u), mix(1.5, 0, u)); stand(p, OUT, u < 1 ? Math.sin(OUT) * 6.6 : 0, u < 1 ? Math.cos(OUT) * 6.6 : 0); },
      pose() { const h = g.hero, fly = clamp((t - HOP) / (LAND - HOP)), push = part(t, HOP - 0.16, HOP), air = Math.sin(fly * Math.PI), q = settle(t), w = Math.sin(t * 15) * (1 - push), down = part(t, LAND - 0.12, LAND + 0.5);
        if (fly <= 0) { h.g.position.y -= 0.12 * push; legs(push, -0.75, 1.25, -0.1, 0.9); }
        else { const reach = part(fly, 0.35, 0.95); h.g.position.y = fly < 1 ? mix(from(), inBoat(q), fly) + 2.9 * fly * (1 - fly) : inBoat(q); legs(1, mix(mix(-0.75, -1.35, part(fly, 0, 0.3)), -1.4 * q, reach), mix(1.25, 1.2 * q, reach), mix(-0.1, -1.4 * q, reach), mix(0.9, 1.2 * q, reach)); }
        h.top.rotation.x += 0.22 * push * (1 - fly) + 0.4 * q * (1 - part(t, LAND + 0.3, LAND + 0.75)) * (fly > 0.6);
        carry(mix(mix(-0.5 + w * 0.8, -2.2, air), -0.75, down), mix(mix(-0.5 - w * 0.8, -1.7, air), -0.6, down), 0.12 + 0.75 * air, mix(-0.9, -0.35, air)); } },
    { // «А ну верни!»: встаёт со скамьи и грозит ножом
      d: 2.5, cam: () => [[...at(-3.4, 2.2, 2.3)], [...at(8, -3.3, 2.5)], [...at(-2.8, 1.9, 2.4)], [...at(9, -3.6, 2.7)]], cues: [[0.35, say('А ну верни!', 1)], [1.1, play('roar-captain', { v: 0.7, rate: 1.25 })], [2.3, hush]],
      start() { captain(14, -8.6, OUT + Math.PI); }, run(dt) { const p = at(14 + t * 1.1, -8.6); boss.x = p.x; boss.z = p.z; boss.phase += dt * 4; boat(at(2.8), Math.sin(t * 3) * 0.05); stand(at(2.8 + seat(1 - part(t, 0, 0.5))), OUT + 0.4 * part(t, 0, 0.5)); thief(0.4); },
      pose() { const up = part(t, 0, 0.5), q = 1 - up, w = Math.sin(t * 13) * 0.16 * part(t, 0.4, 0.7); g.hero.g.position.y = inBoat(q); legs(1, -1.4 * q, 1.2 * q, -1.4 * q, 1.2 * q); g.hero.top.rotation.x += 0.3 * Math.sin(up * Math.PI);
        arm('R', mix(-0.75, -2.75, up) + w, 0, -0.12 - 0.13 * up, mix(-0.9, -0.2, up)); arm('L', mix(-0.6, -1.35, up), -0.2 * up, 0.12 * q, mix(-0.9, -0.2, up)); g.axe.visible = g.gun.visible = true; hold(g.axe, 'R', mix(0, -1.2, up) + w, 0, 0, 0.06); hold(g.gun, 'L', mix(-0.2, 0, up), 0, 0, 0.05, 0.1); } },
    { // погоня и шлепок: щупальце встаёт за спиной
      d: 4.5, cam: () => [[...at(30, -4.8, 1.8)], [...at(22, -0.4, 1.9)], [...at(29.8, -4.6, 1.3)], [...at(21.6, 0, 2.7)]], cues: [[1.35, play('bubble', { v: 1.4 })], [1.5, () => { const p = at(18.6, 0.8); chop(p.x, p.z, 0.8); }], [3.0, play('whoosh')], [3.2, slap]],
      start() { props.boat.visible = true; armed = false; S().foes = S().foes.filter(f => f !== boss); boss = null; }, run(dt) {
        const p = at(20.6 + 2.8 * (1 - Math.exp(-t * 0.8))), r = part(t, 1.35, 2.4), hit = part(t, 2.95, 3.2), back = part(t, 3.6, 4.5); if (t < 3.2) { boat(p, Math.sin(t * 3.4) * 0.07); stand(p, OUT); if (t < 2.1 && Math.random() < dt * 14) FX.puff(p.x - Math.sin(OUT) * 1.7, -0.5, p.z - Math.cos(OUT) * 1.7, { life: 0.6, s0: 0.08, s1: 0.2, c: '#dcecf6' }); }
        if (t > 1.3) { const y = mix(mix(-4, 5.6 + Math.sin(t * 9) * 0.12, r) + 0.7 * part(t, 2.6, 2.95), 0.2, hit) - back * 4, e = at(mix(20.8, 23.2, hit), 0.5 * (1 - hit), y); tentacle(at(18.4, 0.9, -2.8), at(17.2, 0.9, mix(-3, 2.4, r)), at(mix(18, 20, hit), 0.7, mix(-3, 6.4, r) * (1 - hit * 0.3) - back * 5), e, { up: 1, wrap: mix(1.25, 0.8, hit), turn: mix(-3.9, -1.6, hit), from: 2.5, r0: 1, r1: 0.2, split: 0.64 }); } },
      pose() { if (t > 3.2) { g.hero.g.visible = false; props.oar.visible = false; return; } bare(); g.hero.g.position.y = props.boat.position.y - 0.06; sit(1.2, -1.4); paddle(t < 1.95 ? t * 6.2 : 12.1); const up = part(t, 2.05, 2.45); look(-0.7 * up, 0.35 * up); } },
    { // один на берегу с веслом
      d: 3, cam: () => [[...at(3.2, -3.6, 1.5)], [...at(-3.4, 1.1, 1.7)], [...at(2.7, -3.3, 1.4)], [...at(-3.4, 1, 1.6)]], cues: [[0.75, () => { const c = props.chips[9]; c.o.visible = true; }], [1.3, () => { SOUND.play('bonk'); }]],
      start() { props.boat.visible = false; wreck(); stand(at(-2.6), OUT + 0.45); },
      run() { const c = props.chips[9].o, h = at(-2.6), k = clamp((t - 0.75) / 0.55), q = clamp((t - 1.3) / 0.5); c.visible = t > 0.75; const y = 2.35; if (k < 1) c.position.set(h.x, mix(9, y, k * k), h.z); else { const p = at(-2.6 + q * 1.3, -1.1 * q); c.position.set(p.x, Math.max(g.ground(p.x, p.z) + 0.07, y + 1.6 * q - 4 * q * q), p.z); } c.rotation.set(k * 5 + q * 3.1, 0.6, 1.4 * (1 - q)); },
      pose() { beach(); const b = t > 1.3 ? Math.exp(-(t - 1.3) * 7) : 0; g.hero.j.head.position.y = g.headY - 0.14 * b; look(0.28 * (1 - part(t, 1.2, 1.4)) + b * 0.5, t > 1.7 ? Math.sin((t - 1.7) * 5) * 0.32 * Math.exp(-(t - 1.7) * 1.6) : 0); } },
    { // из воды встают зомби
      d: 2.9, cam: () => [[...at(-6.6, 1.5, 2.7)], [...at(3, -0.4, 0.9)], [...at(-6.1, 1.3, 2.5)], [...at(3, -0.4, 1)]], cues: [[0.1, play('bubble', { v: 1.4 })], [0.9, play('moan-walker')], [1.4, play('moan-walker', { rate: 0.85 })], [1.9, play('moan-runner')]],
      start() { props.chips[9].o.visible = false; zombies.length = 0; [[3.1, -2.6], [4.6, 1.6], [3.6, 3.9], [6.4, -0.6], [6, -4.6], [8, 2.6], [8.4, -3], [5.2, 6]].forEach(([o, s], i) => { const p = at(o, s), f = g.spawn(i % 5 === 3 ? 'runner' : 'walker', p.x, p.z); Object.assign(f, { born: 0.05 - i * 0.13, yaw: OUT + Math.PI, wet: false }); zombies.push(f); }); }, run: rise,
      pose() { beach(); look(-0.2 * part(t, 0.7, 1.1), 0); } },
    { // «Теперь я злой»
      d: 3.9, cam: () => [[...at(3.2, -3.4, 1)], [...at(-3.4, 0.9, 1.7)], [...at(0.7, -1.9, 1.15)], [...at(-3.2, 0.35, 1.85)]], cues: [[0.5, play('swing')], [0.75, () => { armed = true; SOUND.play('ready'); }], [1.0, say('Ну всё. Теперь я злой', 1)]],
      start() { stand(at(-2.6), OUT + 0.5); S().foes = []; }, run() { if (t > this.d - 0.75) { const p = head(); iris = { from: 1, to: 0, t: clamp((t - this.d + 0.75) / 0.7), x: p[0], y: p[1], hold: true }; } },
      pose() { const k = part(t, 0.1, 0.55); if (k < 1) { beach(1 - k); return; } props.oar.visible = false; const a = Math.sin(clamp((t - 0.55) / 0.3) * Math.PI); look(0.16, 0); g.hero.g.scale.setScalar(1 + a * 0.06); } },
  ],
    begin() { home(true); mood(NIGHT); g.weather('rain'); SOUND.map('dark'); }, end() { g.weather(''); },
    pose() { if (n > 3) { props.mug.visible = props.pot.visible = false; } if (!armed && n > 3 && n !== 6) bare(); lantern(); },
    tall: () => n < 4 || n > 6 && n < 9 ? 1.95 : 2.05,
    light: () => ({ hemi: n > 3 ? 1.3 : 1, sun: n > 3 ? 1.5 : 1, at: n < 4 ? porchLight() : shoreLight(n === 6 ? 22 : n === 8 ? 24 : n === 9 ? 13 : 34) }),
    // музыка: до кражи тихая, потом погоня, после шлепка тишина
    song: () => n < 2 || n === 2 && t < 2.35 ? 'menu' : n < 4 ? '' : n < 6 || n === 6 && t < 3.2 ? 'boss' : n < 9 ? '' : 'island', soft: () => n < 3 ? 'rest' : 'full',
  };
  const lantern = (x = PORCH.x - 1.15, y = 2.45, z = PORCH.z + 1.35, v = 0.55) => { props.lantern.position.set(x, y, z); props.cage.position.set(x, y, z); FX.glow(x, y, z, 1.7, '#ffb040', v); };
  const porchLight = () => [PORCH.x + 0.4, 2.1, PORCH.z + 1.7, '#ffb060', 13], shoreLight = v => [mix(S().x, g.camera.position.x, 0.55), 3.2, mix(S().z, g.camera.position.z, 0.55), '#c4d6ff', v];
  // небо и свет: q: ночь сценки или null, тогда свои у карты
  const skies = {}; function mood(q) { g.mood(q); cur = q || g.map; sky = q ? props.sky : skies[g.map.id] ||= (() => { const c = document.createElement('canvas'), x = c.getContext('2d'), base = new T.Color(g.map.sky), up = new T.Color(g.map.night ? '#0b1024' : '#1d4a70'), y = x.createLinearGradient(0, 0, 0, 256); c.width = 2; c.height = 256; y.addColorStop(0, '#' + base.clone().lerp(up, 0.6).getHexString()); y.addColorStop(0.55, g.map.sky); y.addColorStop(1, g.map.sky); x.fillStyle = y; x.fillRect(0, 0, 2, 256); const p = new T.CanvasTexture(c); p.colorSpace = T.SRGBColorSpace; return p; })(); }
  let armed = false;
  function grab(q) { const r = part(q, 0, 1.3), grip = part(q, 0.9, 1.75), off = part(q, 2.45, 4.1), e = V(mix(-1.5, LAMP.x, grip) + off * 9, mix(15.5, 10.5, grip) - (1 - r) * 17 + Math.sin(off * Math.PI) * 3.4 - off * 7, mix(-31, LAMP.z, grip) - off * 5);
        tentacle(V(3.5, -3, -38), V(6.5, 8 - (1 - r) * 13, -38), V(2.5 + off * 5, 18 - (1 - r) * 20 - off * 8, -33 - off * 3), e, { wrap: mix(1.3, mix(2.0, 0.85, part(q, 2.35, 2.6)), grip), turn: mix(3.4, 8.4, grip), from: mix(1.2, 0.3, grip), tilt: 1.7 * grip, r0: 1.5, r1: 0.26, split: 0.6 }); if (q > 2.35) fire(e.x, e.y + 0.2, e.z, 1.1); } // щупальце тянется к лампе и уносит огонь; в финале время идёт назад, и огонь возвращается
  function boat(p, roll, dip = 0, yaw = OUT) { const b = props.boat; b.visible = true; b.position.set(p.x, -0.78 + Math.sin(time * 2.2) * 0.06 - dip, p.z); b.rotation.set(Math.sin(time * 1.7) * 0.04, yaw, roll); }
  function steal() { g.lamp(false); dark = 1; jolt = 0.4; SOUND.play('steal'); g.burst(LAMP.x, LAMP.y, LAMP.z + 1, '#ffe9a8', 26, 8, 0.2); }
  function slap() { const p = at(23.2, 0, -0.4); jolt = 0.7; props.boat.visible = false; smash(p); chop(p.x, p.z, 1.9); chop(p.x, p.z, 1.3); SOUND.play('crack'); SOUND.play('boom', { v: 0.7 }); }
  function beach(k = 1) { // сидит на песке, весло стоит в руке
    bare(); const h = g.hero; h.g.position.y -= 0.5 * k; sit(0.25 * k, -1.45 * k, 0.2); h.top.rotation.x += 0.12 * k; arm('L', -0.55 * k, 0, 0.12, -0.5 * k); arm('R', -1.05, 0.1, -0.35, -0.55); hold(props.oar, 'R', 0, 0, 0.12, 0.42 + 0.3 * (1 - k)); props.oar.rotation.x = -h.top.rotation.x; props.oar.rotation.z = 0.12 + (1 - k) * 1.2;
    if (Math.random() < 0.12) g.burst(S().x, 1.4, S().z, '#9fd0ea', 1, 1.2, 0.07);
  }
  function rise(dt) { for (const f of zombies) { f.born += dt; if (!f.wet && f.born > 0) { f.wet = true; g.burst(f.x, -0.4, f.z, '#a9d0e8', 9, 4, 0.16); FX.splash(f.x, f.z); } if (f.born < 0.75) continue; const v = f.type === 'runner' ? 0.8 : 0.62; f.yaw = Math.atan2(S().x - f.x, S().z - f.z); if (Math.hypot(S().x - f.x, S().z - f.z) < 3.4) { f.phase += dt; continue; } f.x += Math.sin(f.yaw) * v * dt; f.z += Math.cos(f.yaw) * v * dt; f.phase += v * dt * 3.4; } }
  function tea(n, t) { // сидит на табуретке; в первом кадре с чаем наливает, потом держит кружку
    bare(); const h = g.hero, p = props, pour = n === 0 ? 1 : n === 1 ? 1 - part(t, 1.45, 1.8) : 0, sip = n === 1 ? part(t, 3.3, 3.8) * 0.5 : n === 2 ? 1 : n === 3 ? 1 - part(t, 0.65, 0.95) : 0, cross = n === 3 ? part(t, 0.95, 1.15) : 0;
    h.g.position.y -= 0.24; sit(); arm('L', mix(-0.95 - sip * 0.5 - cross * 0.25, -1.15, pour), mix(-0.5 - sip * 0.25 + cross * 0.4, 0.3, pour), 0, mix(-0.75 - sip * 0.5 + cross * 0.45, -0.55, pour)); arm('R', -0.5 - cross * 1.95, 0.25 * (1 - cross), -0.3 * cross, -0.35);
    hold(p.mug, 'L', 0, 2.4, cross * Math.sin(t * 16) * 0.12, 0.1, 0.16); p.tea.visible = false;
    if (pour > 0) { // чайник в левой руке, кружка стоит под носиком; потом рука меняет одно на другое
      hold(p.pot, 'L', 0, -0.95, -0.1 - 0.5 * part(t, 0, 0.3) * pour, 0.16, 0.14); hand.set(0.42, 0.2, 0).applyEuler(p.pot.rotation).add(p.pot.position); const cup = V(hand.x + 0.05, 0, hand.z).applyEuler(h.top.rotation); cup.x += S().x; cup.z += S().z; cup.y = 0.99;
      if (n === 1 && t > 0.15 && t < 1.4) { if (p.tea.parent !== h.top) h.top.add(p.tea); p.tea.visible = true; p.tea.position.copy(hand); p.tea.scale.y = Math.max(0.05, hand.y + h.g.position.y - 1.08); }
      if (p.mug.parent !== p.all) p.all.add(p.mug); p.mug.position.copy(cup); p.mug.rotation.set(0, -1, 0); }
    if (n === 1 && t > 1.6 || n > 1) { if (p.pot.parent !== p.all) p.all.add(p.pot); p.pot.position.set(PORCH.x + 1.0, 1.05, PORCH.z + 0.3); p.pot.rotation.set(0, 2, 0); if (pour > 0) hold(p.mug, 'L', 0, 2.4, 0, 0.1, 0.16); }
    look(n === 1 ? 0.22 * pour : n === 3 ? -0.45 * (1 - part(t, 0.5, 0.8)) : -0.1, n === 3 ? 0.3 * (1 - part(t, 0.5, 0.8)) : 0);
    if (Math.random() < 0.12) { p.mug.getWorldPosition(hand); FX.puff(hand.x, hand.y + 0.2, hand.z, { vy: 0.5, life: 0.8, s0: 0.03, s1: 0.08, c: '#8fa3bd' }); }
  }
  const head = () => { const s = S(), v = V(s.x, g.hero.g.position.y + (R.tall?.() ?? 2.05), s.z).project(g.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };

  // ---------- ход сценки ----------
  function begin(id, done) {
    R = reels[id]; next = done; on = true; time = 0; n = -1; coast(-2.18); props = props || build(); g.scene.add(props.all); for (const k of ['boat', 'oar', 'fire', 'tea', 'hammer', 'cup']) props[k].visible = false; for (const c of props.chips) c.o.visible = c.live = false;
    armed = false; dark = 0; bolt = 0; jolt = 0; boss = null; zombies.length = 0; mate = null; g.lamp(true); mood(null); R.begin?.(); g.headY = g.hero.j.head.position.y; $('intro').hidden = false; $('introTitle').hidden = true; open(); hush(); cut(0); irisDraw();
  }
  const open = () => { iris = { from: 0, to: 1, t: 0, x: innerWidth / 2, y: innerHeight / 2 }; };
  const shut = left => { if (left > 0.7) return; const p = head(); iris = { from: 1, to: 0, t: clamp((0.7 - left) / 0.6), x: p[0], y: p[1], hold: true }; }; // шторка закрывается на Тихоне
  const title = text => { const e = $('introTitle'); e.firstElementChild.textContent = text; e.hidden = false; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };
  // второй герой: если игрок выбрал не Тихона, тот плывёт вместе с ним
  let rig = null, mate = null; function invite() { if (g.crew === 'keeper') return; rig ||= g.rig(); g.dress(rig, g.crew); props.all.add(rig.g); mate = rig; mate.g.visible = false; }
  function place(p, y, yaw) { const m = mate; m.g.visible = true; m.g.position.set(p.x, y, p.z); m.g.rotation.y = yaw; m.top.rotation.set(0, 0, 0); m.top.position.y = Math.sin(time * 2.6) * 0.015; m.j.head.rotation.set(0, Math.sin(time * 0.9) * 0.2, 0); arm('L', -0.15, 0, 0.14, -0.3, m); arm('R', -0.15, 0, -0.14, -0.3, m); sit(0.1, -0.05, 0.04, m); }
  function cut(i) { n = i; t = 0; fired = 0; const s = R.shots[i]; if (s.start) s.start(); }
  function step(dt) {
    time += dt; t += dt; const s = R.shots[n]; glowAt = null; props.link.count = 0; props.fire.visible = false; const q = s.cues || []; while (fired < q.length && t >= q[fired][0]) q[fired++][1]();
    s.run?.(dt); chipStep(dt); g.done(props.link); dark = Math.max(0, dark - dt * 0.7); bolt = Math.max(0, bolt - dt * 2.6); jolt = Math.max(0, jolt - dt * 1.1);
    if (line) { line.t += dt; if (line.t > line.n * 0.15 && line.t < line.hum) { line.n++; SOUND.play('talk', { rate: line.text.endsWith('!') ? 1.18 : 1 }); } }
    if (t >= s.d) { if (n + 1 < R.shots.length) { cut(n + 1); step(0); } else finish(); }
  }
  // поза, вызывается после обычной отрисовки героя
  function pose() {
    const s = R.shots[n], h = g.hero; h.g.scale.setScalar(1); h.j.head.position.y = g.headY; h.g.visible = true; s.pose?.(); R.pose?.(); if (line && line.t < line.hum) { h.j.head.rotation.x += Math.sin(line.t * 21) * 0.055; h.top.rotation.z += Math.sin(line.t * 10) * 0.02; }
  }
  // камера и ночной свет, вызывается после обычной камеры
  function view() {
    const s = R.shots[n], q = R.light(), c = s.cam(), k = ease(t / s.d), cam = g.camera, tall = innerWidth / innerHeight, sh = SETTINGS.v.shake ? jolt * jolt * 1.6 + jolt * 0.12 : 0; cam.position.set(...c[0]).lerp(V(...c[2]), k); const l = V(...c[1]).lerp(V(...c[3]), k); l.x += rnd(-sh, sh); l.y += rnd(-sh, sh);
    const fov = clamp(Math.atan(0.364 * Math.max(1, 1.5 / tall)) * 114.6, 40, 74); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(l); cam.updateMatrixWorld();
    const a = Math.atan2(cam.position.x - l.x, cam.position.z - l.z) + 0.75; g.sun.target.position.set(l.x, 0, l.z); g.sun.position.set(l.x + Math.sin(a) * 17, 21, l.z + Math.cos(a) * 17); // лунный свет всегда из-за плеча камеры
    const f = bolt > 0 ? bolt * (Math.sin(time * 60) > -0.3 ? 2.6 : 0.6) : 0, d = 1 - dark * 0.55; g.hemi.intensity = cur.hemi[2] * d * (q.hemi || 1) + f; g.sun.intensity = cur.sun[1] * d * (q.sun || 1) + f * 0.8; g.scene.background = sky;
    const [x, y, z, col, v] = glowAt || q.at || [0, 0, 0, '#ffffff', 0]; g.flash.position.set(x, y, z); g.flash.color.set(col); g.flash.intensity = v;
    if (line) { const e = $('say'), [hx, hy] = head(), w = e.offsetWidth, H = e.offsetHeight, m = 12, top = innerHeight * 0.065 + 6, X = clamp(hx - w / 2 + line.side * w * 0.42, m, innerWidth - w - m), Y = Math.max(top, hy - H - innerHeight * 0.13); e.style.transform = `translate(${X}px,${Y}px)`; e.style.setProperty('--tail', clamp(hx - X, 26, w - 26) + 'px'); }
  }
  function finish() { // и в конце, и по кнопке «Пропустить»
    if (!on) return; on = false; hush(); $('intro').hidden = true; g.scene.remove(props.all); for (const k of ['mug', 'pot', 'tea', 'oar', 'hammer']) props.all.add(props[k]); props.link.count = 0; g.done(props.link);
    g.hero.g.scale.setScalar(1); g.hero.j.head.position.y = g.headY; g.camera.fov = 40; g.camera.updateProjectionMatrix(); R.end?.(); g.mood(null); g.lamp(true);
    seen.add(Object.keys(reels).find(k => reels[k] === R)); if (R === reels.end) won = false; store(); const f = next; next = null; f(); iris = { from: 0, to: 1, t: 0, x: innerWidth / 2, y: innerHeight / 2 }; irisDraw();
  }
  // круглая шторка, как в старых мультфильмах
  function irisDraw() { const e = $('iris'); if (!iris) { e.hidden = true; return; } const far = Math.hypot(Math.max(iris.x, innerWidth - iris.x), Math.max(iris.y, innerHeight - iris.y)) + 4, r = far * mix(iris.from, iris.to, ease(iris.t)); e.hidden = false; e.style.background = `radial-gradient(circle at ${iris.x}px ${iris.y}px,transparent ${Math.max(0, r - 1.5)}px,#0b0f18 ${r}px)`; }
  function tick(dt) { if (!iris) return; if (!iris.hold) { iris.t += dt / 0.7; if (iris.t >= 1) iris = null; } irisDraw(); }

  const home = on => { for (const k of ['porch', 'lantern', 'cage']) props[k].visible = on; }; // навес со столиком есть только на Острове маяка
  const kit = { home, V, clamp, ease, part, mix, rnd, coast, at, tentacle, fire, hold, arm, sit, legs, bare, paddle, stand, look, chop, say, hush, play, captain, thief, grab, boat, tea, lantern, porchLight, shoreLight, mood, open, shut, title, invite, place, NIGHT, PORCH, LAMP,
    get g() { return g; }, get S() { return g.S; }, get p() { return props; }, get t() { return t; }, get n() { return n; }, get time() { return time; }, get OUT() { return OUT; }, get boss() { return boss; }, set boss(v) { boss = v; }, get mate() { return mate; }, set jolt(v) { jolt = v; }, set bolt(v) { bolt = v; }, set glow(v) { glowAt = v; } };

  return {
    init(o) { g = o; $('introSkip').onclick = finish; },
    get due() { return !seen.has('start'); }, saw: id => seen.has(id), get won() { return won; }, win() { if (seen.has('end')) return false; won = true; store(); return true; }, // Спрут побеждён: true, если финал ещё не показывали
    get on() { return on; }, begin, step, pose, view, tick, skip: finish, map: id => reels[id].map, get song() { return R.song(); }, get soft() { return R.soft?.() || 'full'; },
    get length() { return R.shots.reduce((s, q) => s + q.d, 0); }, get shot() { return n; },
    // для tales.js: add('имя', kit => сценка)
    add(id, make) { reels[id] = make(kit); },
  };
})();
