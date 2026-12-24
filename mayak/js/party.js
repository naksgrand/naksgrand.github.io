// Новогоднее событие: снег на Острове маяка, гирлянды, ёлка на каждой карте и колпаки у зомби.
// Включается и выключается само по часам устройства: первый и последний день лежат в party (config.js). После последнего дня игра такая же, как без этого файла.
// Праздничные задания ведёт quests.js. Чтобы повторить событие через год, поменяйте даты и id.
const PARTY = (() => {
  const P = CONFIG.party, X = -6.6, Z = -14.8; // X, Z: где стоит ёлка
  const day = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
  const due = () => day() >= P.from && day() <= P.until, on = due();
  if (on) CONFIG.maps.island.about = 'Зимний остров с маяком';
  const WARM = new Set(Object.keys(CONFIG.enemies)); WARM.delete('bomber'); // взрывун без колпака: в красном его путали бы с шустриком

  let lights = [], fir, ring;
  // Модели. Вызывает game.js до того, как соберёт сцену
  function models() {
    if (!on) return;
    const T = THREE, PI = Math.PI, K = MODELS.kit, { merge, box, ball, cyl, cone, seg, strand } = K, snow = '#eef6fb', snowD = '#cfe1ec', red = '#d8281e', gold = '#ffc62a';
    const at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    // склеивает две готовые геометрии; то, что впереди, рисуется и на низком качестве
    const join = (a, b) => { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const p = a.attributes[k].array, q = b.attributes[k].array, r = new Float32Array(p.length + q.length); r.set(p); r.set(q, p.length); g.setAttribute(k, new T.Float32BufferAttribute(r, 3)); } g.userData = { core: a.attributes.position.count + (b.userData.core ?? b.attributes.position.count) }; return g; };

    // ---------- колпаки ----------
    const hat = merge([[cyl(0.46, 0.5, 0.2, 8), snow, [0, 0.08, 0]], [cyl(0.3, 0.43, 0.32, 7), red, [0, 0.3, 0]], [seg([0, 0.42, 0], [0.14, 0.72, -0.04], 0.3, 0.17, 6), '#e2352a'], [seg([0.14, 0.7, -0.04], [0.42, 0.72, 0.02], 0.17, 0.08, 5), red], [ball(0.13, 0), snow, [0.5, 0.64, 0.03]]]);
    // место колпака на голове: x, y, z, наклон вперёд, наклон вбок, размер
    const HEADS = { walker: [0, 0.5, -0.1, -0.3, -0.1, 0.98], runner: [0, 0.36, -0.02, -0.25, 0, 0.8], piglet: [0, 0.5, 0, -0.1, 0.12, 1.05], brute: [0, 0.52, 0, -0.1, -0.12, 1.15], spitter: [0, 0.56, -0.08, -0.2, 0.1, 0.82], diver: [0, 0.62, -0.02, -0.12, -0.1, 0.92] };
    for (const id in HEADS) { const [x, y, z, rx, rz, s] = HEADS[id], part = MODELS.enemies[id].head, g = hat.clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(s, s, s))); part.geo = join(g, part.geo); }

    // ---------- ёлка ----------
    const tiers = [[2.0, 2.1, 1.75], [1.6, 1.9, 2.95], [1.18, 1.65, 4.05], [0.74, 1.35, 5.05]]; // радиус, высота, середина
    const rim = y => { let r = 0; for (const [R, h, m] of tiers) { const k = (m + h / 2 - y) / h; if (k >= 0 && k <= 1) r = Math.max(r, R * k); } return r; };
    const parcel = (x, z, w, h, c, b, a) => { const q = Math.cos(a), s = Math.sin(a); return [[box(w, h, w), c, [x, h / 2, z], [0, a, 0]], [box(w * 1.04, h * 1.03, w * 0.2), b, [x, h / 2, z], [0, a, 0]], [box(w * 0.2, h * 1.03, w * 1.04), b, [x, h / 2, z], [0, a, 0]], ...[-1, 1].map(t => [ball(w * 0.17, 0), b, [x + t * q * w * 0.16, h + w * 0.08, z - t * s * w * 0.16], [0, a, 0], [1.3, 0.8, 0.8]])]; };
    fir = merge([[cyl(0.26, 0.36, 1.1, 7), '#6b452f', [0, 0.45, 0]], [cyl(1.5, 1.9, 0.14, 11), snow, [0, 0.05, 0]],
      ...tiers.flatMap(([r, h, y], i) => [[cone(r, h, 9), i % 2 ? '#2f8a4a' : '#24743c', [0, y, 0], [0, i * 0.5, 0]], ...[0.4, 2.5, 4.6].map(a => { const p = at(a + i, r * 0.66, y - h * 0.16); return [ball(r * 0.26, 0), i % 2 ? snowD : snow, p, [0, a, 0], [1.25, 0.42, 1]]; })]),
      ...Array.from({ length: 22 }, (_, i) => { const y = 1.05 + i * 0.21, a = i * 2.4; return [ball(0.17 - i * 0.002, 1), [red, gold, '#3f8fe0', '#f4f0e6'][i % 4], at(a, rim(y) + 0.03, y)]; }),
      ...parcel(1.5, 1.35, 0.72, 0.6, '#c93a2b', gold, 0.4), ...parcel(0.55, 2.0, 0.55, 0.45, '#2f7f96', '#f1ece6', 1.0), ...parcel(-1.35, 1.6, 0.8, 0.5, '#e8a21c', '#c93a2b', -0.3)]);
    // огоньки в двух наборах: мигают по очереди
    const HUE = [[2.6, 0.35, 0.2], [2.4, 1.5, 0.3], [0.3, 1.0, 2.6], [0.4, 2.0, 0.6]].map(c => new T.Color().setRGB(...c));
    const pair = pts => [0, 1].map(k => merge(pts.filter((_, i) => i % 2 === k).map((p, i) => [ball(p[3] || 0.11, 0), HUE[(i * 2 + k) % 4], p.slice(0, 3)])));
    const firPts = Array.from({ length: 46 }, (_, i) => { const y = 0.95 + i * 0.1; return [...at(i * 0.62, rim(y) + 0.05, y), 0.085]; });
    const firHot = pair(firPts), star = merge([0, 1, 2, 3, 4].map(i => [cone(0.17, 0.5, 4), new T.Color().setRGB(3.2, 2.1, 0.45), [Math.sin(i * 1.2566) * 0.24, 6.02 + Math.cos(i * 1.2566) * 0.24, 0], [0, 0, -i * 1.2566], [1, 1, 0.55]]));

    // ---------- гирлянды и снег на маяке ----------
    const turn = Array.from({ length: 61 }, (_, i) => { const y = 2.3 + i * 0.104; return at(i * 0.42 - 0.5, 1.95 - 0.8 * y / 9 + 0.07, y - 0.12 * Math.abs(Math.sin(i * 0.785))); });
    const H = MODELS.house, eave = Array.from({ length: 9 }, (_, i) => [H.x - 1.05 + i * 0.262, 1.52 - 0.1 * Math.abs(Math.sin(i * 0.785)), H.z + 1.3]), rail = Array.from({ length: 20 }, (_, i) => at(i / 20 * PI * 2, 1.72, 9.82));
    const wire = pts => pts.slice(1).map((p, i) => [seg(pts[i], p, 0.025, 0.025, 3), '#234a34']);
    const hot = pair([...turn.map(p => [...p, 0.12]), ...rail.map(p => [...p, 0.11]), ...eave.map(p => [...p, 0.09])]);
    const roof = new T.CylinderGeometry(1.32, 1.32, 2.3, 3), white = merge([
      ...wire(turn), ...wire(eave), [cyl(0.24, 1.2, 0.8, 8), snow, [0, 11.72, 0]], [ball(0.27, 0), snow, [0, 12.2, 0]],
      [roof, snow, [H.x, 2.07, H.z], [-PI / 2, 0, 0], [1.04, 1, 0.82]], [box(0.42, 0.14, 0.42), snow, [H.x + 0.55, 2.86, H.z - 0.4]],
      ...Array.from({ length: 11 }, (_, i) => [ball(0.62 + (i % 3) * 0.14, 0), i % 2 ? snow : snowD, at(i * 0.571 + 1.0, 2.6, 0.02), [0, i, 0], [1.4, 0.45, 1]]).filter(p => !(p[2][2] > 1.9 && Math.abs(p[2][0]) < 1.3))]);

    // ---------- остров зимой ----------
    const I = MAPS.list.island, ICE = MAPS.list.ice, c = k => new T.Color(k), S1 = c('#b6cbd9'), S2 = c('#d2e2eb'), PATH = c('#a9a79c'), WET = c('#7f93a2'), EDGE = c('#a4c3d4');
    MAPS.PROPS.winterFir = { geo: MAPS.PROPS.fir.geo, r: MAPS.PROPS.tree.r }; // не держит пули, как и осеннее дерево на том же месте
    const swap = { tree: 'winterFir', rock: 'snowRock' }; // у камня те же размеры, поэтому бой не меняется
    Object.assign(I, { sky: '#86abc4', hemi: ['#d8ecfa', '#7f8fa8', 1.25], sun: ['#ffe9cc', 1.95], water: '#24587c', foam: '#ffffff', dirt: '#dfeef7', weather: 'snow', decor: 'party', tuft: ICE.tuft, snowy: true,
      paint(o, x, z, k) { if (k > 0.985) o.copy(WET); else if (k > 0.9) o.copy(EDGE); else o.copy(S1).lerp(S2, 0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(z * 0.3) * 2) * Math.cos(z * 0.38)); const path = Math.abs(x + 7 * Math.max(0, Math.min(1, -z / 27))); if (z < 2 && z > -27.5 && path < 1.5) o.lerp(PATH, 0.45); },
      mark: { ...I.mark, geo: join(MODELS.tower, white) }, props: [...I.props.map(([n, ...a]) => [swap[n] || n, ...a]), ['snowman', -9.5, 1.5, 0.6, 1], ['snowman', 14, 14, -0.7, 1.05]] });
    for (const k in MAPS.list) { const m = MAPS.list[k]; m.props = m.props.filter(q => Math.hypot(q[1] - X, q[2] - Z) > 2.4); } // под ёлкой ничего не стоит
    ICE.snowy = true; MAP_PICS.island = MAP_PICS.party || MAP_PICS.island;

    const lamp = () => new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); lights = [lamp(), lamp()];
    // ёлочный шар, который падает с зомби, и его тёмная обводка (рисуется изнанкой, как у монет)
    const toy = merge([[ball(0.34, 1), '#e02a20', [0, 0, 0]], [cyl(0.352, 0.352, 0.12, 12), gold, [0, 0, 0]], [cyl(0.12, 0.14, 0.13, 7), gold, [0, 0.37, 0]], [new T.TorusGeometry(0.07, 0.028, 4, 8), gold, [0, 0.47, 0]]]), toyRim = merge([[ball(0.43, 1), '#ffffff', [0, 0, 0]], [cyl(0.2, 0.22, 0.3, 7), '#ffffff', [0, 0.4, 0]]]);
    PARTY.kit = { firHot, star, hot, toy, toyRim };
  }

  // Ёлка стоит на каждой карте, гирлянды только на маяке. Геометрия общая, при смене карты не удаляется
  let own = null;
  function build(MAP, { world, mesh, hotMat, obstacles, halo }) {
    if (!on) return; const T = THREE, k = PARTY.kit, put = (geo, m, x, z) => { const o = new T.Mesh(geo, m); o.position.set(x, 0, z); world.add(o); return o; };
    const tree = mesh(fir); tree.position.set(X, 0, Z); world.add(tree); own = { tree: [tree, put(k.star, hotMat, X, Z), ...k.firHot.map((g, i) => put(g, lights[i], X, Z))], tower: [] };
    if (MAP.id === 'island') own.tower = k.hot.map((g, i) => put(g, lights[i], MAP.mark.x, MAP.mark.z));
    obstacles.push({ x: X, z: Z, r: 1.35, block: true }); halo.halo.push([X, 6.05, Z, 1.5, '#ffc24a', 0.5]); halo.floor.push([X, 0.06, Z, 5.2, '#ffb04a', 0.3]);
    ring = new T.Mesh(new T.RingGeometry(P.near - 0.09, P.near + 0.09, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1e8a4c', transparent: true, opacity: 0.6, depthWrite: false })); ring.position.set(X, 0.05, Z); ring.userData.own = true; ring.visible = false; world.add(ring);
  }
  // story: идёт сценка, ёлка в ней не нужна; still: на низком качестве огоньки горят ровно; clear: маяк стал прозрачным, потому что за ним герой
  function tick(clock, { story, still, clear, circle }) {
    if (!on || !own) return; lights.forEach((m, i) => { const k = still ? 0.9 : 0.35 + 0.75 * (0.5 + 0.5 * Math.sin(clock * 2.6 + i * Math.PI)); m.color.setRGB(k, k, k); });
    for (const o of own.tree) o.visible = !story; for (const o of own.tower) o.visible = !clear; ring.visible = circle;
  }
  const until = () => new Date(P.until + 'T12:00').toLocaleDateString(LANG.id === 'zh' ? 'zh-CN' : LANG.id, { day: 'numeric', month: 'long' });
  return { on, due, models, build, tick, until, warm: t => on && WARM.has(t), near: (x, z) => on && Math.hypot(x - X, z - Z) < P.near };
})();
