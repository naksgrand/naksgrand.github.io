// Внешний вид: все модели собраны из простых фигур по рисункам в стиле «гранёные игрушки».
// Чтобы сменить графику, меняйте только этот файл.
// Каждый персонаж состоит из частей (body, head, armL, armR, legL, legR); pivot — точка, вокруг которой часть вращается.
// Персонажи смотрят в сторону +Z, ноги стоят на высоте 0.
const MODELS = (() => {
  const T = THREE;
  // Склеивает фигуры в одну геометрию с цветами вершин. Каждая грань чуть отличается по яркости, чтобы гранёность читалась издалека.
  // В углублениях, где фигуры касаются друг друга, цвет темнее (мягкая тень считается один раз здесь и в игре ничего не стоит), на срезанных рёбрах светлее.
  function merge(parts) {
    const pos = [], nor = [], col = [], near = [], v = new T.Vector3(), q = new T.Vector3();
    const done = parts.map(([g0, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]]) => {
      const g = g0.index ? g0.toNonIndexed() : g0.clone(), m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s));
      g.computeBoundingBox(); const half = g.boundingBox.getSize(new T.Vector3()).multiplyScalar(0.5), mid = g.boundingBox.getCenter(new T.Vector3()); half.set(Math.max(half.x, 0.02), Math.max(half.y, 0.02), Math.max(half.z, 0.02));
      g.applyMatrix4(m); g.computeVertexNormals(); g.computeBoundingSphere();
      near.push({ c: g.boundingSphere.center, r: g.boundingSphere.radius, inv: m.clone().invert(), half, mid, small: half.x * half.y * half.z < 2e-4 }); return [g, new T.Color(color)];
    });
    // мелочь (зубы, заклёпки, стежки) пишется в конец: на слабых телефонах её просто не рисуют, см. lite
    const fine = Math.min(0.25, Math.max(0.1, 0.19 * Math.max(...near.map(o => o.c.length() + o.r)))), tiny = i => near[i].r < fine && parts[i][1] !== '#2a2018' && !(done[i][1].r > 1.1), order = done.map((_, i) => i); order.sort((a, b) => tiny(a) - tiny(b) || a - b); let core = 0;
    order.forEach(me => {
      const [g, c] = done[me], P = g.attributes.position, n = g.attributes.normal, edge = g.attributes.edge, R = near[me].r, by = near.filter((o, i) => i !== me && !o.small && o.c.distanceTo(near[me].c) < o.r * 1.5 + R + 0.12);
      for (let i = 0; i < n.count; i++) {
        const h = Math.sin(Math.round(n.getX(i) * 50) * 12.9 + Math.round(n.getY(i) * 50) * 78.2 + Math.round(n.getZ(i) * 50) * 37.7) * 43758.5; let k = 0.94 + 0.12 * (h - Math.floor(h)); if (edge?.getX(i)) k *= 1.16;
        const d = Math.min(0.1, R * 0.4); v.set(P.getX(i) + n.getX(i) * d, P.getY(i) + n.getY(i) * d, P.getZ(i) + n.getZ(i) * d); let dark = 0;
        for (const o of by) { if (o.c.distanceToSquared(v) > (o.r * 1.5) ** 2) continue; q.copy(v).applyMatrix4(o.inv).sub(o.mid).divide(o.half); const l = q.length(); if (l < 1.45) dark = Math.max(dark, Math.min(1, (1.45 - l) / 0.55)); }
        k *= 1 - 0.4 * dark; pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r * k, c.g * (k - 0.02 * dark), c.b * k * (1 + 0.1 * dark));
      }
      if (!tiny(me)) core = pos.length / 3;
    });
    const out = new T.BufferGeometry(); out.userData.core = core;
    out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    out.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return out;
  }
  // Брусок со срезанными рёбрами; совсем тонкие детали остаются простыми
  function box(w, h, d) {
    const m = Math.min(w, h, d); if (m < 0.09 || Math.max(w, h, d) > 7) return new T.BoxGeometry(w, h, d); const c = Math.min(m * 0.2, 0.09), H = [w / 2, h / 2, d / 2], pos = [], edge = [];
    const tri = (a, b, e, k) => { const [ux, uy, uz] = b.map((t, i) => t - a[i]), [vx, vy, vz] = e.map((t, i) => t - a[i]), nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, out = nx * (a[0] + b[0] + e[0]) + ny * (a[1] + b[1] + e[1]) + nz * (a[2] + b[2] + e[2]); pos.push(...a, ...(out > 0 ? b : e), ...(out > 0 ? e : b)); edge.push(k, k, k); }, quad = (a, b, e, f, k) => { tri(a, b, e, k); tri(b, f, e, k); };
    const at = (axis, x, y, z) => { const s = [x, y, z]; return s.map((t, i) => t * (H[i] - (i === axis ? 0 : c))); }, S = [-1, 1]; // точка угла, лежащая на грани axis
    for (const a of S) { quad(at(0, a, -1, -1), at(0, a, 1, -1), at(0, a, -1, 1), at(0, a, 1, 1), 0); quad(at(1, -1, a, -1), at(1, 1, a, -1), at(1, -1, a, 1), at(1, 1, a, 1), 0); quad(at(2, -1, -1, a), at(2, 1, -1, a), at(2, -1, 1, a), at(2, 1, 1, a), 0);
      for (const b of S) { quad(at(0, a, b, -1), at(1, a, b, -1), at(0, a, b, 1), at(1, a, b, 1), 1); quad(at(1, -1, a, b), at(2, -1, a, b), at(1, 1, a, b), at(2, 1, a, b), 1); quad(at(0, a, -1, b), at(2, a, -1, b), at(0, a, 1, b), at(2, a, 1, b), 1); for (const e of S) tri(at(0, a, b, e), at(1, a, b, e), at(2, a, b, e), 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(edge, 1)); return g;
  }
  const ball = (r, d = 1) => new T.IcosahedronGeometry(r, d);
  const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
  const cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
  // Брусок с разным верхом и низом: сапоги, рюкзак, кулаки
  function wedge(w, h, d, top = 0.8, topZ = top) {
    const g = box(w, h, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * top); p.setZ(i, p.getZ(i) * topZ); }
    return g;
  }
  // Отрезок от точки a к точке b
  function seg(a, b, ra, rb, n = 5) {
    const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), g = cyl(rb, ra, d.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
    g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return g;
  }
  // Ломаная линия, сужается к концу: водоросли, клыки, ветки, верёвки
  const strand = (pts, r0, r1, color, n = 4) => pts.slice(1).map((p, i) => { const k = q => r0 + (r1 - r0) * q / (pts.length - 1); return [seg(pts[i], p, k(i), k(i + 1), n), color]; });
  // Рваный край одежды: зубцы по кругу
  const tatter = (rx, rz, y, len, n, color) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2, l = len * (i % 2 ? 0.7 : 1.1); return [cone(Math.max(rx, rz) * Math.PI / n * 1.25, l, 3), color, [Math.sin(a) * rx, y - l / 2, Math.cos(a) * rz], [Math.PI, a, 0], [1, 1, 0.45]]; });

  // ---------- герой: смотритель маяка Тихон ----------
  const coat = '#f5b016', coatDark = '#d88f0c', skin = '#f0a877', boot = '#3b3f4a', sole = '#282b33', steel = '#7b7780', dark = '#4a4650', wood = '#7a4526', leather = '#7d4527', leatherD = '#5c301c', glove = '#5f3a2b', brass = '#d99a2b', bone = '#e6c48f', white = '#f1ece6';
  const heroArm = side => merge([
    [ball(0.24, 1), coat, [0, -0.02, 0]],
    [cyl(0.2, 0.235, 0.46, 7), coat, [0, -0.25, 0]],
    [cyl(0.245, 0.235, 0.12, 7), coatDark, [0, -0.46, 0]],
    [cyl(0.15, 0.17, 0.14, 7), glove, [0, -0.55, 0]],
    [ball(0.2, 1), glove, [0, -0.7, 0.02], [0, 0, 0], [0.95, 1, 1.1]],
    [box(0.1, 0.13, 0.14), glove, [side * -0.15, -0.66, 0.1]], ...[-0.1, 0, 0.1].map(x => [wedge(0.1, 0.15, 0.13, 0.9), glove, [x, -0.82, 0.1], [-0.35, 0, x]]),
    // складки рукава, пуговица и заплатка на локте
    [cyl(0.24, 0.215, 0.05, 7), coat, [0.01, -0.16, 0], [0.12, 0, 0.1]], [ball(0.05, 0), bone, [side * 0.235, -0.46, 0.05]], [wedge(0.2, 0.2, 0.08, 0.9), coatDark, [0, -0.28, -0.19], [0.1, 0, 0]],
  ]);
  const heroLeg = merge([
    [cyl(0.19, 0.2, 0.4, 7), sole, [0, -0.2, 0]],
    [cyl(0.22, 0.2, 0.2, 7), boot, [0, -0.42, 0]],
    [wedge(0.36, 0.24, 0.56, 0.78, 0.7), boot, [0, -0.54, 0.09]],
    [box(0.4, 0.09, 0.62), sole, [0, -0.675, 0.1]], [cyl(0.235, 0.225, 0.07, 7), bone, [0, -0.34, 0]], [wedge(0.33, 0.12, 0.2, 0.85), sole, [0, -0.59, 0.31]], [box(0.25, 0.05, 0.06), sole, [0, -0.45, 0.2], [0.4, 0, 0]], [box(0.09, 0.08, 0.05), bone, [0.06, -0.445, 0.225], [0.4, 0, 0]],
  ]);
  const hero = {
    body: { pivot: [0, 0.72, 0], geo: merge([
      [cyl(0.37, 0.64, 0.92, 9), coat, [0, 0.33, 0]],
      [cyl(0.65, 0.66, 0.08, 9), coatDark, [0, -0.13, 0]],
      [box(0.1, 0.84, 0.06), coatDark, [0, 0.32, 0.5], [-0.28, 0, 0]],
      ...[0.1, 0.36, 0.6].map(y => [box(0.32, 0.09, 0.08), bone, [0, y, 0.6 - y * 0.29], [-0.28, 0, 0]]),
      [wedge(0.26, 0.24, 0.1, 0.9), coatDark, [0.34, 0.08, 0.47], [-0.25, 0.6, 0]], [wedge(0.26, 0.24, 0.1, 0.9), coatDark, [-0.34, 0.08, 0.47], [-0.25, -0.6, 0]],
      // швы, клапаны карманов, маленький фонарь на боку, компас и бухта верёвки
      ...[1, -1].flatMap(s => [[wedge(0.3, 0.09, 0.13, 0.9), coat, [s * 0.34, 0.2, 0.44], [-0.25, s * 0.6, 0]], [ball(0.035, 0), bone, [s * 0.38, 0.18, 0.5]]]), ...[-1.9, -1.2, 1.2, 1.9].map(a => [box(0.035, 0.8, 0.03), coatDark, [Math.sin(a) * 0.51, 0.32, Math.cos(a) * 0.51], [-0.28 * Math.cos(a), 0, 0.28 * Math.sin(a)]]),
      [cyl(0.11, 0.13, 0.05, 7), leatherD, [0.64, 0.16, 0.12]], [cyl(0.085, 0.085, 0.16, 7), new T.Color().setRGB(2.6, 1.9, 0.6), [0.64, 0.05, 0.12]], [cyl(0.12, 0.12, 0.05, 7), leatherD, [0.64, -0.05, 0.12]], ...[0, 1.57, 3.14, 4.71].map(a => [box(0.022, 0.17, 0.022), leatherD, [0.64 + Math.sin(a) * 0.1, 0.05, 0.12 + Math.cos(a) * 0.1]]),
      [new T.TorusGeometry(0.16, 0.045, 4, 9), '#cc9850', [-0.43, 0.42, -0.6], [0, 1.4, 0]], [new T.TorusGeometry(0.13, 0.04, 4, 9), '#b07f3c', [-0.47, 0.41, -0.6], [0, 1.4, 0.4]], [cyl(0.125, 0.125, 0.06, 7), '#3d5346', [0.3, 0.9, -0.52], [0, 0, Math.PI / 2]], [cyl(0.128, 0.128, 0.06, 7), leatherD, [-0.2, 0.9, -0.52], [0, 0, Math.PI / 2]], [cyl(0.128, 0.128, 0.06, 7), leatherD, [0.12, 0.9, -0.52], [0, 0, Math.PI / 2]],
      // ворот и свитер
      [cyl(0.25, 0.3, 0.2, 8), '#3a3742', [0, 0.82, 0.02]],
      [cyl(0.46, 0.34, 0.2, 9), coat, [0, 0.76, -0.04], [-0.14, 0, 0]],
      // ремни и рюкзак
      [box(0.1, 0.62, 0.07), leather, [0.27, 0.52, 0.36], [-0.28, 0, 0.06]], [box(0.1, 0.62, 0.07), leather, [-0.27, 0.52, 0.36], [-0.28, 0, -0.06]],
      [box(0.14, 0.12, 0.06), bone, [0.27, 0.55, 0.42], [-0.28, 0, 0]], [box(0.14, 0.12, 0.06), bone, [-0.27, 0.55, 0.42], [-0.28, 0, 0]],
      [wedge(0.7, 0.72, 0.36, 0.86), leather, [0, 0.36, -0.55]],
      [wedge(0.74, 0.2, 0.4, 0.84), leatherD, [0, 0.72, -0.54]],
      [wedge(0.44, 0.28, 0.14, 0.9), leatherD, [0, 0.22, -0.77]], [box(0.1, 0.1, 0.05), bone, [0, 0.3, -0.85]],
      [cyl(0.12, 0.12, 0.72, 6), '#4f6a5a', [0, 0.9, -0.52], [0, 0, Math.PI / 2]],
    ]) },
    head: { pivot: [0, 1.55, 0], geo: merge([
      [ball(0.4, 1), skin, [0, 0.24, 0.02], [0, 0, 0], [1, 0.95, 0.95]],
      [ball(0.1, 0), '#dd8a5c', [-0.41, 0.24, 0.02]], [ball(0.1, 0), '#dd8a5c', [0.41, 0.24, 0.02]],
      // борода, усы, брови, нос
      [ball(0.37, 1), white, [0, 0.03, 0.12], [0, 0, 0], [1.06, 0.8, 0.95]],
      [wedge(0.3, 0.22, 0.2, 1.3), white, [0, -0.2, 0.34], [0.2, 0, 0]],
      [wedge(0.26, 0.12, 0.13, 0.7), '#ffffff', [0.13, 0.13, 0.43], [0, 0.3, -0.3]], [wedge(0.26, 0.12, 0.13, 0.7), '#ffffff', [-0.13, 0.13, 0.43], [0, -0.3, 0.3]],
      [ball(0.12, 1), '#e8604a', [0, 0.23, 0.45]],
      [box(0.075, 0.12, 0.04), '#241d22', [-0.16, 0.31, 0.38]], [box(0.075, 0.12, 0.04), '#241d22', [0.16, 0.31, 0.38]],
      [box(0.24, 0.075, 0.08), '#ffffff', [-0.17, 0.42, 0.38], [0, 0, -0.3]], [box(0.24, 0.075, 0.08), '#ffffff', [0.17, 0.42, 0.38], [0, 0, 0.3]],
      // пряди бороды, щёки, швы на шляпе
      ...[[-0.24, -0.1, 0.36], [0.24, -0.1, 0.36], [-0.1, -0.27, 0.42], [0.12, -0.26, 0.42], [-0.33, 0.02, 0.2], [0.33, 0.02, 0.2]].map(([x, y, z], i) => [cone(0.1, 0.28, 4), i % 2 ? '#ffffff' : '#ddd6ca', [x, y - 0.08, z], [Math.PI - 0.2, 0, x * -0.8]]), ...[1, -1].map(s => [ball(0.08, 0), '#f08a68', [s * 0.27, 0.2, 0.33]]), [box(0.13, 0.035, 0.04), '#8a3d2c', [0, 0.04, 0.47]], ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257; return [seg([Math.sin(a) * 0.47, 0.57 + Math.cos(a) * 0.115, Math.cos(a) * 0.47 - 0.11], [Math.sin(a) * 0.27, 0.82 + Math.cos(a) * 0.065, Math.cos(a) * 0.27 - 0.165], 0.022, 0.018, 4), coatDark]; }),
      // зюйдвестка: поля сзади ниже, чем спереди
      [cyl(0.47, 0.74, 0.2, 10), coat, [0, 0.47, -0.09], [-0.24, 0, 0], [0.98, 1, 1.1]],
      [cyl(0.745, 0.75, 0.05, 10), coatDark, [0, 0.36, -0.115], [-0.24, 0, 0], [0.98, 1, 1.1]],
      [cyl(0.28, 0.48, 0.26, 10), coat, [0, 0.68, -0.13], [-0.24, 0, 0]],
      [cyl(0.08, 0.29, 0.12, 10), coat, [0, 0.86, -0.175], [-0.24, 0, 0]],
    ]) },
    armL: { pivot: [0.42, 1.36, 0], geo: heroArm(1) },
    armR: { pivot: [-0.42, 1.36, 0], geo: heroArm(-1) },
    legL: { pivot: [0.22, 0.72, 0], geo: heroLeg },
    legR: { pivot: [-0.22, 0.72, 0], geo: heroLeg },
  };
  // Автомат направлен вдоль +Z, начало у рукояти
  const rod = [Math.PI / 2, 0, 0];
  const gun = merge([
    [box(0.2, 0.24, 0.62), dark, [0, 0.02, 0.08]], [box(0.13, 0.08, 0.5), steel, [0, 0.17, 0.1]], [box(0.23, 0.09, 0.26), steel, [0, 0.03, 0.2]],
    [cyl(0.115, 0.115, 0.52, 8), steel, [0, 0.03, 0.64], rod], [cyl(0.13, 0.13, 0.06, 8), dark, [0, 0.03, 0.42], rod],
    ...[0.52, 0.66, 0.8].flatMap((z, i) => [[box(0.24, 0.05, 0.06), sole, [0, 0.03, z]], [box(0.05, 0.24, 0.06), sole, [0, 0.03, z + (i % 2) * 0.02]]]),
    [cyl(0.075, 0.075, 0.24, 7), dark, [0, 0.03, 0.98], rod], [cyl(0.1, 0.1, 0.1, 8), steel, [0, 0.03, 1.12], rod], [box(0.05, 0.12, 0.05), steel, [0, 0.17, 0.9]],
    [cyl(0.23, 0.23, 0.22, 10), brass, [0, -0.2, 0.2], [0, 0, Math.PI / 2]], [cyl(0.24, 0.24, 0.05, 10), '#a86f1c', [0.12, -0.2, 0.2], [0, 0, Math.PI / 2]], [cyl(0.24, 0.24, 0.05, 10), '#a86f1c', [-0.12, -0.2, 0.2], [0, 0, Math.PI / 2]],
    [wedge(0.13, 0.36, 0.26, 1, 0.5), wood, [0, -0.04, -0.4], [Math.PI / 2 + 0.12, 0, 0]], [box(0.09, 0.24, 0.12), wood, [0, -0.2, -0.12], [0.3, 0, 0]],
  ]);
  const axe = merge([
    [cyl(0.055, 0.065, 1.5, 6), wood, [0, 0, 0.55], rod], [cyl(0.075, 0.075, 0.1, 6), leatherD, [0, 0, -0.18], rod], [cyl(0.08, 0.08, 0.12, 6), dark, [0, 0, 0.92], rod],
    [box(0.3, 0.17, 0.3), '#d43527', [0.03, 0, 1.17]], [wedge(0.46, 0.34, 0.13, 0.62, 1.05), '#d43527', [0.32, 0, 1.17], [Math.PI / 2, 0, Math.PI / 2]],
    [wedge(0.66, 0.16, 0.09, 0.72, 1.3), '#dfe2e6', [0.55, 0, 1.17], [-Math.PI / 2, 0, -Math.PI / 2]],
  ]);

  // ---------- окружение ----------
  const bark = '#6b452f', barkD = '#54341f', stone = '#8a8790', stoneD = '#6f6c78', moss = '#8a9a34';
  const leaves = (x, y, z, r) => [['#e8822a', 0, 0, 0, 1], ['#d5661f', 0.75, -0.2, 0.3, 0.75], ['#f29a3c', -0.6, 0.1, -0.35, 0.7]].map(([c, a, b, d, k]) => [ball(r * k, 0), c, [x + a * r, y + b * r, z + d * r], [a, b, d], [1.15, 0.6, 1.1]]);
  const tree = merge([
    [seg([0, 0, 0], [0.12, 1.3, 0], 0.4, 0.25, 6), bark], [seg([0.12, 1.25, 0], [-0.1, 2.3, 0.1], 0.25, 0.17, 6), bark],
    ...[0, 2.1, 4.2].map(a => [seg([Math.sin(a) * 0.62, -0.05, Math.cos(a) * 0.62], [0, 0.42, 0], 0.09, 0.22, 5), barkD]),
    ...strand([[0.1, 1.5, 0], [0.75, 2.1, 0.1], [0.9, 2.8, 0.2], [1.3, 3.2, 0.15]], 0.18, 0.06, bark, 5), ...strand([[0.75, 2.1, 0.1], [1.4, 2.3, -0.2], [1.7, 2.7, -0.2]], 0.11, 0.05, barkD, 5),
    ...strand([[-0.1, 2.2, 0.1], [-0.7, 2.7, 0.2], [-0.8, 3.3, 0.1], [-1.2, 3.7, 0]], 0.17, 0.05, bark, 5), ...strand([[-0.7, 2.7, 0.2], [-1.35, 2.75, 0.4], [-1.6, 3.05, 0.4]], 0.1, 0.05, barkD, 5),
    ...strand([[-0.1, 2.2, 0.1], [0.05, 3, -0.3], [0.25, 3.6, -0.3]], 0.15, 0.05, bark, 5),
    ...leaves(1.35, 3.25, 0.15, 0.42), ...leaves(1.75, 2.75, -0.2, 0.34), ...leaves(-1.2, 3.75, 0, 0.45), ...leaves(-1.65, 3.1, 0.4, 0.36), ...leaves(0.25, 3.65, -0.3, 0.42),
    ...[[0.9, 0.5], [-0.8, 0.7], [0.4, -0.95], [-0.9, -0.5]].map(([x, z], i) => [ball(0.14, 0), i % 2 ? '#e8822a' : '#d5661f', [x, 0.04, z], [i, i, 0], [1.4, 0.3, 1]]),
  ]);
  const rock = merge([
    [new T.DodecahedronGeometry(0.92, 0), stone, [0, 0.42, 0], [0.4, 0.3, 0.1], [1.12, 0.85, 1]], [new T.DodecahedronGeometry(0.52, 0), stoneD, [0.82, 0.22, 0.38], [1, 0, 0.4]], [new T.DodecahedronGeometry(0.34, 0), stone, [-0.72, 0.14, 0.6], [0.3, 1, 0]],
    [new T.DodecahedronGeometry(0.62, 0), moss, [-0.05, 0.98, -0.02], [0.4, 0.5, 0.1], [1.2, 0.42, 1.05]],
    ...[[-0.95, -0.4], [0.75, -0.65], [0.3, 0.98]].flatMap(([x, z], k) => [-0.12, 0, 0.12].map((q, i) => [cone(0.09, 0.44 + i * 0.08, 3), '#6f8a2c', [x + q, 0.2, z + (i % 2) * 0.1], [0.1, i + k, -q * 3]])),
  ]);
  // Разбитая лодка
  const boat = (() => {
    const c = '#3f8a80', cD = '#2f6d68', p = [], half = [[-1.35, 0.45], [-0.6, 0.72], [0.2, 0.74], [0.95, 0.5], [1.6, 0.04]];
    for (const x of [-1, 1]) for (let i = 0; i < 4; i++) { if (x > 0 && i === 1) continue; const [z0, w0] = half[i], [z1, w1] = half[i + 1], up = i === 3 ? 0.18 : 0, l = Math.hypot(z1 - z0, w1 - w0), a = Math.atan2((w1 - w0) * x, z1 - z0), mx = x * (w0 + w1) / 2, mz = (z0 + z1) / 2;
      p.push([box(0.1, 0.34, l + 0.04), cD, [mx * 0.86, 0.22, mz], [0, a, x * -0.25]], [box(0.1, 0.3, l + 0.06), c, [mx, 0.5 + up / 2, mz], [-up / 2, a, x * -0.12]], [box(0.17, 0.07, l + 0.08), '#5aa89a', [mx * 1.02, 0.67 + up / 2, mz], [-up / 2, a, 0]]); }
    p.push([box(1.0, 0.08, 2.3), '#5c3d28', [0, 0.1, 0]], [box(0.98, 0.5, 0.1), c, [0, 0.42, -1.36]], [box(0.14, 0.85, 0.16), cD, [0, 0.5, 1.62], [0.2, 0, 0]]);
    p.push([box(1.35, 0.07, 0.26), '#b87a45', [0, 0.5, -0.65]], [box(1.3, 0.07, 0.26), '#a86b3a', [-0.05, 0.46, 0.35], [0, 0.12, 0.14]]);
    p.push([box(0.16, 0.05, 0.6), c, [1.25, 0.05, -0.2], [0, 0.7, 0]], [box(0.14, 0.05, 0.45), '#5aa89a', [1.45, 0.05, 0.45], [0, -0.4, 0]]);
    return merge(p);
  })();
  const crate = (() => {
    const l = '#c08447', d = '#93592c', p = [[box(0.88, 0.88, 0.88), l, [0, 0.47, 0]]], q = 0.45;
    for (const y of [0.07, 0.87]) for (const s of [-1, 1]) p.push([box(1, 0.13, 0.12), d, [0, y, s * q]], [box(0.12, 0.13, 1), d, [s * q, y, 0]]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) p.push([box(0.13, 0.9, 0.13), d, [x * q, 0.47, z * q]]);
    for (const s of [-1, 1]) p.push([box(0.11, 1.0, 0.05), d, [0, 0.47, s * 0.455], [0, 0, 0.78]], [box(0.05, 1.0, 0.11), d, [s * 0.455, 0.47, 0], [0.78, 0, 0]], [box(0.11, 0.05, 1.05), d, [0, 0.9, 0], [0, 0.78 * s, 0]]);
    return merge(p);
  })();
  const grass = merge([-0.16, -0.05, 0.06, 0.17].map((x, i) => [cone(0.065, 0.4 + (i % 2) * 0.16, 3), '#ffffff', [x, 0.2, (i % 2) * 0.12 - 0.05], [0.1 - (i % 2) * 0.3, i, -x * 2.4]]));
  // Маяк с домиком смотрителя; домик стоит справа, в точке MODELS.house
  const house = { x: 2.35, z: 1.2 };
  const tower = (() => {
    const p = [], H = 9, n = 5, red = '#c9402f', cream = '#f3e6cd', iron = '#3f3b47', glass = '#ffd76a';
    for (let i = 0; i < n; i++) { const r = k => 1.95 - 0.8 * k / n; p.push([cyl(r(i + 1), r(i), H / n, 10), i % 2 ? red : cream, [0, H / n * (i + 0.5), 0]]); }
    p.push([cyl(2.3, 2.55, 0.5, 10), stone, [0, 0.2, 0]], [cyl(1.72, 1.3, 0.32, 10), cream, [0, H + 0.06, 0]], [cyl(1.76, 1.76, 0.1, 10), iron, [0, H + 0.26, 0]]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1) / 10 * Math.PI * 2, q = 1.66; p.push([cyl(0.04, 0.04, 0.6, 4), iron, [Math.sin(a) * q, H + 0.6, Math.cos(a) * q]], [seg([Math.sin(a) * q, H + 0.9, Math.cos(a) * q], [Math.sin(b) * q, H + 0.9, Math.cos(b) * q], 0.04, 0.04, 4), iron]); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; p.push([cyl(0.06, 0.06, 1.8, 4), iron, [Math.sin(a) * 1.0, H + 1.15, Math.cos(a) * 1.0]]); }
    p.push([cyl(1.08, 1.08, 0.12, 8), iron, [0, H + 2.05, 0]], [cyl(0.25, 1.38, 0.95, 8), red, [0, H + 2.55, 0]], [ball(0.24, 0), red, [0, H + 3.15, 0]], [cyl(0.04, 0.05, 0.6, 4), iron, [0, H + 3.5, 0]]);
    p.push([box(0.62, 0.95, 0.2), cream, [0, 5.1, 1.42], [-0.09, 0, 0]], [box(0.42, 0.72, 0.22), glass, [0, 5.1, 1.45], [-0.09, 0, 0]], [box(0.44, 0.06, 0.24), iron, [0, 5.1, 1.46], [-0.09, 0, 0]]);
    p.push([box(1.1, 1.75, 0.3), stoneD, [-0.1, 1.0, 1.86], [-0.09, 0, 0]], [box(0.82, 1.5, 0.34), '#7a4526', [-0.1, 0.95, 1.89], [-0.09, 0, 0]]);
    // домик
    const { x, z } = house, roof = new T.CylinderGeometry(1.32, 1.32, 2.5, 3);
    p.push([box(2.0, 1.5, 2.1), '#b9aca4', [x, 0.75, z]], [box(2.1, 0.3, 2.2), stoneD, [x, 0.15, z]], [roof, red, [x, 1.95, z], [-Math.PI / 2, 0, 0], [1.12, 1, 0.85]]);
    p.push([box(0.8, 0.8, 0.1), '#6b3f24', [x, 0.88, z + 1.05]], [box(0.62, 0.62, 0.14), glass, [x, 0.88, z + 1.05]], [box(0.06, 0.64, 0.18), '#6b3f24', [x, 0.88, z + 1.05]], [box(0.64, 0.06, 0.18), '#6b3f24', [x, 0.88, z + 1.05]], [box(0.34, 0.8, 0.34), stoneD, [x + 0.55, 2.4, z - 0.4]]);
    // камни у подножия
    for (const [a, r, s] of [[-1.3, 2.7, 0.8], [-2.1, 2.7, 1.05], [-2.9, 2.6, 0.9], [2.5, 2.8, 1.1], [-0.75, 2.55, 0.5]]) p.push([new T.DodecahedronGeometry(s, 0), a < -2 ? stone : stoneD, [Math.sin(a) * r, s * 0.4, Math.cos(a) * r], [a, r, 0]]);
    return merge(p);
  })();
  const heart = merge([[ball(0.26, 1), '#ff4b5c', [-0.17, 0.12, 0]], [ball(0.26, 1), '#ff4b5c', [0.17, 0.12, 0]], [cone(0.4, 0.55, 8), '#ff4b5c', [0, -0.2, 0], [Math.PI, 0, 0], [1, 1, 0.6]]]);
  const heartRim = merge([[ball(0.35, 1), '#ffffff', [-0.17, 0.12, 0]], [ball(0.35, 1), '#ffffff', [0.17, 0.12, 0]], [cone(0.53, 0.76, 8), '#ffffff', [0, -0.22, 0], [Math.PI, 0, 0], [1, 1, 0.66]]]); // чуть больше сердечка: рисуется изнанкой, получается белая обводка

  // ---------- остальное оружие: направлено вдоль +Z, начало у рукояти ----------
  const shotgun = merge([
    ...[-0.085, 0.085].map(x => [cyl(0.085, 0.085, 1.05, 8), steel, [x, 0.1, 0.62], rod]), ...[-0.085, 0.085].map(x => [cyl(0.1, 0.1, 0.08, 8), dark, [x, 0.1, 1.12], rod]),
    [box(0.3, 0.26, 0.42), dark, [0, 0.04, 0]], [box(0.32, 0.1, 0.2), brass, [0, 0.03, 0.02]], [wedge(0.24, 0.17, 0.5, 0.9), wood, [0, -0.06, 0.5]],
    [wedge(0.17, 0.62, 0.32, 1, 0.5), wood, [0, -0.08, -0.46], [Math.PI / 2 + 0.2, 0, 0]], [box(0.1, 0.24, 0.12), wood, [0, -0.2, -0.12], [0.3, 0, 0]], [box(0.05, 0.08, 0.05), brass, [0, 0.21, 1.08]],
  ]);
  const harpoonTip = [[cyl(0.045, 0.045, 1.0, 6), steel, [0, 0, 0], rod], [cone(0.13, 0.3, 4), '#e8ebee', [0, 0, 0.62], rod], [cone(0.07, 0.24, 4), '#e8ebee', [0.1, 0, 0.42], [-Math.PI / 2, 0, 0.5]], [cone(0.07, 0.24, 4), '#e8ebee', [-0.1, 0, 0.42], [-Math.PI / 2, 0, -0.5]]];
  const spear = merge(harpoonTip); // летящий гарпун
  const harpoon = merge([
    [box(0.18, 0.22, 0.95), '#2f7f86', [0, 0, 0.2]], [cyl(0.09, 0.09, 0.7, 8), dark, [0, 0.13, 0.45], rod], ...harpoonTip.map(([g, c, p, r]) => [g, c, [p[0], p[1] + 0.13, p[2] + 0.72], r]),
    ...[-1, 1].flatMap(s => [[box(0.52, 0.09, 0.1), brass, [s * 0.27, 0.08, 0.62], [0, s * 0.5, 0]], [seg([s * 0.48, 0.1, 0.48], [0, 0.12, -0.05], 0.025, 0.025, 4), bone]]),
    [cyl(0.17, 0.17, 0.2, 9), leather, [0, -0.17, 0.3], [0, 0, Math.PI / 2]], [wedge(0.14, 0.42, 0.26, 1, 0.5), wood, [0, -0.04, -0.42], [Math.PI / 2 + 0.12, 0, 0]], [box(0.09, 0.24, 0.12), wood, [0, -0.2, -0.12], [0.3, 0, 0]],
  ]);
  const minigun = merge([
    ...[0, 1, 2, 3, 4, 5].map(i => [cyl(0.05, 0.05, 1.0, 6), steel, [Math.sin(i * 1.047) * 0.13, Math.cos(i * 1.047) * 0.13, 0.75], rod]),
    ...[0.42, 0.85, 1.2].map(z => [cyl(0.21, 0.21, 0.08, 10), dark, [0, 0, z], rod]), [cyl(0.25, 0.25, 0.42, 10), '#c9402f', [0, 0, 0.12], rod], [cyl(0.2, 0.25, 0.14, 10), dark, [0, 0, -0.14], rod],
    [cyl(0.27, 0.27, 0.3, 10), brass, [0.02, -0.32, 0.12], [0, 0, Math.PI / 2]], [cyl(0.28, 0.28, 0.05, 10), '#a86f1c', [0.18, -0.32, 0.12], [0, 0, Math.PI / 2]], [cyl(0.28, 0.28, 0.05, 10), '#a86f1c', [-0.14, -0.32, 0.12], [0, 0, Math.PI / 2]],
    [box(0.1, 0.22, 0.1), dark, [0, 0.3, -0.02]], [box(0.12, 0.1, 0.4), wood, [0, 0.43, 0.05]], [box(0.12, 0.26, 0.12), wood, [0, -0.16, -0.24], [0.3, 0, 0]],
  ]);
  const shellParts = [[cyl(0.13, 0.13, 0.34, 8), '#c9402f', [0, 0, 0], rod], [cone(0.13, 0.26, 8), white, [0, 0, 0.3], rod], [box(0.36, 0.03, 0.14), dark, [0, 0, -0.14]], [box(0.03, 0.36, 0.14), dark, [0, 0, -0.14]]];
  const shell = merge(shellParts); // летящая ракета
  const rocket = merge([
    [cyl(0.2, 0.2, 1.15, 10), '#5b7a4a', [0, 0.1, 0.25], rod], [cyl(0.27, 0.2, 0.2, 10), '#43603a', [0, 0.1, 0.86], rod], [cyl(0.2, 0.28, 0.24, 10), '#43603a', [0, 0.1, -0.4], rod],
    [cyl(0.215, 0.215, 0.1, 10), coat, [0, 0.1, 0.5], rod], ...shellParts.slice(0, 2).map(([g, c, p, r]) => [g, c, [p[0], 0.1, p[2] + 0.9], r]),
    [box(0.08, 0.16, 0.2), brass, [0, 0.36, 0.15]], [box(0.1, 0.28, 0.13), wood, [0, -0.18, -0.08], [0.3, 0, 0]], [box(0.1, 0.24, 0.12), wood, [0, -0.17, 0.42]],
  ]);
  const guns = { rifle: gun, shotgun, harpoon, minigun, rocket };
  // Монета со звездой маяка
  const coin = merge([[cyl(0.32, 0.32, 0.1, 10), '#f7b51d', [0, 0, 0], rod], [cyl(0.24, 0.24, 0.13, 10), '#ffdc62', [0, 0, 0], rod], ...[0, 0.785, 1.57, 2.356].map(a => [box(0.06, 0.34, 0.15), '#d98a10', [0, 0, 0], [0, 0, a]])]);
  const coinRim = cyl(0.42, 0.42, 0.24, 14).rotateX(Math.PI / 2); // обводка монетки, рисуется изнанкой
  // Ящик с оружием и парашют к нему
  const airbox = (() => {
    const g = '#5b7a4a', d = '#3f5a36', p = [[box(1.3, 0.86, 0.96), g, [0, 0.47, 0]], [box(1.38, 0.16, 1.04), d, [0, 0.95, 0]], [box(1.38, 0.12, 1.04), d, [0, 0.08, 0]]];
    for (const x of [-0.42, 0.42]) p.push([box(0.14, 1.06, 1.08), coat, [x, 0.52, 0]]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) p.push([box(0.12, 0.98, 0.12), d, [x * 0.64, 0.5, z * 0.47]]);
    p.push([box(0.24, 0.26, 0.08), brass, [0, 0.76, 0.52]], [box(0.09, 0.4, 0.04), white, [0, 0.42, 0.49], [0, 0, 0.785]], [box(0.09, 0.4, 0.04), white, [0, 0.42, 0.49], [0, 0, -0.785]], [cyl(0.1, 0.13, 0.14, 7), '#ff4b5c', [0, 1.09, 0]]);
    return merge(p);
  })();
  const chute = (() => { // купол из красных и белых клиньев
    const p = [], n = 10, at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], rows = [[0.05, 4.1], [0.95, 3.85], [1.55, 3.3], [1.7, 2.75]];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, v = []; for (let k = 0; k < 3; k++) { const [r0, y0] = rows[k], [r1, y1] = rows[k + 1], A = at(a, r0, y0), B = at(b, r0, y0), D = at(a, r1, y1), E = at(b, r1, y1); v.push(...A, ...D, ...E, ...A, ...E, ...B); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); p.push([g, i % 2 ? '#d43527' : white]); if (i % 2) p.push([seg([Math.sign(Math.sin(a)) * 0.5, 1, Math.sign(Math.cos(a)) * 0.35], at(a, 1.68, 2.78), 0.02, 0.02, 3), bone]); }
    return merge(p);
  })();

  return { guns, shots: { harpoon: spear, rocket: shell }, kit: { merge, box, ball, cyl, cone, wedge, seg, strand, tatter }, coin, coinRim, airbox, chute, hero, axe,
    tree, rock, boat, crate, grass, tower, house, heart, heartRim };
})();
