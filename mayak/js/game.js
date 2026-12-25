// Логика игры. Числа баланса в config.js, внешний вид в models.js, звуки в sound.js.
{
PARTY.models(); // новогодние колпаки, ёлка и зимний остров, если событие идёт
const T = THREE, C = CONFIG, $ = id => document.getElementById(id);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const JOINTS = ['body', 'head', 'armL', 'armR', 'legL', 'legR'];
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

// ================= сцена =================
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const OPT = () => SETTINGS.v;
let lower = 0; // на сколько шагов картинка упрощена сама, если устройство не успевает
const pixels = () => Math.min(devicePixelRatio || 1, 2) * { low: 0.6, mid: 0.8, high: 1 }[OPT().res] * [1, 0.9, 0.72, 0.72][lower];
const scene = new T.Scene(); const skyPlain = scene.background = new T.Color('#5c86a0'); scene.fog = new T.Fog('#5c86a0', 34, 85);
const camera = new T.PerspectiveCamera(40, 1, 0.5, 160);
function resize() { renderer.setPixelRatio(pixels()); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const hemi = new T.HemisphereLight('#cfe9ee', '#7a5a3a', 1.5); scene.add(hemi);
const sun = new T.DirectionalLight('#ffe0b0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 70 }); scene.add(sun, sun.target);
const flash = new T.PointLight('#ffc95a', 0, 11, 1.6); scene.add(flash); let boomLight = 0;

const mat = FX.lit(new T.MeshLambertMaterial({ vertexColors: true })), groundMat = FX.lit(new T.MeshLambertMaterial({ vertexColors: true }), 'ground');
const mesh = (geo, m = mat) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; return o; };

// ================= карта =================
// Всё, что относится к одной карте, лежит в группе world и пересобирается при смене карты. Описания карт в maps.js и config.js.
let MAP, R, MENU, wheel = null, cannons = [], pads = [], world, grass, lights, barrels = [], walls = [], touchMode = SETTINGS.touch;
const obstacles = []; // круги столкновений; block: останавливает пули, wall: держит и боссов, flat: лежит на земле (лава)
const shore = a => R * MAP.shape(a);
function groundY(x, z) { const k = Math.hypot(x, z) / shore(Math.atan2(z, x)); return k < 0.93 ? 0 : -Math.min(1.9, (k - 0.93) * (MAP.steep || 13)); }
const water = FX.water(); scene.add(water); FX.init(renderer, scene, camera, (x, z) => groundY(x, z));
const towerMat = FX.lit(new T.MeshLambertMaterial({ vertexColors: true, transparent: true })), hotMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const lamp = new T.Mesh(new T.IcosahedronGeometry(0.62, 1), new T.MeshBasicMaterial({ color: '#fff2b0' })); scene.add(lamp);
const beams = new T.Group(); scene.add(beams);
for (const s of [0, Math.PI]) { const g = new T.CylinderGeometry(0.35, 3.6, 34, 16, 1, true); g.translate(0, -17, 0); g.rotateX(-Math.PI / 2); { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = 1 - Math.min(1, Math.abs(p.getZ(i)) / 34); c.push(k, k, k); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); } const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffe9a0', vertexColors: true, transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.rotation.y = s; beams.add(m); }
const spot = new T.SpotLight('#ffe39a', 130, 60, 0.2, 0.6, 1.4); scene.add(spot, spot.target);
const cam = new T.Vector3(), look = new T.Vector3(), camTall = new T.Vector3(), lookTall = new T.Vector3(); // камера в меню

const own = (geo, m, y = 0) => { const o = new T.Mesh(geo, m); o.userData.own = true; o.position.y = y; world.add(o); return o; }; // геометрия только этой карты, удаляется вместе с ней
function buildGround() {
  const pos = [], col = [], N = Math.round(R * 0.88) * 2, cell = 1.45, J = MAP.flat ? 0 : 0.6;
  const h = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v) - 0.5; };
  const pt = (i, j) => { const x = (i - N / 2 + h(i, j, 1) * J + (J ? (j % 2) * 0.5 : 0)) * cell, z = (j - N / 2 + h(i, j, 2) * J) * cell; return [x, groundY(x, z), z]; };
  const c = new T.Color();
  const tri = (a, b, d, q) => {
    pos.push(...a, ...b, ...d); const x = q ? q[0] : (a[0] + b[0] + d[0]) / 3, z = q ? q[1] : (a[2] + b[2] + d[2]) / 3;
    MAP.paint(c, x, z, Math.hypot(x, z) / shore(Math.atan2(z, x))); c.multiplyScalar(0.94 + 0.12 * Math.abs(Math.sin(x * 12.9 + z * 78.2)));
    for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b);
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = pt(i, j), b = pt(i + 1, j), d = pt(i, j + 1), e = pt(i + 1, j + 1), q = J ? null : [(a[0] + e[0]) / 2, (a[2] + e[2]) / 2]; if (Math.hypot(a[0], a[2]) > shore(Math.atan2(a[2], a[0])) * 1.2 + 2) continue; tri(a, d, e, q); tri(a, e, b, q); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); own(g, groundMat).receiveShadow = true;
  if (MAP.curb) { const p = [], n = 150; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, r0 = shore(a) * 0.925, r1 = shore(b) * 0.925, x0 = Math.cos(a) * r0, z0 = Math.sin(a) * r0, x1 = Math.cos(b) * r1, z1 = Math.sin(b) * r1; p.push([MODELS.kit.box(0.5, 0.34, Math.hypot(x1 - x0, z1 - z0) + 0.06), i % 2 ? MAP.curb[0] || '#e8b52c' : MAP.curb[1] || '#3f3f49', [(x0 + x1) / 2, 0.12, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0]]); } const o = own(MODELS.kit.merge(p), mat); o.castShadow = o.receiveShadow = true; }
}
function put([name, x, z, rot = 0, s = 1]) {
  const p = MAPS.PROPS[name], o = p.hot ? new T.Mesh(p.geo, hotMat) : mesh(p.geo), sea = Math.hypot(x, z) > shore(Math.atan2(z, x)); o.position.set(x, sea ? -0.75 : groundY(x, z), z); o.rotation.y = rot; o.scale.setScalar(s); world.add(o); if (p.glow) { const g = new T.Mesh(p.glow, hotMat); g.position.copy(o.position); g.rotation.y = rot; g.scale.setScalar(s); world.add(g); } if (p.hot || p.glow) lamplight(p.hot ? p.geo : p.glow, x, o.position.y, z, rot, s);
  const dir = rot + (p.across ? Math.PI / 2 : 0); if (p.r && !sea) for (const q of p.line || [0]) obstacles.push({ x: x + Math.sin(dir) * q * s, z: z + Math.cos(dir) * q * s, r: p.r * s, block: !!p.block, wall: !!p.wall });
}
// Ореол вокруг светящихся частей: место и цвет берутся из самой модели
function lamplight(geo, x, y, z, rot, s, k = 1) {
  const q = geo.userData.lamp ||= (() => { geo.computeBoundingSphere(); geo.computeBoundingBox(); const c = geo.boundingSphere.center, a = geo.attributes.color, m = new T.Color(0, 0, 0); for (let i = 0; i < a.count; i++) { m.r += a.getX(i); m.g += a.getY(i); m.b += a.getZ(i); } return { x: c.x, y: c.y, z: c.z, r: geo.boundingSphere.radius, c: m.multiplyScalar(1 / a.count).offsetHSL(0, 0.25, -0.08) }; })();
  const lx = x + (q.x * Math.cos(rot) + q.z * Math.sin(rot)) * s, lz = z + (q.z * Math.cos(rot) - q.x * Math.sin(rot)) * s, r = Math.min(q.r * s, 4);
  if (geo.boundingBox.max.y - geo.boundingBox.min.y > 0.4) lights.halo.push([lx, y + q.y * s, lz, r * 1.5 + 0.7, q.c, 0.34 * k]); if (y > -0.5) lights.floor.push([lx, 0.06, lz, r * 1.7 + 2.2, q.c, 0.32 * k]);
}
function mood(q) { // цвет неба, свет и вода: свои у каждой карты и у ночной сценки
  skyPlain.set(q.sky); scene.fog.color.set(q.sky); [scene.fog.near, scene.fog.far] = q.fog || [34, 85]; hemi.color.set(q.hemi[0]); hemi.groundColor.set(q.hemi[1]); hemi.intensity = q.hemi[2]; sun.color.set(q.sun[0]); sun.intensity = q.sun[1]; FX.map(q, shore);
}
// Огонь на Острове маяка: горит в меню, а в бою погас, потому что его украл Капитан Спрут (js/intro.js). После финала горит всегда
let burning = true;
function light(on) { if (!MAP.mark.beam) return; burning = lamp.visible = beams.visible = on; spot.intensity = on ? 130 : 0; }
// skin: другой свет и земля для испытания дня (LOOKS в maps.js)
function buildMap(id, skin = '') {
  if (MAP?.id === id && MAP.skin === skin) return;
  if (world) { scene.remove(world); world.traverse(o => { if (!o.userData.own) return; o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material !== mat && o.material !== hotMat && o.material !== groundMat && !o.userData.keep) o.material.dispose(); }); }
  SOUND.map(id); MAP = { ...C.maps[id], ...MAPS.list[id], ...MAPS.LOOKS[skin], id, skin }; R = MAP.radius; world = new T.Group(); scene.add(world); obstacles.length = 0;
  mood(MAP); lights = { halo: [], floor: [], dark: [] };
  buildGround();
  // главная постройка и вид на неё из меню
  const m = MAP.mark, tower = mesh(m.geo, towerMat); tower.position.set(m.x, 0, m.z); world.add(tower); towerMat.opacity = 1;
  for (const [g, q] of [[m.extra, mat], [m.hot, hotMat]]) if (g) { const o = new T.Mesh(g, q); o.receiveShadow = q === mat; o.position.copy(tower.position); world.add(o); }
  wheel = null; if (m.turn) { wheel = new T.Group(); wheel.position.set(m.x, m.turnY, m.z); const w = new T.Mesh(m.turn[0], mat); w.castShadow = true; wheel.add(w, new T.Mesh(m.turn[1], hotMat)); world.add(wheel); } // колесо обозрения
  for (const [x, z, r] of m.blocks) obstacles.push({ x: m.x + x, z: m.z + z, r, block: true, wall: true });
  lamp.position.set(m.x, m.lamp, m.z); lamp.visible = beams.visible = !!m.beam; beams.position.copy(lamp.position); spot.position.copy(lamp.position); spot.intensity = m.dark ? 0 : 130; spot.angle = 0.2; spot.penumbra = 0.6; spot.distance = 60;
  MENU = { x: m.x + 5, z: -10.5 }; cam.set(MENU.x + 3.2, 2.1, MENU.z + 7.6); look.set(MENU.x - 3.2, 2.9, MENU.z - 4); camTall.set(MENU.x + 10, 3.2, MENU.z + 14); lookTall.set(MENU.x + 0.3, 2.7, MENU.z - 1.1);
  for (const p of MAP.props) put(p);
  for (const [x, z, r] of MAP.lakes || []) { for (const [g, q] of [[MAPS.poolHot, hotMat], [MAPS.poolRim, mat]]) { const o = new T.Mesh(g, q); o.position.set(x, 0, z); o.rotation.y = x; o.scale.set(r, 1 + r * 0.35, r); o.receiveShadow = q === mat; world.add(o); } obstacles.push({ x, z, r: r + 0.1, wall: true, flat: true }); }
  for (const [x, z, r] of MAP.ponds || []) { const g = new T.CircleGeometry(r, 13).rotateX(-Math.PI / 2), g2 = new T.CircleGeometry(r * 0.62, 7).rotateX(-Math.PI / 2); for (const [q, c, y] of [[g, MAP.pond?.[0] || '#7cc4e2', 0.005], [g2, MAP.pond?.[1] || '#93d2ea', 0.008]]) { const o = own(q, new T.MeshLambertMaterial({ color: c }), y); o.position.x = x; o.position.z = z; o.rotation.y = x; o.receiveShadow = true; } }
  barrels = (MAP.barrels || []).map(([x, z]) => { const o = MAP.charge ? new T.Mesh(MAP.charge.geo, hotMat) : mesh(MAPS.barrel); o.position.set(x, 0, z); o.rotation.y = x; world.add(o); const b = { x, z, r: 0.5, block: true, barrel: true, mesh: o, live: true, t: 0 }; obstacles.push(b); return b; });
  cannons = (MAP.cannons || []).map(([x, z]) => { const g = mesh(MAPS.cannon), q = own(new T.RingGeometry(1.9, 2.15, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1f8fd8', transparent: true, depthWrite: false }), 0.04); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); q.position.x = x; q.position.z = z; world.add(g); obstacles.push({ x, z, r: 0.95, block: true }); return { x, z, g, ring: q, t: 0, yaw: g.rotation.y, kick: 0 }; });
  pads = (MAP.pads || []).map(([x, z, r]) => { const o = new T.Mesh(MAPS.pad, hotMat); o.position.set(x, 0, z); o.rotation.y = r; world.add(o); return { x, z }; });
  for (const [x, z] of MAP.geysers || []) put(['vent', x, z, x]);
  PARTY.build(MAP, { world, mesh, hotMat, obstacles, halo: lights });
  walls = obstacles.filter(o => o.wall);
  { const { geo, n, colors } = MAP.tuft, o = grass = new T.InstancedMesh(geo.clone(), FX.lit(new T.MeshLambertMaterial({ vertexColors: true }), 'grass'), n), m = new T.Matrix4(), c = new T.Color(), pits = [...(MAP.lakes || []), ...(MAP.ponds || []), ...(MAP.pads || []).map(p => [p[0], p[1], 1.8]), ...(MAP.geysers || []).map(p => [p[0], p[1], 1.2])];
    for (let i = 0; i < n; i++) { let x, z; do { const a = rnd(6.283), r = Math.sqrt(rnd()) * R * 0.86; x = Math.cos(a) * r; z = Math.sin(a) * r; } while (pits.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.3)); m.makeRotationY(rnd(6)).scale(new T.Vector3().setScalar(rnd(0.7, 1.5))); m.setPosition(x, 0, z); o.setMatrixAt(i, m); o.setColorAt(i, c.set(colors[i % 4])); }
    o.receiveShadow = true; o.userData.own = true; world.add(o); grassCount(); }
  DECOR.build(MAP, { world, hotMat, shore, groundY, obstacles, lights });
  for (const [x, z, r] of MAP.lakes || []) lights.floor.push([x, 0.05, z, r * 2.3, '#ff6a1c', 0.55]);
  for (const o of obstacles) if (!o.flat && !o.barrel) lights.dark.push([o.x, groundY(o.x, o.z) + 0.02, o.z, o.r * 1.75, '#ffffff', 0.62]);
  { const c = { dark: '#ff4a30', volcano: '#ff7a24' }[id]; if (c) lights.halo.push([m.x, m.lamp, m.z, id === 'volcano' ? 6.5 : 4, c, 0.75]); } // огонь на главной постройке
  FX.lamps(lights, world); light(true);
}
function grassCount() { grass.count = Math.round(MAP.tuft.n * { none: 0, few: 0.4, full: 1 }[OPT().grass]); grass.visible = grass.count > 0; DECOR.amount({ none: 0.35, few: 0.65, full: 1 }[OPT().grass]); }
const inPond = (x, z) => !!MAP.ponds && MAP.ponds.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < p[2] ** 2), slippery = (x, z) => !!trial?.ice || (!!MAP.grip && inPond(x, z)), sticky = (x, z) => MAP.mud && inPond(x, z) ? MAP.mud : 1;
// красные бочки: взрываются от пули, удара и соседнего взрыва, ранят только врагов
function pop(b, delay = 0) { if (b.live && !b.t) b.t = delay || 1e-6; }
function barrelStep(dt) { for (const b of barrels) if (b.live && b.t && (b.t -= dt) <= 0) { const q = MAP.barrel; setBarrel(b, false); cause = q.zap ? 'crystal' : 'barrel'; explode(b.x, b.z, q.blast, q.damage, q.zap ? 5 : 12, !!q.zap); if (q.zap) { chain(b.x, b.z, { chain: q.zap, damage: q.damage * 2, push: 6 }, null); SOUND.play('zap', { at: b }); } cause = ''; burst(b.x, 0.8, b.z, MAP.charge?.color || '#dc3a26', 10, 7, 0.26); } }
function setBarrel(b, on) { b.live = b.mesh.visible = on; b.t = 0; const i = obstacles.indexOf(b); if (on && i < 0) obstacles.push(b); if (!on && i >= 0) obstacles.splice(i, 1); }
// камни с вулкана, гейзеры и молнии: место удара заранее отмечено красным
function rockStep(dt) {
  const q = MAP.rocks; if (!q || S.teach || S.rest > 0 || S.boss || S.bossT > 0) return; if ((S.rockT -= dt) > 0) return; S.rockT = rnd(...q.every);
  if (q.kind === 'geyser') { const near = MAP.geysers.map(([x, z]) => ({ x, z, d: Math.hypot(x - S.x, z - S.z) + rnd(6) })).sort((a, b) => a.d - b.d).slice(0, q.count); near.forEach((p, i) => later(i * 0.25, () => { strike(p.x, p.z, q.radius, q.flight, q.damage, 'geyser'); SOUND.play('bubble', { at: p }); })); return; }
  if (q.kind === 'rock') { shake = Math.max(shake, 0.3); SOUND.play('fall'); }
  for (let i = 0; i < q.count; i++) { const a = rnd(6.283), r = i ? rnd(4, 11) : rnd(1.5); later(i * 0.18, () => { strike(S.x + Math.sin(a) * r, S.z + Math.cos(a) * r, q.radius, q.flight, q.damage, q.kind, MAP.mark); }); }
}
function rockHit(p) { // удар дошёл до земли
  const q = MAP.rocks; if (p.kind === 'rock') { explode(p.x, p.z, p.r, q.foeDamage, 9); return; }
  if (p.kind === 'sky') { S.rays.push({ x: p.x, z: p.z, t: 0, zap: true, sky: true }); burst(p.x, 0.3, p.z, '#8fe6ff', 10, 6, 0.18); SOUND.play('zap', { at: p }); }
  else { S.jets.push({ x: p.x, z: p.z, t: 0 }); burst(p.x, 0.5, p.z, '#c8f8ff', 22, 11, 0.26); SOUND.play('splat', { at: p }); }
  for (const f of [...S.foes]) { const dx = f.x - p.x, dz = f.z - p.z, d = Math.hypot(dx, dz) || 1; if (d < p.r + f.c.radius) hit(f, q.foeDamage, dx / d, dz / d, 11); }
}
// старые пушки: рядом с героем наводятся на ближайшую толпу и стреляют, потом перезаряжаются
function cannonStep(dt) {
  const q = MAP.cannon; if (!q) return;
  for (const c of cannons) { c.kick = Math.max(0, c.kick - dt * 3); if (c.t > 0) { if ((c.t -= dt) <= 0) SOUND.play('ready'); } else if (!S.dead && Math.hypot(S.x - c.x, S.z - c.z) < q.near) {
      let aim = null, top = 0; for (const f of S.foes) { const d = Math.hypot(f.x - c.x, f.z - c.z); if (f.born < 0.6 || d > q.reach) continue; let n = 1.5 - d / q.reach; for (const o of S.foes) if (Math.hypot(o.x - f.x, o.z - f.z) < q.blast) n++; if (n > top) { top = n; aim = f; } }
      if (aim) { c.t = q.every; c.kick = 1; c.yaw = Math.atan2(aim.x - c.x, aim.z - c.z); const s = Math.sin(c.yaw), k = Math.cos(c.yaw); S.shells.push({ x0: c.x + s * 1.4, z0: c.z + k * 1.4, x: aim.x, z: aim.z, t: 0, time: 0.5 }); burst(c.x + s * 1.6, 1.3, c.z + k * 1.6, '#ffb52e', 10, 5, 0.22); shake = Math.max(shake, 0.4); SOUND.play('shot-cannon', { at: c }); } } }
  S.shells = S.shells.filter(p => { if ((p.t += dt) < p.time) return true; cause = 'cannon'; explode(p.x, p.z, q.blast, q.damage, 12); cause = ''; return false; });
}
function drawToys(dt) { // пушки, струи гейзеров, ядра, колесо
  for (const c of cannons) { c.g.rotation.y += angDiff(c.yaw, c.g.rotation.y) * (1 - Math.exp(-dt * 25)); c.g.position.set(c.x - Math.sin(c.yaw) * c.kick * 0.4, 0, c.z - Math.cos(c.yaw) * c.kick * 0.4); const on = c.t <= 0; c.ring.material.opacity = on ? 0.65 + 0.25 * Math.sin(clock * 5) : 0.2; c.ring.scale.setScalar(on ? 1 : 1 - 0.5 * c.t / MAP.cannon.every); }
  if (wheel) wheel.rotation.z = clock * 0.12;
  jets3.count = 0; S.jets = S.jets.filter(j => (j.t += dt) < 0.6); for (const j of S.jets) { const k = Math.min(1, j.t * 9) * Math.min(1, (0.6 - j.t) * 5); place(M, j.x, 0, j.z, 0, clock * 6, 0, SC.set(1, Math.max(0.02, k), 1)); col.setRGB(1, 1, 1); push(jets3, M, col); } done(jets3);
}
// снег и искры: кубики вокруг камеры, пролетевшие за край появляются с другой стороны
const flakes = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ toneMapped: false }), 150); flakes.frustumCulled = false; scene.add(flakes);
const seeds = Array.from({ length: 150 }, () => [rnd(40), rnd(18), rnd(40), rnd(0.7, 1.3)]);
const RGB = ['#ff8fb0', '#ffe27a', '#8fe6ff', '#c49cff'];
// up: летит вверх, v: скорость, w: снос вбок, s: размер (или ширина, высота, глубина), c: цвет
const AIR = { snow: { v: 3.2, w: 2, s: 0.1, c: '#ffffff' }, ember: { up: true, v: 1.6, w: 0.8, s: 0.07, c: '#ffa040' }, rain: { v: 24, w: 5, s: [0.025, 0.75, 0.025], c: '#a8bce8', tilt: 0.2 }, bubble: { up: true, v: 1.5, w: 0.3, s: 0.12, c: '#c8f8ff' }, fly: { up: true, v: 0.35, w: 0.5, s: 0.08, c: '#e8ff7a', blink: true }, glow: { up: true, v: 0.5, w: 0.3, s: 0.07, c: '#a8d8ff', blink: true }, confetti: { v: 1.1, w: 0.7, s: [0.13, 0.02, 0.09], c: '#ffffff', mix: RGB } };
function drawWeather(cx, cz) {
  const w = AIR[MAP.weather]; flakes.visible = !!w; if (!w) return; const n = flakes.count = OPT().fx === 'low' ? 60 : 150, wrap = (v, m) => ((v % m) + m) % m;
  if (flakes.kind !== w) { flakes.kind = w; flakes.material.color.set(w.c); for (let i = 0; i < 150; i++) flakes.setColorAt(i, col.set(w.mix ? w.mix[i % 4] : '#ffffff')); flakes.instanceColor.needsUpdate = true; }
  for (let i = 0; i < n; i++) { const [a, b, c, k] = seeds[i], t = clock * k, z = w.blink ? k * (0.55 + 0.45 * Math.sin(t * 3 + i)) : k, turn = w.tilt ? 0 : t; place(M, cx - 20 + wrap(a + t * w.w + (w.tilt ? 0 : Math.sin(t + i)) - cx, 40), w.up ? wrap(b + t * w.v, 14) : 16 - wrap(b + t * w.v, 16), cz - 20 + wrap(c + (w.tilt ? 0 : Math.cos(t * 0.8 + i)) - cz, 40), turn, turn * 1.3, w.tilt || 0, w.s.length ? SC.set(w.s[0] * k, w.s[1] * k, w.s[2] * k) : w.s * z); flakes.setMatrixAt(i, M); }
  flakes.instanceMatrix.needsUpdate = true;
}

// Карты открываются по цепочке: надо отбить need волн за один бой на предыдущей карте. Открытое остаётся навсегда; выбор и рекорды хранятся в браузере
const MAP_IDS = Object.keys(C.maps), beaten = new Set((store.get('mayak-bosses') || '').split(',').filter(k => C.bosses[k])); let waves = {}, mapNew = false;
try { waves = JSON.parse(store.get('mayak-waves')) || {}; } catch (e) {}
// раньше первые карты открывались за боссов: у тех, кто успел, они остаются
const opened = new Set(store.get('mayak-open') !== null ? store.get('mayak-open').split(',').filter(Boolean) : [['port', 'crab'], ['ice', 'bosun'], ['volcano', 'jelly']].filter(([, b]) => beaten.has(b)).map(([m]) => m)), prevMap = id => MAP_IDS[MAP_IDS.indexOf(id) - 1], nextMap = id => MAP_IDS[MAP_IDS.indexOf(id) + 1];
const openMap = id => { opened.add(id); store.set('mayak-open', [...opened].join(',')); };
for (const id of MAP_IDS.slice(1)) if (waves[prevMap(id)] > C.maps[id].need) opened.add(id); store.set('mayak-open', [...opened].join(',')); // в waves записана волна, до которой дошли: отбито на одну меньше
const isOpen = id => !C.maps[id].need || opened.has(id) || OPT().allMaps;
function checkMap() { const id = nextMap(MAP.id); if (!id || opened.has(id) || S.wave < C.maps[id].need) return; openMap(id); S.opened = id; mapNew = true; S.news = 1.6; } // волна отбита
let ground = store.get('mayak-map'); if (!C.maps[ground] || !isOpen(ground)) ground = MAP_IDS[0];
buildMap(ground);

// ================= герой =================
const makeRig = () => { const hero = { g: new T.Group(), legs: new T.Group(), top: new T.Group(), j: {} };
hero.bend = {}; for (const k of JOINTS) { const o = hero.j[k] = mesh(MODELS.hero[k].geo); if (k.length === 4) { const b = hero.bend[k] = { value: new T.Vector2(0, k.startsWith('arm') ? -0.38 : -0.3) }; o.material = FX.lit(new T.MeshLambertMaterial({ vertexColors: true }), 'model', b); o.customDepthMaterial = FX.shadowBend(b); } (k.startsWith('leg') ? hero.legs : hero.top).add(o); } hero.g.add(hero.legs, hero.top); return hero; }, hero = makeRig();
let H = C.heroes.keeper; // кто сейчас в бою: числа из heroes в config.js, модель из heroes.js
function dressRig(o, id) { for (const k of JOINTS) { const p = MODELS.heroes[id][k]; o.j[k].geometry = p.geo; o.j[k].position.set(...p.pivot); } o.g.scale.setScalar(C.heroes[id].size || 1); }
function dress(id) { H = { ...C.heroes[id], id }; dressRig(hero, id); }
const gunM = mesh(MODELS.guns.rifle); gunM.position.set(-0.12, 1.12, 0.55); hero.top.add(gunM);
const axeM = mesh(MODELS.blades.knife); hero.top.add(axeM);
const muzzle = new T.Mesh(new T.IcosahedronGeometry(0.3, 0), new T.MeshBasicMaterial({ color: '#fff0a0' })); muzzle.position.set(-0.12, 1.15, 1.85); hero.top.add(muzzle);
scene.add(hero.g);
const slash = new T.Mesh(undefined, new T.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); slash.rotation.x = -Math.PI / 2; const slashG = new T.Group(); slashG.add(slash); scene.add(slashG);
const ring = new T.Mesh(new T.RingGeometry(0.72, 0.86, 32), new T.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.55, depthWrite: false })); ring.rotation.x = -Math.PI / 2; scene.add(ring);

// ================= массовая отрисовка =================
function pool(geo, material, cap, shadow) {
  const o = new T.InstancedMesh(geo, material, cap); o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
  o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = shadow; o.count = 0; scene.add(o); return o;
}
const push = (o, m, c) => { if (o.count < o.instanceMatrix.count) { o.setMatrixAt(o.count, m); o.setColorAt(o.count++, c); } };
const done = o => { o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; if (o.geometry.attributes.aBend) o.geometry.attributes.aBend.needsUpdate = true; o.visible = o.count > 0; };
// у рук и ног своя копия геометрии с углом сгиба в локте или колене для каждого зомби
const bendMat = FX.lit(new T.MeshLambertMaterial({ vertexColors: true }), 'model', true), bendDepth = FX.shadowBend(true), limb = k => k.length === 4;
const rigs = {}, rigPart = (t, k) => { const cap = C.bosses[t] ? 4 : C.maxAlive + 90; let geo = MODELS.enemies[t][k].geo; if (!limb(k)) return pool(geo, mat, cap, true);
  const g = new T.BufferGeometry(); for (const a in geo.attributes) g.setAttribute(a, geo.attributes[a]); g.setAttribute('aBend', new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2).setUsage(T.DynamicDrawUsage)); const o = pool(g, bendMat, cap, true); o.customDepthMaterial = bendDepth; return o; };
for (const t in C.enemies) { rigs[t] = {}; for (const k of JOINTS) rigs[t][k] = rigPart(t, k); }
// Боссов много, поэтому их модели строятся только тогда, когда нужны: по одной части в перерывах между волнами (warmBoss) или сразу, если босс уже пришёл. halfRig: ещё не готовые
const halfRig = {}; const lite = () => OPT().fx === 'low' || lower > 1, slim = (t, k, o) => o.geometry.setDrawRange(0, lite() ? MODELS.enemies[t][k].geo.userData.core : Infinity);
function rigStep(t) { const r = halfRig[t] ||= {}, k = JOINTS.find(q => !r[q]); r[k] = rigPart(t, k); slim(t, k, r[k]); if (Object.keys(r).length === JOINTS.length) { rigs[t] = r; delete halfRig[t]; } }
function rig(t) { while (!rigs[t]) rigStep(t); return rigs[t]; }
function dropRigs(keep) { if (S) { const gone = q => C.bosses[q.type] && !keep.includes(q.type); S.debris = S.debris.filter(q => !gone(q)); S.foes = S.foes.filter(q => !gone(q)); } for (const o of [rigs, halfRig]) for (const t in o) if (C.bosses[t] && !keep.includes(t)) { for (const k in o[t]) { scene.remove(o[t][k]); o[t][k].geometry.dispose(); o[t][k].dispose(); } delete o[t]; MODELS.forget(t); } } // ушли на другую карту: память свободна
function warmBoss() { if (trial) { const w = trial.waves.slice(S.wave).find(w => w.boss !== undefined), id = w && MAP.bosses[w.boss]; if (id && !rigs[id]) rigStep(id); return; } const p = C.bossPlan, n = p.from + Math.max(0, Math.ceil((S.wave + 0.5 - p.from) / p.every)) * p.every, id = C.bossOf(n, MAP.bosses).id; if (!rigs[id]) rigStep(id); }
const pushLimb = (o, m, c, angle, y) => { const n = o.count; push(o, m, c); if (o.count > n) o.geometry.attributes.aBend.setXY(n, angle, y); };
const plain = new T.MeshLambertMaterial(), glow = new T.MeshBasicMaterial();
const bits = pool(new T.OctahedronGeometry(0.75, 0), plain, 420, false), shots = pool(new T.BoxGeometry(0.09, 0.09, 1.5), glow, 80, false);
const blob = (() => { const g = new T.CircleGeometry(1, 14), p = g.attributes.position; for (let i = 1; i < p.count - 1; i++) { const k = 0.72 + 0.4 * Math.abs(Math.sin(i * 2.4)); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } p.setXY(p.count - 1, p.getX(1), p.getY(1)); g.rotateX(-Math.PI / 2); return g; })();
const decals = pool(blob, new T.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 130, false); decals.receiveShadow = true;
// сердечко теряется в крови, а монетка в траве, поэтому у них обводка, а под сердечком ещё светлый круг
const WHITE = new T.Color(1, 1, 1), RIM = new T.Color('#3a1204'), DARK_MAPS = ['volcano', 'dark'], heartRims = pool(MODELS.heartRim, new T.MeshBasicMaterial({ side: T.BackSide, toneMapped: false }), 12, false), coinRims = pool(MODELS.coinRim, new T.MeshBasicMaterial({ side: T.BackSide, toneMapped: false }), 420, false), heartSpots = pool(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff3dc', toneMapped: false, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 12, false), heartRings = pool(new T.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), 12, false);
const hearts3 = pool(MODELS.heart, mat, 12, true), coins3 = pool(MODELS.coin, mat, 420, true), toys3 = pool(PARTY.on ? PARTY.kit.toy : MODELS.coin, mat, 8, true), toyRims = pool(PARTY.on ? PARTY.kit.toyRim : MODELS.coinRim, new T.MeshBasicMaterial({ side: T.BackSide, toneMapped: false }), 8, false);
const fly = {}; for (const k in MODELS.shots) fly[k] = pool(MODELS.shots[k], MODELS.glowing.includes(k) ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) : mat, k === 'flame' || k === 'frost' ? 90 : 60, false); // снаряды с собственной моделью
const rays = pool(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false }), 220, false); // лучи и молнии
const globs = pool(MODELS.glob, mat, 60, true), hatches = pool(MODELS.hatch, mat, 60, true);
const danger = pool(new T.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false }), 150, false), dangerIn = pool(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.3, depthWrite: false }), 150, false); // красные круги: сюда придётся удар
const blast3 = pool(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.6, depthWrite: false }), 24, false);
const ice3 = pool(new T.CylinderGeometry(0.55, 0.95, 2.1, 6).translate(0, 0.95, 0), new T.MeshLambertMaterial({ color: '#a9e8ff', emissive: '#2f7fa8', flatShading: true, transparent: true, opacity: 0.55, depthWrite: false }), 120, false); // лёд вокруг замёрзших
const lanes3 = pool(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }), 12, false); // красные полосы перед рывком и ударом якоря
const orbs3 = pool(MODELS.orb, glow, 120, false), tents3 = pool(MODELS.tentacle, mat, 16, true), balls3 = pool(MODELS.shots.cannon, mat, 16, true);
const jets3 = pool(new T.CylinderGeometry(1.5, 0.75, 7, 9, 1, true).translate(0, 3.5, 0), new T.MeshBasicMaterial({ color: '#c8f8ff', toneMapped: false, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }), 12, false); // струи гейзеров
const arrow = new T.Mesh(MODELS.arrow, new T.MeshBasicMaterial({ color: '#ff3b2a', toneMapped: false })); arrow.visible = false; scene.add(arrow);
const guide = new T.Mesh(MODELS.arrow, new T.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); guide.visible = false; scene.add(guide); // стрелка обучения
const boxM = mesh(MODELS.airbox), chuteM = mesh(MODELS.chute), boxG = new T.Group(); chuteM.material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); boxG.add(boxM, chuteM); boxG.visible = false; scene.add(boxG);
const mark = new T.Mesh(new T.RingGeometry(1.15, 1.4, 32), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, depthWrite: false })); mark.rotation.x = -Math.PI / 2; mark.visible = false; scene.add(mark);
const ray3 = new T.Mesh(new T.CylinderGeometry(0.5, 0.75, 16, 14, 1, true), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); ray3.visible = false; scene.add(ray3);

// графика из настроек
function applyGraphics() {
  const o = OPT(), real = lower < 3 && (o.shadows === 'mid' || o.shadows === 'high'), size = o.shadows === 'high' ? 2048 : 1024;
  sun.castShadow = real; if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; }
  for (const t in rigs) for (const k of JOINTS) slim(t, k, rigs[t][k]);
  FX.setup({ glow: o.glow && lower < 1, low: o.fx === 'low' }); grassCount(); resize();
}
const blobs = () => OPT().shadows === 'blob' || (lower > 2 && OPT().shadows !== 'none');

// ================= состояние =================
const IDS = Object.keys(C.weapons), FIRST = IDS[0], EDGES = Object.keys(C.blades); // оружие по возрастанию силы; с первого начинают
// кошелёк и купленное оружие хранятся в браузере и остаются между забегами
let bank = Math.max(0, Math.floor(+store.get('mayak-coins')) || 0), gems = Math.max(0, Math.floor(+store.get('mayak-gems')) || 0), // монеты и алмазы
  owned = new Set([FIRST, ...(store.get('mayak-guns') || '').split(',').filter(k => C.weapons[k])]), chosen = store.get('mayak-gun') || FIRST;
let edges = new Set([EDGES[0], ...(store.get('mayak-blades') || '').split(',').filter(k => C.blades[k])]), edge = store.get('mayak-blade'); if (!edges.has(edge)) edge = EDGES[0]; // холодное оружие: купленное и то, что в руках
// монеты боя ждут в S.loot и попадают в кошелёк, когда герой погиб. mayak-run: запас на случай, если игру закрыла сама система или игрок закрыл вкладку, его зачисляет следующий запуск
{ const v = Math.max(0, Math.floor(+store.get('mayak-run')) || 0); if (v) { bank += v; store.set('mayak-coins', bank); store.set('mayak-run', 0); } }
const save = () => { store.set('mayak-coins', bank); store.set('mayak-run', S.loot); store.set('mayak-gems', gems); store.set('mayak-guns', [...owned].join(',')); store.set('mayak-gun', chosen); store.set('mayak-blades', [...edges].join(',')); store.set('mayak-blade', edge); CREW.save(); QUESTS.save(); };
const tens = () => Object.values(waves).filter(w => w >= 10).length, gunsWon = () => [...owned].filter(k => !C.weapons[k].donate).length + edges.size;
let trial = null; // испытание дня, которое сейчас идёт: день, карта и условия из trials (config.js); в обычном бою null
function setTrial(t) { trial = t; document.body.classList.toggle('trial', !!t); document.body.classList.toggle('nogun', !!t && !t.gun); }
const idle = () => mode === 'menu' || mode === 'trial' || mode === 'armory' || mode === 'atlas' || mode === 'crew'; // экраны, за которыми видна сцена меню
let mode = 'menu', S, best = +(store.get('mayak-best') || 0), shake = 0, stop = 0, clock = 0, camK = 0;
function reset() {
  dress(CREW.id);
  FX.clear(); S = { shots: 0, step: 1, x: 0, z: 0, vx: 0, vz: 0, yaw: 0, legYaw: 0, phase: 0, hp: H.hp, max: H.hp, safe: 0, ammo: 0, reload: 0, cool: 0, axe: 0, swing: -1, struck: false, kick: 0,
    wave: 0, queue: [], spawnT: 0, rest: 1.2, score: 0, kills: 0, axeKills: 0, combo: 0, comboT: 0, time: 0, dead: 0,
    foes: [], bullets: [], bits: [], debris: [], decals: [], hearts: [], toys: [],
    coins: 0, loot: 0, money: [], chain: 0, chainT: 0, boxT: -1, box: null, blasts: [], spits: [], fuses: [], boom: [], gun: null, own: trial ? trial.gun || FIRST : owned.has(chosen) ? chosen : FIRST, rays: [], wells: [], waves: [], left: Infinity,
    boss: null, bossT: 0, bosses: 0, rout: false, marks: [], lanes: [], orbs: [], tents: [], todo: [], rockT: rnd(4, 7), opened: '', news: 0, boost: 0, shells: [], jets: [], clean: 0, bled: false, teach: null, by: '', final: false }; BRAWL.fresh(S); BONUS.fresh(S);
  for (const b of barrels) setBarrel(b, true);
  if (trial?.life) S.hp = S.max = trial.life; equip(S.own); wield(trial ? trial.blade : edge);
}
// Берёт оружие в руки. left: сколько секунд оно остаётся у героя; своё остаётся всегда
function equip(id, left = Infinity) {
  S.gun = { ...C.gun, ...C.weapons[id], id, lent: left < Infinity }; S.gun.rate *= H.fire; S.gun.reload *= H.reload; S.left = left; S.ammo = S.gun.magazine; S.reload = 0; S.cool = 0.15; showInHands(id);
}
function showInHands(id) {
  gunM.geometry = MODELS.guns[id]; MODELS.guns[id].computeBoundingBox(); muzzle.position.z = 0.65 + MODELS.guns[id].boundingBox.max.z;
}
function wield(id) { // холодное оружие в руки
  const q = C.blades[id], b = S.blade = { ...q, damage: q.damage * H.melee, radius: q.radius * H.reach, cooldown: q.cooldown * H.swing }, arc = Math.min(b.arcDeg, 200) * Math.PI / 200; axeM.geometry = MODELS.blades[id]; slash.geometry.dispose(); slash.geometry = new T.RingGeometry(b.radius * 0.42, b.radius, 28, 1, Math.max(0, (2.2 - arc) / 2), arc * 0.7);
}
reset();
const pointer = { x: innerWidth / 2, y: innerHeight / 2, down: false }, keys = {}, sticks = [null, null]; let axeAsk = false, padWas = {};

const rise = (k, id = MAP.id) => trial ? 1 : 1 + MAP_IDS.indexOf(id) * C.rise[k]; // во сколько раз враги этой карты сильнее (или щедрее), чем на первой
const late = () => (1 + C.tough.grow) ** Math.max(0, S.wave - C.tough.late); // после волны late враги крепнут гораздо быстрее
function spawn(type, x, z) {
  if (x === undefined) { let i = 0; do { // кольцо вокруг героя; за берегом точка сдвигается к кромке воды
      const q = rnd(6.283), d = rnd(C.arena.spawnMin, C.arena.spawnMax); x = S.x + Math.cos(q) * d; z = S.z + Math.sin(q) * d;
      const a = Math.atan2(z, x), lim = shore(a) + 1.1, l = Math.hypot(x, z); if (l > lim) { x *= lim / l; z *= lim / l; }
    } while (++i < 12 && Math.hypot(x - S.x, z - S.z) < 12); }
  const c = C.enemies[type] || C.bosses[type], f = { type, c, x, z, hp: c.hp, sp: c.speed * rnd(0.85, 1.2), kx: 0, kz: 0, yaw: Math.atan2(-x, -z), phase: rnd(6), flash: 0, hitT: 0, state: 'go', t: rnd(1, 2.5), size: (c.size || 1) * (c.big ? 1 : rnd(0.94, 1.12)), armor: c.armor || 0, clang: 0, side: rnd() < 0.5 ? -1 : 1, sway: rnd(6), born: 0, dx: 0, dz: 0, chk: 2, cx: x, cz: z, ghost: 0, max: c.hp, turn: 0 };
  const T = C.tough; if (trial) { if (!c.boss) { f.hp = f.max = c.hp * (type === 'bomber' ? 1 : trial.hp || 1); f.sp *= trial.speed || 1; } } else if (!c.boss && !T.not.includes(type)) f.hp = f.max = c.hp * (1 + Math.max(0, S.wave - T.from + 1) * T.per) * rise('hp') * late(); // с волной и с каждой картой враги крепче
  if (c.boss) rig(type); S.foes.push(f); const y = groundY(x, z); burst(x, y < -0.3 ? -0.5 : 0.1, z, y < -0.3 ? MAP.foam : MAP.dirt, y < -0.3 ? 5 : 8, 3); FX.dust(x, z, MAP.dirt, 5, 0.85); return f;
}
function burst(x, y, z, color, n, power, size = 0.16) {
  if (OPT().fx === 'low') n = Math.ceil(n * 0.4);
  for (let i = 0; i < n && S.bits.length < 400; i++) { const a = rnd(6.283), p = rnd(0.3, 1) * power; S.bits.push({ x, y, z, vx: Math.cos(a) * p, vy: rnd(0.4, 1.2) * power, vz: Math.sin(a) * p, s: size * rnd(0.6, 1.4), r: rnd(6), life: rnd(0.35, 0.8), c: new T.Color(color) }); }
}
let cause = ''; // чем убит зомби, если не своим оружием: 'barrel' или 'lent' (оружие из ящика); взрыв взрывуна засчитывается тому, чем его убили
function hit(f, dmg, dx, dz, power, byAxe) {
  if (f.hp <= 0 || f.gone) return; if (f.move && MOVES[f.move].guard && (f.state === 'charge' || f.state === 'act')) { dmg *= 0.2; if (rnd() < 0.3) SOUND.play('clang', { at: f }); } // спрятался в панцирь
  if (f.armor > 0) { // люк водолаза держит удары спереди; у холодного оружия своя сила против люка
    const front = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw) < -0.25, sx = f.x + Math.sin(f.yaw) * 0.8, sz = f.z + Math.cos(f.yaw) * 0.8;
    if (front) { f.armor -= byAxe ? S.blade.shield : dmg; f.clang = 1; burst(sx, 1.1, sz, '#ffe9a8', 2, 4, 0.1); if (f.armor > 0) { SOUND.play('clang', { at: f }); if (byAxe) { f.kx += dx * power * 0.5; f.kz += dz * power * 0.5; } return; } if (byAxe) QUESTS.add('hatch'); SOUND.play('broken', { at: f }); burst(sx, 1, sz, '#8c98a8', 14, 6, 0.26); burst(sx, 1, sz, '#d99a2b', 6, 6, 0.2); f.t = 0.5; if (!byAxe) return; }
  }
  f.hp -= dmg; f.flash = 1; if (dmg > 0.3) FX.spark(f.x - dx * 0.4, 1.1, f.z - dz * 0.4, '#fff0c0', 2, 5); f.kx += dx * power * f.c.push; f.kz += dz * power * f.c.push;
  const y = f.c.big ? 1.6 : 1, off = f.c.boss ? f.c.radius * 0.9 : 0.3; burst(f.x - dx * off, y, f.z - dz * off, MODELS.goo, byAxe ? 5 : 2, 3.4, 0.13);
  if (f.hp > 0) { SOUND.play('hit', { at: f }); return; }
  kill(f, dx, dz, byAxe ? 9 : 5); if (byAxe) { S.axeKills++; QUESTS.add('axe'); if (f.c.blast) QUESTS.add('defuse'); } else if (cause) QUESTS.add(cause); if (!byAxe && f.c.blast) S.fuses.push({ x: f.x, z: f.z, c: f.c, t: 0.09, cause });
}
function kill(f, dx, dz, power) { if (f.fake) { burst(f.x, 1.6, f.z, '#a98af0', 26, 7, 0.3); SOUND.play('splat', { at: f }); return; } /* двойник босса рассеивается */ gore(f, dx, dz, power);
  S.kills++; S.combo++; S.comboT = 2.2; QUESTS.add('kills'); QUESTS.add(f.c.boss ? 'boss' : f.type); QUESTS.best('combo', S.combo); S.score += Math.round(f.c.points * (1 + Math.min(S.combo, 50) / 10)); SOUND.kill(f); if (PARTY.on && !S.teach) festive(f); if (f.c.boss) { bossDown(f); return; } if (!f.free && !trial) dropCoins(f, dx, dz); if (trial?.pop && !f.c.blast) later(0, () => strike(f.x, f.z, trial.pop.radius, trial.pop.time, trial.pop.damage, 'pop'));
  if (f.c.big) { shake = Math.max(shake, 0.6); stop = 0.07; }
  if ((f.c.big || (S.hp < S.max && rnd() < C.heartChance)) && S.hearts.length < 5 && Math.hypot(f.x, f.z) < R * 0.9) dropHeart(f.x, f.z, 14);
}
// новогоднее событие: задания и ёлочные шары. Шары падают, только пока их просит задание
function festive(f) {
  if (f.c.boss) { QUESTS.add('nyBoss'); return; } if (PARTY.near(f.x, f.z)) QUESTS.add('nyTree'); if (!PARTY.warm(f.type)) return; QUESTS.add('nyHat');
  const p = C.party.toy; if (rnd() < p.chance && S.toys.length < p.most && QUESTS.wants('nyToy') && Math.hypot(f.x, f.z) < R * 0.9) S.toys.push(reachable({ x: f.x + rnd(-0.6, 0.6), z: f.z + rnd(-0.6, 0.6), t: p.life }));
}
function gore(f, dx, dz, power) { // кровь, пятно и разлетающиеся части
  const big = f.c.big, col = MODELS.goo; burst(f.x, big ? 1.5 : 0.9, f.z, col, big ? 40 : 9, big ? 8 : 5, big ? 0.3 : 0.18); FX.mist(f.x, big ? 1.4 : 0.8, f.z, '#b0141a', big ? 9 : 3, big ? 1.9 : 1);
  if (S.decals.length > 125) S.decals.shift(); S.decals.push({ x: f.x, z: f.z, y: groundY(f.x, f.z) + 0.012 + rnd(0.012), r: rnd(6), s: big ? 2.3 : rnd(0.6, 1.05), t: 0, c: new T.Color(col).multiplyScalar(rnd(0.55, 0.75)) });
  for (const k of JOINTS) { if (OPT().fx === 'low' && k !== 'head' && k !== 'body') continue; const p = MODELS.enemies[f.type][k].pivot, a = rnd(6.283); if (S.debris.length > 420) S.debris.shift();
    S.debris.push({ type: f.type, k, size: f.size, x: f.x + (p[0] * Math.cos(f.yaw) + p[2] * Math.sin(f.yaw)) * f.size, y: groundY(f.x, f.z) + p[1] * f.size, z: f.z + (p[2] * Math.cos(f.yaw) - p[0] * Math.sin(f.yaw)) * f.size,
      vx: dx * power * rnd(0.5, 1.2) + Math.cos(a) * 2, vy: rnd(2.5, 7) * (k === 'head' ? 1.3 : 1), vz: dz * power * rnd(0.5, 1.2) + Math.sin(a) * 2, rx: rnd(6), ry: f.yaw, rz: 0, wx: rnd(-9, 9), wz: rnd(-9, 9), life: rnd(1.6, 2.6), floor: big ? 0.35 : 0.14 }); }
}
function dropCoins(f, dx, dz) {
  const q = f.gift || C.coins[f.type] * rise('coins'), v = Math.floor(q) + (rnd() < q % 1 ? 1 : 0), n = Math.min(v, 6);
  for (let i = 0; i < n; i++) { const cost = Math.floor(v / n) + (i < v % n ? 1 : 0); if (S.money.length > 400) { S.money[i].v += cost; continue; }
    const a = rnd(6.283), p = rnd(1, 2.5) + n * 0.4; S.money.push({ x: f.x, y: groundY(f.x, f.z) + 1, z: f.z, vx: Math.cos(a) * p + dx * 2, vy: rnd(4, 6.5), vz: Math.sin(a) * p + dz * 2, v: cost, t: 0, sp: 0, pull: false, w: rnd(6) }); }
}
function gain(v) { S.coins += v; if (LESSONS.free) return; if (S.teach) bank += v; else S.loot += v; QUESTS.add('coins', v); } // монеты и подарок обучения идут в кошелёк сразу
function money(dt) { // монеты: выпрыгивают и лежат, пока герой не подбежит вплотную; magnet в config.js включает притяжение
  S.chainT -= dt; if (S.chainT <= 0) S.chain = 0;
  S.money = S.money.filter(w => {
    w.t += dt; const dx = S.x - w.x, dz = S.z - w.z, d = Math.hypot(dx, dz) || 0.01; w.pull = !S.dead && (w.pull || (w.t > 0.4 && d < Math.max(C.coins.pick, C.coins.magnet, BONUS.pull())));
    if (w.pull) { w.sp = Math.min(70, w.sp + 45 * dt); const m = w.sp * dt; if (d < m + 0.7) { gain(w.v); S.chain++; S.chainT = 0.6; SOUND.coin(S.chain); burst(S.x, 1.3, S.z, '#ffdc62', 1, 2.5, 0.1); return false; } w.x += dx / d * m; w.z += dz / d * m; w.y += (1.1 - w.y) * Math.min(1, dt * 8); }
    else { const g = Math.max(groundY(w.x, w.z), -0.5) + 0.5; w.vy -= 18 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.z += w.vz * dt; if (w.y < g) { w.y = g; w.vy = 0; const q = Math.exp(-dt * 7); w.vx *= q; w.vz *= q; }
      const lim = shore(Math.atan2(w.z, w.x)) * 0.92, l = Math.hypot(w.x, w.z); if (l > lim) { const q = 1 - (1 - lim / l) * Math.min(1, dt * 6); w.x *= q; w.z *= q; } solid(w, 0.35); if (!w.lies && w.t > 1.5 && Math.abs(w.vx) + Math.abs(w.vz) < 0.4 && l <= lim * 1.02) { w.lies = true; reachable(w); } } // монета не остаётся в воде и под камнем
    return true;
  });
}
const cure = v => Math.round(v * H.cure); // кого-то лечит лучше, кого-то хуже
function heal(v) { S.hp = Math.min(S.max, S.hp + cure(v)); SOUND.play('heart'); }
// ---------- боссы ----------
// боссов держат только большие преграды (walls): деревья и камни им не помеха
const bossNow = n => { if (!trial) return C.bossOf(n, MAP.bosses); const k = trial.waves[n - 1]?.boss; return k === undefined ? null : { id: MAP.bosses[k], lap: 0 }; }; // кто приходит в волну n
function callBoss() {
  const { id, lap } = bossNow(S.wave), c = C.bosses[id], p = C.bossPlan; let x, z, i = 0;
  do { const a = Math.hypot(S.x, S.z) > 12 ? Math.atan2(-S.z, -S.x) + rnd(-0.7, 0.7) : rnd(6.283); x = S.x + Math.cos(a) * 14; z = S.z + Math.sin(a) * 14; } while (++i < 30 && (Math.hypot(x, z) > R * 0.85 || walls.some(o => Math.hypot(x - o.x, z - o.z) < o.r + (o.flat || barrels.length ? 2.5 : 4.5))));
  const f = S.boss = spawn(id, x, z); f.hp = f.max = Math.round(c.hp * (MAP.bossHp?.[id] || 1) * (1 + p.lapHp * lap) * Math.max(1, C.weapons[S.own].power / c.ref) ** p.gunHp * rise('hp') * late()); f.t = 0.4; f.last = '';
  banner(c.name, c.hint); SOUND.roar(f); shake = 0.9; buzz(120); burst(x, 0.3, z, MAP.dirt, 34, 8, 0.4);
}
function bossDown(f) {
  const c = f.c; S.boss = null; S.bosses++; S.marks = []; S.lanes = []; S.orbs = []; S.todo = []; S.queue = []; S.rout = true; BRAWL.clean(); // остальные зомби гибнут вместе с боссом
  for (let i = 0; i < 4; i++) S.blasts.push({ x: f.x + rnd(-1.5, 1.5), z: f.z + rnd(-1.5, 1.5), r: rnd(2.5, 4.5), t: -i * 0.08 });
  const n = trial ? 0 : 26, pay = Math.round(c.coins * rise('coins')); for (let i = 0; i < n; i++) { const a = rnd(6.283), p = rnd(3, 11); S.money.push({ x: f.x, y: 2, z: f.z, vx: Math.cos(a) * p, vy: rnd(6, 11), vz: Math.sin(a) * p, v: Math.floor(pay / n) + (i < pay % n ? 1 : 0), t: 0, sp: 0, pull: false, w: rnd(6) }); }
  for (const s of [-1, 1]) dropHeart(f.x + s * 1.6, f.z, 20);
  shake = 1.1; stop = 0.3; SOUND.play('boom'); SOUND.play('win'); buzz(200); banner(tr('Победа!'), tr(c.she ? '{0} повержена' : '{0} повержен', c.name));
  if (!trial && f.type === 'captain' && MAP.id === MAP_IDS.at(-1)) S.final = INTRO.win(); // Спрут побеждён у Чёрного маяка: когда монеты собраны, идёт финал
  if (!beaten.has(f.type)) { beaten.add(f.type); store.set('mayak-bosses', [...beaten].join(',')); QUESTS.best('kinds', beaten.size); }
}
const later = (t, fn) => S.todo.push({ t, fn });
const strike = (x, z, r, time, dmg, kind, from) => { const l = Math.hypot(x, z), k = Math.min(1, shore(Math.atan2(z, x)) * 0.95 / (l || 1)); const m = { x: x * k, z: z * k, r, time, dmg, kind, t: 0, x0: from?.x, z0: from?.z, y0: from?.lamp || 2.4 }; S.marks.push(m); return m; };
const orb = (f, a, sp) => S.orbs.push({ x: f.x + Math.sin(a) * f.c.radius, z: f.z + Math.cos(a) * f.c.radius, dx: Math.sin(a), dz: Math.cos(a), sp, t: 0, c: f.c.orb });
function minions(f, type, n) { // помощники босса: монет с них нет
  for (let i = 0; i < n && S.foes.length < C.maxAlive; i++) { const a = f.yaw + (i / n - 0.5) * 3.4 + 0.3; spawn(type, f.x + Math.sin(a) * 4, f.z + Math.cos(a) * 4).free = true; }
}
// Приёмы боссов. wind: замах в секундах, act: сколько длится сам приём, max: с какого расстояния не начинает, open: после приёма босс ненадолго открыт
// begin: начало замаха, go: удар, run: каждый кадр приёма (возвращает скорость босса)
const MOVES = {
  dash: { wind: 0.85, act: 0.72, open: 1.1, lock: true, begin(f) { S.lanes.push({ x: f.x, z: f.z, a: f.a, len: 15, w: f.c.radius * 2, time: 0.85, t: 0 }); }, go(f) { f.state = 'charge'; SOUND.play('bellow'); }, run(f) { shake = Math.max(shake, 0.2); burst(f.x, 0.1, f.z, '#d9c48c', 1, 4, 0.3); return 18; } }, // рывок по прямой
  clap: { wind: 0.75, act: 0.25, open: 0.6, max: 6.5, lock: true, begin(f) { strike(f.x + Math.sin(f.a) * 3.4, f.z + Math.cos(f.a) * 3.4, 3, 0.75, 30, 'slam'); SOUND.play('whoosh'); } }, // удар клешнями перед собой
  fan: { wind: 0.55, act: 0.3, go(f) { const n = f.rage ? 9 : 6; for (let i = 0; i < n; i++) orb(f, f.yaw + (i / (n - 1) - 0.5) * 1.7, 8); SOUND.play('spit'); } }, // веер шаров
  anchor: { wind: 0.9, act: 0.35, open: 1, max: 10, lock: true, begin(f) { S.lanes.push({ x: f.x, z: f.z, a: f.a, len: 10, w: 2.8, time: 0.9, t: 0, dmg: 40 }); }, go(f) { for (let i = 2; i < 10; i += 1.3) burst(f.x + Math.sin(f.a) * i, 0.2, f.z + Math.cos(f.a) * i, '#7a5a38', 4, 6, 0.3); shake = 0.8; SOUND.play('boom'); if (f.rage) for (const s of [-1, 0, 1]) orb({ ...f, c: { ...f.c, orb: '#dfe6ee' } }, f.a + s * 0.5, 9); } }, // якорь сверху вниз
  spin: { wind: 0.8, act: 1.8, open: 0.9, max: 9, run(f, d) { if (d < 4.4) hurt(f.x, f.z, 30); if (rnd() < 0.5) burst(f.x, 0.2, f.z, '#d9c48c', 1, 6, 0.2); SOUND.play('whoosh'); return f.rage ? 5.2 : 4.3; } }, // вертится с якорем и идёт на героя
  crew: { wind: 0.7, act: 0.3, go(f) { minions(f, 'walker', f.rage ? 7 : 5); if (f.type === 'captain') minions(f, 'runner', 3); SOUND.roar(f); } },
  brood: { wind: 0.7, act: 0.3, go(f) { minions(f, 'runner', f.rage ? 6 : 4); SOUND.roar(f); } },
  bolts: { wind: 0.5, act: 1.4, begin(f) { const n = f.rage ? 9 : 6; for (let i = 0; i < n; i++) later(i * 0.24, () => { const q = i % 2 ? 0.5 : 0, j = i % 3 ? 2.2 : 0; strike(S.x + S.vx * q + rnd(-j, j), S.z + S.vz * q + rnd(-j, j), 1.8, 0.85, 30, 'bolt'); }); } }, // молнии по следам героя
  ring: { wind: 0.7, act: 0.9, go(f) { const n = 13; for (let k = 0; k < (f.rage ? 3 : 2); k++) later(k * 0.45, () => { for (let i = 0; i < n; i++) orb(f, (i + k * 0.5) / n * 6.2832, 6.5); SOUND.play('spit'); }); } }, // кольца шаров
  tents: { wind: 0.6, act: 1.5, begin(f) { const n = f.rage ? 8 : 5; for (let i = 0; i < n; i++) later(i * 0.3, () => strike(S.x + S.vx * (i % 2 ? 0.45 : 0), S.z + S.vz * (i % 2 ? 0.45 : 0), 1.7, 0.95, 30, 'tent')); } }, // щупальца из-под земли
  volley: { wind: 0.6, act: 0.6, go(f) { const n = f.rage ? 9 : 6; for (let i = 0; i < n; i++) later(i * 0.09, () => { const a = i * 2.4, r = i ? rnd(2.5, 6) : 0; strike(S.x + Math.cos(a) * r, S.z + Math.sin(a) * r, 2.2, 1.25, 35, 'ball', f); if (!(i % 2)) SOUND.shot('cannon'); }); } }, // залп из пушки навесом
};
function bossMind(f, dt, d, toHero) { // возвращает [скорость, куда идти]
  const c = f.c; if (!f.fake && !f.rage && f.hp < f.max * C.bossPlan.rage) { f.rage = true; SOUND.roar(f); shake = 0.6; burst(f.x, 3, f.z, '#ff3b2a', 24, 7, 0.25);
    for (let i = 0; i < C.bossPlan.rageHearts; i++) { const a = toHero + 3.14 + rnd(-0.8, 0.8); dropHeart(f.x + Math.sin(a) * 3, f.z + Math.cos(a) * 3, 14); } }
  const quick = f.rage ? 1.25 : 1, m = f.move && MOVES[f.move];
  if (f.state === 'go') {
    if (f.t < 0 && f.born > 1.8 && d < 20) { const can = (f.moves || c.moves).filter((k, i, all) => (k !== f.last || all.length < 2) && d < (MOVES[k].max || 99)), k = can[Math.floor(rnd(can.length))];
      if (k) { f.move = f.last = k; f.state = 'wind'; f.windT = f.t = MOVES[k].wind; f.a = toHero; f.again = (f.rage ? MOVES[k].rage : MOVES[k].again) || 0; MOVES[k].begin?.(f, f.t); return [0, toHero]; } }
    let want = toHero; if (d < c.near) want += Math.PI; else if (d < c.far) want += f.side * 1.4; if (Math.hypot(f.x, f.z) > shore(Math.atan2(f.z, f.x)) * 0.85 && d < c.far) want = Math.atan2(-f.x, -f.z) + f.side * 0.6;
    return [c.speed * quick * (f.born < 1.6 ? 0 : 1), want]; }
  if (f.state === 'wind') { if (f.t < 0) { f.state = 'act'; f.t = m.act; m.go?.(f); } return [0, m.lock ? f.a : toHero]; }
  if (f.state === 'act' || f.state === 'charge') { const sp = m.run?.(f, d, dt) || 0; if (f.t < 0) { m.end?.(f); if (f.again-- > 0) { f.state = 'wind'; f.windT = f.t = m.wind * 0.65; f.a = toHero; m.begin?.(f, f.t); return [0, toHero]; } /* приём повторяется сразу */ f.state = m.open ? 'stun' : 'go'; f.t = m.open || c.pause / quick; f.move = ''; if (rnd() < 0.5) f.side *= -1; } return [sp, m.lock || m.free ? f.a : toHero]; }
  if (f.t < 0) { f.state = 'go'; f.t = c.pause / quick * 0.5; } return [0, f.yaw]; // открыт после приёма
}
function bossStep(dt) {
  if (S.bossT > 0 && (S.bossT -= dt) <= 0) callBoss();
  for (const q of S.todo.splice(0)) if ((q.t -= dt) > 0) S.todo.push(q); else q.fn();
  if (S.rout) { for (const f of S.foes.slice(0, 2)) { f.hp = 0; kill(f, 0, 0, 6); } S.foes = S.foes.filter(f => f.hp > 0); if (!S.foes.length) S.rout = false; }
  BRAWL.step(dt);
  S.marks = S.marks.filter(p => { if ((p.t += dt) < p.time) return true;
    if (BRAWL.land(p)) {} else if (p.kind === 'pop') explode(p.x, p.z, p.r, trial?.pop?.foeDamage || 0, 6); else if (p.kind === 'bolt') { S.rays.push({ x: p.x, z: p.z, t: 0, zap: true, sky: true }); burst(p.x, 0.3, p.z, '#8fe6ff', 8, 5, 0.18); SOUND.play('zap', { at: p }); } else if (p.kind === 'tent') { S.tents.push({ x: p.x, z: p.z, t: 0, r: rnd(6.283) }); burst(p.x, 0.2, p.z, '#7a5a38', 9, 6, 0.25); SOUND.play('splat', { at: p }); }
    else if (/^(rock|sky|geyser)$/.test(p.kind)) rockHit(p);
    else if (p.kind === 'ball') { S.blasts.push({ x: p.x, z: p.z, r: p.r, t: 0 }); burst(p.x, 0.4, p.z, '#4a4650', 8, 6, 0.26); SOUND.play('boom', { at: p }); } else { burst(p.x, 0.2, p.z, '#7a5a38', 18, 7, 0.3); SOUND.play('boom', { at: p }); }
    shake = Math.max(shake, 0.35); if (Math.hypot(S.x - p.x, S.z - p.z) < p.r + 0.2) hurt(p.x, p.z, p.dmg, /^(rock|sky|geyser)$/.test(p.kind) ? 'rock' : ''); return false; });
  S.lanes = S.lanes.filter(l => { if ((l.t += dt) < l.time) return true; if (l.dmg) { const dx = S.x - l.x, dz = S.z - l.z, q = dx * Math.sin(l.a) + dz * Math.cos(l.a), w = dx * Math.cos(l.a) - dz * Math.sin(l.a); if (q > -0.5 && q < l.len && Math.abs(w) < l.w / 2 + 0.2) { hurt(l.x, l.z, l.dmg); BRAWL.caught(l); } } return false; });
  S.orbs = S.orbs.filter(o => { o.t += dt; if (o.by) BRAWL.fly(o, dt); o.x += o.dx * o.sp * dt; o.z += o.dz * o.sp * dt; if (Math.hypot(o.x - S.x, o.z - S.z) < (o.r || 0.65) + 0.2 && !S.dead) { burst(o.x, 1, o.z, o.c, 8, 5); hurt(o.x - o.dx, o.z - o.dz, 20); if (o.pool) BRAWL.spill(o); return false; }
    if (obstacles.some(b => b.block && Math.hypot(b.x - o.x, b.z - o.z) < b.r + 0.2)) { burst(o.x, 1, o.z, o.c, 5, 4); return false; } return o.t < (o.life || 4); }); // за камнем от шаров можно спрятаться
  S.tents = S.tents.filter(q => (q.t += dt) < 0.7);
}
function blow(x, z, c) { // взрыв взрывуна: ранит и героя, и зомби вокруг
  explode(x, z, c.blast, c.blastDamage, 10); if (Math.hypot(S.x - x, S.z - z) < c.blast) hurt(x, z, c.damage, 'bomber');
}
function hazards(dt) { // плевки в полёте и мины, которые вот-вот рванут
  S.fuses = S.fuses.filter(f => (f.t -= dt) > 0 || void S.boom.push(f)); for (const f of S.boom.splice(0)) { cause = f.cause || ''; blow(f.x, f.z, f.c); cause = ''; }
  S.spits = S.spits.filter(p => { if ((p.t += dt) < p.c.flight) return true; burst(p.x, 0.2, p.z, '#b6f03c', 12, 5, 0.2); SOUND.play('splat', { at: p }); if (Math.hypot(S.x - p.x, S.z - p.z) < p.c.splash + 0.2) hurt(p.x, p.z, p.c.spitDamage, 'spitter'); return false; });
}
function explode(x, z, r, dmg, power = S.gun.push, cold = false, boss = 1) { // boss: во сколько раз больше урон по боссу
  S.blasts.push({ x, z, r, t: 0, cold }); burst(x, 0.8, z, cold ? '#6ff5e4' : '#ffb52e', 14, 8, 0.24); burst(x, 0.6, z, '#4a4650', 10, 5, 0.3); shake = Math.max(shake, Math.min(0.6, 0.13 * r)); SOUND.play('boom', { at: { x, z }, v: Math.min(1, 0.45 + r * 0.1), rate: r < 2 ? 1.5 : 1.15 - r * 0.03 });
  for (const b of barrels) if (Math.hypot(b.x - x, b.z - z) < r + 0.5) pop(b, 0.12);
  for (const f of [...S.foes]) { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 1; if (d < r + f.c.radius) hit(f, dmg * (d < r * 0.6 ? 1 : 0.6) * (f.c.boss ? boss : 1), dx / d, dz / d, power); }
}
// холод: накопится до 1, и зомби замерзает; крупные мёрзнут медленнее, боссы только замедляются
function chill(f, k) { if (f.c.boss) { f.chill = Math.min(0.35, (f.chill || 0) + k * 0.2); return; } if (f.ice > 0) return; f.chill = (f.chill || 0) + k / (f.c.big ? 4 : f.c.mass > 2 ? 2 : 1); if (f.chill >= 1) { f.chill = 0; f.ice = C.frozen; burst(f.x, 0.9, f.z, '#d8f6ff', 5, 4, 0.16); } }
// воронка: стягивает зомби к центру, потом взрывается
function wellStep(dt) {
  S.wells = S.wells.filter(w => { const G = w.gun; cause = G.lent ? 'lent' : ''; w.t += dt; w.tick -= dt; const bite = w.tick <= 0; if (bite) w.tick = 0.25;
    for (const f of [...S.foes]) { if (f.c.boss) continue; const dx = w.x - f.x, dz = w.z - f.z, d = Math.hypot(dx, dz); if (d > G.pull) continue; const m = Math.min(Math.max(0, d - 0.3), (f.c.big ? 2.5 : 11) * dt); if (d > 0.01) { f.x += dx / d * m; f.z += dz / d * m; } if (bite) hit(f, G.damage * 0.06, 0, 0, 0); }
    if (w.t < C.vortexTime) return true; explode(w.x, w.z, G.pull * 0.5, G.damage, G.push, true); for (const f of [...S.foes]) if (f.c.boss && Math.hypot(f.x - w.x, f.z - w.z) < G.pull * 0.5 + f.c.radius) hit(f, G.damage * (G.boss - 1), 0, 0, 0); return false; });
  cause = ''; S.waves = S.waves.filter(w => (w.t += dt) < 0.45);
}
// ревун: волна звука от героя во все стороны
function hornWave(G) {
  S.waves.push({ x: S.x, z: S.z, t: 0, r: G.wave }); shake = Math.max(shake, 0.35); buzz(25); S.spits = S.spits.filter(q => { const [x, z] = [q.x0 + (q.x - q.x0) * q.t / q.c.flight, q.z0 + (q.z - q.z0) * q.t / q.c.flight]; if (Math.hypot(x - S.x, z - S.z) > G.wave) return true; burst(x, 1.5, z, '#fff6dc', 4, 4, 0.14); return false; });
  for (const b of barrels) if (Math.hypot(b.x - S.x, b.z - S.z) < G.wave) pop(b, 0.12);
  for (const f of [...S.foes]) { const dx = f.x - S.x, dz = f.z - S.z, d = Math.hypot(dx, dz) || 1; if (d < G.wave + f.c.radius) hit(f, G.damage * (d < G.wave * 0.6 ? 1 : 0.6) * (f.c.boss ? G.boss : 1), dx / d, dz / d, G.push); }
}
// ящик с оружием: раз в несколько волн, спускается на парашюте недалеко от героя
function callBox(id) {
  const A = C.airdrop, me = IDS.indexOf(S.own), up = IDS.slice(me + A.stepMin, me + A.stepMax + 1), better = (up.length > 1 ? up : IDS.slice(me + 1)).filter(k => k !== S.gun.id), pool = better.length ? better : [S.own]; // сильнее ничего нет: в ящике своё оружие с двойным уроном
  let x = S.x, z = S.z;
  for (let i = 0; i < 40; i++) { const a = rnd(6.283), d = rnd(A.distMin, A.distMax); x = S.x + Math.sin(a) * d; z = S.z + Math.cos(a) * d * 0.75; if (Math.hypot(x, z) < shore(Math.atan2(z, x)) * 0.86 && obstacles.every(o => Math.hypot(o.x - x, o.z - z) > o.r + 1.4)) break; x = S.x; z = S.z; }
  S.box = { x, z, id: id || pool[Math.floor(rnd(pool.length))], t: 0, land: false }; banner(tr('Летит ящик с оружием'), tr('Подбегите к жёлтому кругу')); SOUND.play('crate');
}
function boxStep(dt) {
  if (S.left < Infinity && !S.rest && !S.dead) { S.left -= dt; if (S.left <= 0) { equip(S.own); SOUND.play('timeout'); banner(tr('Время вышло'), tr('Снова ваше оружие: {0}', S.gun.name)); } }
  if (S.boxT > 0 && !S.rest) { S.boxT -= dt; if (S.boxT <= 0 && !S.box) callBox(); }
  const b = S.box, A = C.airdrop; if (!b) return; b.t += dt;
  if (!b.land && b.t >= A.fall) { b.land = true; shake = Math.max(shake, 0.4); SOUND.play('land', { at: b }); burst(b.x, 0.2, b.z, '#d9c48c', 16, 5, 0.25); for (const f of [...S.foes]) { const dx = f.x - b.x, dz = f.z - b.z, d = Math.hypot(dx, dz) || 1; if (d < A.crush) hit(f, 6, dx / d, dz / d, 12); } }
  if (b.land && !S.dead && Math.hypot(b.x - S.x, b.z - S.z) < 1.7) { const w = C.weapons[b.id], same = b.id === S.own; equip(b.id, A.time); if (same) S.gun.damage *= A.boost; S.box = null; QUESTS.add('box'); SOUND.play('gift'); burst(b.x, 0.7, b.z, '#5b7a4a', 14, 6, 0.28); burst(b.x, 0.9, b.z, '#f6b81c', 10, 5, 0.2); banner(same ? tr('Двойной урон') : w.name, tr('У вас {0} секунд', A.time)); }
}
function chain(x, z, G, from) { // молния перескакивает на ближайших соседей, каждый следующий получает чуть меньше
  const seen = new Set([from]); let dmg = G.damage * 0.5;
  for (let i = 0; i < G.chain; i++) { let n = null, bd = 4.6 ** 2; for (const f of S.foes) { if (f.hp <= 0 || seen.has(f)) continue; const d = (f.x - x) ** 2 + (f.z - z) ** 2; if (d < bd) { bd = d; n = f; } } if (!n) return;
    const d = Math.sqrt(bd) || 1; S.rays.push({ x0: x, z0: z, x: n.x, z: n.z, t: 0, zap: true }); seen.add(n); const nx = n.x, nz = n.z; hit(n, dmg, (nx - x) / d, (nz - z) / d, G.push * 0.4); x = nx; z = nz; dmg *= 0.85; }
}
function hurt(x, z, dmg, by) { // by: кто ударил, для совета в итогах боя
  if (S.safe > 0 || S.dead || mode !== 'play') return; const saved = BONUS.block();
  if (by !== 'rock') dmg = Math.round(dmg * rise('damage')); // камни, гейзеры и молнии настроены у каждой карты отдельно
  if (saved) { S.safe = C.hero.safeTime; shake = Math.max(shake, 0.4); buzz(30); }
  else { S.by = by || S.boss?.type || ''; S.hp = Math.max(S.teach ? C.enemies.walker.damage : 0, S.hp - dmg); S.safe = C.hero.safeTime; S.combo = 0; S.clean = 0; S.bled = true; shake = 0.8; stop = 0.08; if (S.hp > 0) SOUND.play('hurt'); buzz(70); $('hurt').style.opacity = 0.9; burst(S.x, 1.2, S.z, '#ff4b5c', 14, 5); }
  const d = Math.hypot(S.x - x, S.z - z) || 1; S.vx += (S.x - x) / d * 14; S.vz += (S.z - z) / d * 14;
  for (const f of S.foes) { const q = Math.hypot(f.x - S.x, f.z - S.z); if (q < 3.5) { f.kx += (f.x - S.x) / (q || 1) * 9 * f.c.push; f.kz += (f.z - S.z) / (q || 1) * 9 * f.c.push; } }
  if (S.hp <= 0) { S.dead = 0.001; SOUND.play('fallen'); hero.g.visible = false; for (const k of JOINTS) burst(S.x, 1.2, S.z, H.color, 5, 6, 0.25); }
}
// ближайшее к p место, куда герой точно может подойти: не за берегом и не внутри препятствия. Для всего, что надо подобрать
function reachable(p) {
  const r = C.hero.radius + 0.05, free = (x, z) => Math.hypot(x, z) < shore(Math.atan2(z, x)) * 0.93 && !obstacles.some(b => Math.hypot(b.x - x, b.z - z) < b.r + r);
  if (free(p.x, p.z)) return p;
  for (let d = 0.4; d < 12; d += 0.4) for (let i = 0, a = Math.atan2(-p.x, -p.z); i < 16; i++) { const q = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.3927, x = p.x + Math.sin(q) * d, z = p.z + Math.cos(q) * d; if (free(x, z)) { p.x = x; p.z = z; return p; } }
  return p;
}
const dropHeart = (x, z, t) => trial?.hearts !== false && S.hearts.push(reachable({ x, z, t }));
function solid(o, r, list = obstacles) { // выталкивание из препятствий
  for (const b of list) { const dx = o.x - b.x, dz = o.z - b.z, m = b.r + r, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2); o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; if (o.side) { o.x += -dz / d * o.side * 0.045; o.z += dx / d * o.side * 0.045; } } }
}

// ================= ввод =================
const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), -1.1), hitP = new T.Vector3(), v2 = new T.Vector2();
function input() {
  let mx = 0, mz = 0, aim = null, fire = false, auto = false;
  if (keys.KeyW || keys.ArrowUp) mz--; if (keys.KeyS || keys.ArrowDown) mz++; if (keys.KeyA || keys.ArrowLeft) mx--; if (keys.KeyD || keys.ArrowRight) mx++;
  if (!touchMode) { v2.set(pointer.x / innerWidth * 2 - 1, 1 - pointer.y / innerHeight * 2); ray.setFromCamera(v2, camera); if (ray.ray.intersectPlane(plane, hitP)) aim = Math.atan2(hitP.x - S.x, hitP.z - S.z); fire = pointer.down; }
  const st = i => { const s = sticks[i]; if (!s) return [0, 0]; const x = s.x - s.ox, y = s.y - s.oy, d = Math.hypot(x, y), k = clamp((d / s.r - 0.12) / 0.7, 0, 1) / (d || 1); return [x * k, y * k]; }; // мёртвая зона 12%, полный ход с 82%
  const a = st(0), b = st(1); mx += a[0]; mz += a[1]; if (Math.hypot(...b) > 0.2) { aim = Math.atan2(b[0], b[1]); fire = true; }
  for (const p of navigator.getGamepads ? navigator.getGamepads() : []) { if (!p || p.axes.length < 4) continue;
    if (Math.hypot(p.axes[0], p.axes[1]) > 0.2) { mx += p.axes[0]; mz += p.axes[1]; }
    if (Math.hypot(p.axes[2], p.axes[3]) > 0.3) { aim = Math.atan2(p.axes[2], p.axes[3]); fire = true; }
    const ax = [0, 5, 7].some(i => p.buttons[i]?.pressed), re = p.buttons[2]?.pressed; if (ax && !padWas.ax) axeAsk = true; if (re && !padWas.re) reload(); padWas = { ax, re }; break; }
  const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  const assisted = target(aim); if (OPT().auto && !fire && !(S.teach && LESSONS.gun !== 'any')) { const a = pickShot(S.gun.autoRange, () => true); if (a !== null) { aim = a; fire = auto = true; } else if (touchMode && l > 0.1) aim = Math.atan2(mx, mz); } else if (assisted !== null && fire) aim = assisted; else if (aim === null && l > 0.1) aim = Math.atan2(mx, mz);
  return { mx, mz, aim: aim ?? S.yaw, fire, auto };
}
function nearest() { let b = null, bd = S.gun.autoRange ** 2; for (const f of S.foes) { if (f.born < 0.6 || f.gone) continue; const d = gapTo(f) ** 2; if (d < bd) { bd = d; b = f; } } return b; }
const gapTo = f => Math.max(0, Math.hypot(f.x - S.x, f.z - S.z) - (f.c.boss ? f.c.radius : 0));
// Прицел стреляет только в тех, до кого пуля долетит. Круги те же, что у полёта пули (flyOn).
const enter = (x, z, dx, dz, o, r) => { const ex = o.x - x, ez = o.z - z, t = ex * dx + ez * dz, q = r * r - (ex - dx * t) ** 2 - (ez - dz * t) ** 2; return q > 0 && t + Math.sqrt(q) > 0 ? Math.max(0, t - Math.sqrt(q)) : Infinity; }; // через сколько метров луч войдёт в круг
function firstWall(x, z, a, far, gap = 0) { const dx = Math.sin(a), dz = Math.cos(a); let t = far, wall = null; for (const o of obstacles) if (o.block) { const d = enter(x, z, dx, dz, o, o.r * 0.9 + gap); if (d < t) { t = d; wall = o; } } return { t, wall }; }
// Куда стрелять, чтобы попасть в f: { a: угол, open: путь свободен } или null, если его закрывает стена
function shotAt(f) {
  const G = S.gun, dx = f.x - S.x, dz = f.z - S.z, d = Math.hypot(dx, dz) || 1, mid = Math.atan2(dx, dz); if (G.wave) return { a: mid, open: true }; // ревуну стены не мешают
  const from = a => [S.x + Math.sin(a) * 0.5 - Math.cos(a) * 0.12, S.z + Math.cos(a) * 0.5 + Math.sin(a) * 0.12], side = Math.asin(Math.min(0.9, f.c.radius * 0.6 / d));
  for (const gap of [0.15, 0]) for (const a of [mid, mid + side, mid - side]) { const [x, z] = from(a), t = enter(x, z, Math.sin(a), Math.cos(a), f, f.c.radius + G.fat); if (t < Infinity && !firstWall(x, z, a, t, gap).wall) return { a, open: true }; } // сначала с запасом от края стены; если зомби виден наполовину, целимся в открытый край
  const [x, z] = from(mid), { t, wall } = firstWall(x, z, mid, d); if (!wall) return { a: mid, open: true };
  const boom = wall.barrel ? MAP.barrel.blast : G.blast || (G.pull && !f.c.boss ? G.pull : 0); // бочка или взрыв у стены достанут и того, кто за ней
  return boom && Math.hypot(x + Math.sin(mid) * t - f.x, z + Math.cos(mid) * t - f.z) < boom * 0.8 + f.c.radius ? { a: mid, open: false } : null;
}
function pickShot(far, fits) { // ближайший, в кого можно попасть прямо; если таких нет, ближайший, кого достанет взрыв
  let best = null, bd = far, spare = null, sd = far;
  for (const f of S.foes) { if (f.born < 0.6 || f.gone) continue; const d = gapTo(f); if (d >= bd || !fits(f)) continue; const s = shotAt(f); if (s?.open) { bd = d; best = s; } else if (s && d < sd) { sd = d; spare = s; } }
  return (best || spare)?.a ?? null;
}
function target(aim) { // лёгкая помощь в прицеливании
  if (aim === null) return null; const cone = S.gun.assistDeg * Math.PI / 180;
  return pickShot(S.gun.range, f => Math.abs(angDiff(Math.atan2(f.x - S.x, f.z - S.z), aim)) < cone);
}
function reload() { if (S.reload <= 0 && !(S.power.ammo > 0) && S.ammo < S.gun.magazine) { S.reload = S.gun.reload; SOUND.reload(S.gun.id); } }

// ================= шаг игры =================
function step(dt) {
  S.time += dt; const inp = S.dead ? { mx: 0, mz: 0, aim: S.yaw, fire: false } : input(); if (S.teach) { if (!LESSONS.gun) inp.fire = false; if (!LESSONS.hit) axeAsk = false; else if (!LESSONS.gun) { const n = nearest(); if (n) inp.aim = Math.atan2(n.x - S.x, n.z - S.z); } } // в уроке про ближний бой герой сам поворачивается к зомби
  if (trial && !trial.gun) { inp.fire = false; const n = nearest(); if (n) inp.aim = Math.atan2(n.x - S.x, n.z - S.z); } // стрелять нельзя: герой сам поворачивается к ближайшему зомби
  // герой
  const k = 1 - Math.exp(-dt * (slippery(S.x, S.z) ? MAP.grip || C.maps.ice.grip : 13)); S.boost -= dt; for (const p of pads) if (Math.hypot(p.x - S.x, p.z - S.z) < 1.7 && Math.hypot(S.vx, S.vz) > 2) { if (S.boost < MAP.boost.time - 0.4) SOUND.play('whoosh'); S.boost = MAP.boost.time; }
  if (S.boost > 0 && rnd() < dt * 40) burst(S.x, 0.2, S.z, '#8fe6ff', 1, 2, 0.14); const run = H.speed * S.gun.slow * S.mire * sticky(S.x, S.z) * Math.max(BONUS.fast(), S.boost > 0 ? MAP.boost.speed : 1); if (S.power.speed > 0 && Math.hypot(S.vx, S.vz) > 3 && rnd() < dt * 40) burst(S.x, 0.3, S.z, '#ffe84a', 1, 2, 0.13); S.vx += (inp.mx * run - S.vx) * k; S.vz += (inp.mz * run - S.vz) * k; S.x += S.vx * dt; S.z += S.vz * dt;
  solid(S, C.hero.radius); { const a = Math.atan2(S.z, S.x), lim = shore(a) * 0.95, d = Math.hypot(S.x, S.z); if (d > lim) { S.x *= lim / d; S.z *= lim / d; } }
  S.yaw += angDiff(inp.aim, S.yaw) * (1 - Math.exp(-dt * 30)); S.safe -= dt; S.cool -= dt; S.axe -= dt; S.kick = Math.max(0, S.kick - dt * 9);
  if (S.reload > 0) { S.reload -= dt; if (S.reload <= 0) { S.ammo = S.gun.magazine; SOUND.play('ready'); } }
  if ((S.step -= Math.hypot(S.vx, S.vz) * dt) < 0) { S.step = 1.25; if (Math.hypot(S.vx, S.vz) > 3) FX.dust(S.x, S.z, MAP.dirt, 1, 0.9); } // пыль из-под ног
  // холодное оружие
  if (axeAsk && S.axe <= 0 && !S.dead) { S.swing = 0; S.struck = false; S.axe = S.blade.cooldown; SOUND.play('swing'); } if (S.axe > 0.15) axeAsk = false; // чуть раннее нажатие запоминается
  if (S.swing >= 0) { S.swing += dt / 0.27; if (S.swing > 0.3 && !S.struck) { S.struck = true; let n = 0;
      for (const f of [...S.foes]) { const dx = f.x - S.x, dz = f.z - S.z, d = Math.hypot(dx, dz) || 1; if (d < S.blade.radius + f.c.radius * 0.6 && Math.abs(angDiff(Math.atan2(dx, dz), S.yaw)) <= S.blade.arcDeg * Math.PI / 360) { hit(f, S.blade.damage, dx / d, dz / d, S.blade.push, true); n++; } }
      for (const b of barrels) if (b.live && Math.hypot(b.x - S.x, b.z - S.z) < S.blade.radius && Math.abs(angDiff(Math.atan2(b.x - S.x, b.z - S.z), S.yaw)) <= S.blade.arcDeg * Math.PI / 360) { pop(b); n++; }
      if (n) { stop = Math.max(stop, 0.045); shake = Math.max(shake, 0.28 + Math.min(n, 8) * 0.03); SOUND.play('chop'); buzz(18); } } if (S.swing >= 1) S.swing = -1; }
  // автомат
  let turning = false; if (inp.auto && inp.fire && !S.gun.wave && Math.abs(angDiff(inp.aim, S.yaw)) > 0.05) { // автоприцел ещё поворачивается, а перед стволом стена и ни одного зомби: подождать долю секунды
    const q = firstWall(S.x, S.z, S.yaw, S.gun.range), sx = Math.sin(S.yaw), sz = Math.cos(S.yaw); turning = !!q.wall && !S.foes.some(f => enter(S.x, S.z, sx, sz, f, f.c.radius + S.gun.fat) < q.t); }
  if (inp.fire && !turning && S.swing < 0 && S.reload <= 0 && S.cool <= 0) {
    if (S.ammo <= 0) reload(); else { S.cool = Math.max(S.cool, -dt) + 1 / S.gun.rate; if (!(S.power.ammo > 0)) S.ammo--; S.shots++; S.kick = 1; const G = S.gun; shake = Math.max(shake, G.kick); SOUND.shot(G.id);
      const sx = Math.sin(S.yaw), sz = Math.cos(S.yaw), ox = S.x - Math.cos(S.yaw) * 0.12, oz = S.z + Math.sin(S.yaw) * 0.12;
      if (G.wave) { cause = G.lent ? 'lent' : ''; hornWave(G); cause = ''; } else for (let i = 0; i < G.pellets; i++) { const a = S.yaw + (G.pellets > 1 ? (i / (G.pellets - 1) * 2 - 1) * G.spread + rnd(-0.04, 0.04) : rnd(-1, 1) * G.spread);
        S.bullets.push({ x: ox + sx * 0.5, z: oz + sz * 0.5, dx: Math.sin(a), dz: Math.cos(a), a, left: G.range * (G.pellets > 1 ? rnd(0.85, 1) : 1), gun: G, pierce: G.pierce, seen: [], x0: ox + sx, z0: oz + sz }); }
      if (!G.shot && G.sound !== 'laser') S.bits.push({ x: S.x + sx * 0.6, y: 1.2, z: S.z + sz * 0.6, vx: -sz * 3 + rnd(-1, 1), vy: rnd(3, 5), vz: sx * 3 + rnd(-1, 1), s: 0.1, r: 0, life: 0.6, c: new T.Color('#f0b53a') });
      if (S.ammo === 0) reload(); } }
  // пули
  const flyOn = b => {
    const G = b.gun; let L = Math.min(G.speed * dt, b.left);
    if (G.seek) { if (!b.prey || b.prey.hp <= 0) { const near = S.foes.filter(f => f.hp > 0).map(f => [(f.x - b.x) ** 2 + (f.z - b.z) ** 2, f]).filter(q => q[0] < 144).sort((p, q) => p[0] - q[0]).filter(([, f]) => !firstWall(b.x, b.z, Math.atan2(f.x - b.x, f.z - b.z), Math.hypot(f.x - b.x, f.z - b.z)).wall).slice(0, 5); b.prey = near.length ? near[Math.floor(rnd(near.length))][1] : null; } // у каждой пчелы своя цель из ближайших, до кого можно долететь
      if (b.prey) b.a += clamp(angDiff(Math.atan2(b.prey.x - b.x, b.prey.z - b.z), b.a), -G.seek * dt, G.seek * dt); b.dx = Math.sin(b.a); b.dz = Math.cos(b.a); }
    if (b.home) { b.a = Math.atan2(S.x - b.x, S.z - b.z); b.dx = Math.sin(b.a); b.dz = Math.cos(b.a); if (Math.hypot(S.x - b.x, S.z - b.z) < 0.9) return false; } // бумеранг летит обратно
    if (G.blast && G.shot !== 'flare' && G.shot !== 'storm' && S.bits.length < 380) S.bits.push({ x: b.x, y: 1.1, z: b.z, vx: rnd(-1, 1), vy: rnd(1, 3), vz: rnd(-1, 1), s: 0.2, r: 0, life: 0.4, c: new T.Color(rnd() < 0.4 ? '#ffb52e' : '#d8d2cc') });
    while (true) { let bt = L, tgt = null, wall = null;
    const cast = (x, z, r) => { const ex = x - b.x, ez = z - b.z, t = clamp(ex * b.dx + ez * b.dz, 0, L); return (ex - b.dx * t) ** 2 + (ez - b.dz * t) ** 2 < r * r ? Math.max(0, t - r * 0.5) : -1; };
    for (const f of S.foes) { if (f.hp <= 0 || f.gone || b.seen.includes(f)) continue; const t = cast(f.x, f.z, f.c.radius + G.fat); if (t >= 0 && t <= bt) { bt = t; tgt = f; } }
    if (!b.home) { const e = tgt ? enter(b.x, b.z, b.dx, b.dz, tgt, tgt.c.radius + G.fat) : Infinity; // зомби перед самой стеной ловит пулю раньше стены
      for (const o of obstacles) if (o.block) { const t = cast(o.x, o.z, o.r * 0.9); if (t >= 0 && (wall || !tgt ? t < bt : enter(b.x, b.z, b.dx, b.dz, o, o.r * 0.9) < e)) { bt = t; tgt = null; wall = o; } } }
    b.x += b.dx * bt; b.z += b.dz * bt; b.left -= bt; L -= bt; if (wall?.barrel) pop(wall);
    if (G.blast && (tgt || wall || b.left <= 0.001)) { explode(b.x, b.z, G.blast, G.damage, G.push, G.shot === 'storm', G.boss); if (G.chain) chain(b.x, b.z, G, null); return false; }
    if (G.pull && (tgt || wall || b.left <= 0.001)) { S.wells.push({ x: b.x, z: b.z, t: 0, tick: 0, gun: G }); return false; }
    if (G.back && !b.home && (wall || b.left <= 0.001)) { b.home = true; b.left = 60; b.seen = []; return true; }
    if (tgt && G.cold) chill(tgt, G.cold);
    if (tgt) { hit(tgt, G.damage * (tgt.c.boss ? G.boss : 1), b.dx, b.dz, G.push); if (G.chain) { S.rays.push({ x0: b.x0, z0: b.z0, x: tgt.x, z: tgt.z, t: 0, zap: true }); chain(tgt.x, tgt.z, G, tgt); } if (b.pierce-- <= 0) return false; b.seen.push(tgt); continue; } if (wall) { burst(b.x, 1.1, b.z, '#cdd6d8', 3, 3, 0.1); return false; } return b.left > 0.001; }
  };
  S.bullets = S.bullets.filter(b => { cause = b.gun.lent ? 'lent' : ''; const on = flyOn(b); cause = ''; if (!on && b.gun.beam) S.rays.push({ x0: b.x0, z0: b.z0, x: b.x, z: b.z, t: 0, c: b.gun.beam, wide: b.gun.sound === 'laser' }); return on; });
  wellStep(dt); foes(dt); if (!S.dead) bossStep(dt); hazards(dt); barrelStep(dt); rockStep(dt); cannonStep(dt); if (S.news > 0 && (S.news -= dt) <= 0) { banner(tr('Открыта новая карта'), C.maps[S.opened].name); SOUND.play('unlock'); } money(dt); boxStep(dt); if (!trial && !S.teach) BONUS.step(dt);
  // сердечки
  S.toys = S.toys.filter(h => { h.t -= dt; if (!S.dead && Math.hypot(h.x - S.x, h.z - S.z) < 1.3) { QUESTS.add('nyToy'); SOUND.play('ready'); burst(h.x, 1, h.z, '#ffd24a', 10, 4); return false; } return h.t > 0; });
  S.hearts = S.hearts.filter(h => { h.t -= dt; if (!S.dead && Math.hypot(h.x - S.x, h.z - S.z) < 1.3 && S.hp < S.max) { heal(C.heal.heart); burst(h.x, 1, h.z, '#ff8a95', 10, 4); return false; } return h.t > 0; });
  S.comboT -= dt; if (S.comboT <= 0) S.combo = 0;
  // волны
  if (S.teach) LESSONS.step(dt); else if (!S.dead) { LESSONS.watch(dt); if (S.rest > 0) { S.rest -= dt; if ((S.warm = (S.warm || 0) - dt) < 0) { S.warm = 0.2; warmBoss(); } if (S.wave && !S.money.length) S.rest = Math.min(S.rest, C.rest); if (S.rest <= 0) { S.rest = 0; if (S.won) trialOver(true); else if (S.final) { S.final = false; S.rest = 1.2; curtain = true; } else nextWave(); } }
    else { S.spawnT -= dt; const w = S.plan; while (S.spawnT <= 0 && S.queue.length && S.foes.length < w.alive) { S.spawnT += w.every; spawn(S.queue.pop()); } S.spawnT = Math.max(S.spawnT, 0);
      if (!S.queue.length && !S.foes.length && S.bossT <= 0) if (trial && S.wave >= trial.waves.length) trialWon(); else { const won = !!bossNow(S.wave); if (!trial) QUESTS.add('waves'); if (trial) {} else if (MAP.id !== MAP_IDS[0]) QUESTS.add('on-' + MAP.id); else if (PARTY.on) QUESTS.add('nySnow'); if (!trial && !S.bled) QUESTS.best('clean', ++S.clean); S.rest = !S.money.length ? C.rest : won ? C.restBoss : C.restCoins; if (!won || !S.money.length) banner(tr('Волна отбита'), S.money.length ? tr('Соберите монеты') : S.hp < S.max ? tr('Здоровье +{0}', Math.min(cure(C.heal.wave), S.max - S.hp)) : ''); save(); if (!won) SOUND.play('cleared'); if (!trial) checkMap(); if (S.hp < S.max) S.hp = Math.min(S.max, S.hp + cure(C.heal.wave)); S.ammo = S.gun.magazine; S.reload = 0; } } }
  else { S.dead += dt; if (S.dead > 1.5 && mode === 'play') gameOver(); }
}
// Состав волны на этой карте
function planWave(n) { if (trial) return { ...Object.fromEntries(Object.keys(C.enemies).map(t => [t, 0])), ...trial.waves[n - 1], alive: trial.alive, every: trial.every }; const w = C.wave(n); for (const t in MAP.mix) if (w[t]) w[t] = Math.max(1, Math.round(w[t] * MAP.mix[t])); return w; }
function nextWave() {
  S.wave++; if (!trial && S.wave > (waves[MAP.id] || 0)) { waves[MAP.id] = S.wave; store.set('mayak-waves', JSON.stringify(waves)); }
  S.bled = false; if (!trial) { QUESTS.best('wave', S.wave); QUESTS.best('tens', tens()); }
  for (const b of barrels) if (!b.live && Math.hypot(b.x - S.x, b.z - S.z) > 2) setBarrel(b, true);
  if (!trial && S.wave >= C.airdrop.fromWave && (S.wave - C.airdrop.fromWave) % C.airdrop.every === 0) S.boxT = rnd(C.airdrop.delayMin, C.airdrop.delayMax); const w = S.plan = planWave(S.wave); S.queue = [];
  for (const t in C.enemies) for (let i = 0; i < w[t]; i++) S.queue.push(t);
  for (let i = S.queue.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [S.queue[i], S.queue[j]] = [S.queue[j], S.queue[i]]; }
  if (!trial) BONUS.wave(!!bossNow(S.wave));
  const was = C.wave(S.wave - 1), fresh = !trial && S.wave > 1 && Object.keys(C.enemies).find(t => w[t] && !was[t]);
  if (bossNow(S.wave)) { const talk = LESSONS.boss(); S.bossT = talk || C.bossPlan.delay; if (!talk) banner(tr('Волна {0}', S.wave), tr('Приближается босс')); SOUND.play('horn', { rate: 0.8 }); return; }
  banner(trial && S.wave === 1 ? trial.name : tr('Волна {0}', S.wave), trial ? S.wave === 1 ? trial.text : '' : S.wave === 1 ? MAP.hint : fresh ? C.enemies[fresh].hint : ''); SOUND.play('horn');
}
function foes(dt) {
  const F = S.foes, live = mode === 'play' && !S.dead;
  for (let i = 0; i < F.length; i++) { const f = F[i], c = f.c; if (f.hp <= 0) continue; f.born += dt; f.flash = Math.max(0, f.flash - dt * 8); f.hitT -= dt; f.t -= dt;
    if (f.ice > 0) { f.ice -= dt; f.hitT += dt; f.t += dt; const q = Math.exp(-dt * 8); f.x += f.kx * dt; f.z += f.kz * dt; f.kx *= q; f.kz *= q; if (f.ice <= 0) burst(f.x, 0.9, f.z, '#d8f6ff', 6, 5, 0.18); continue; } // во льду
    const dx = S.x - f.x, dz = S.z - f.z, d = Math.hypot(dx, dz) || 1; let sp = f.sp, want = Math.atan2(dx, dz);
    if (!live) { want = f.sway + Math.sin(clock * 0.3 + f.sway); sp *= 0.35; if (Math.hypot(f.x, f.z) > R * 0.8) want = Math.atan2(-f.x, -f.z); }
    else if (c.boss) { [sp, want] = bossMind(f, dt, d, want); if (f.hp <= 0) continue; }
    else if (f.type === 'walker') want += Math.sin(clock * 1.3 + f.sway) * 0.35;
    else if (f.type === 'runner') { if (f.t < 0) { f.state = f.state === 'go' ? 'dash' : 'go'; f.t = f.state === 'dash' ? 0.7 : rnd(0.8, 1.8); } sp *= f.state === 'dash' ? 1.45 : 0.8; if (d > 3) want += f.side * 0.6 * Math.sin(clock * 2.2 + f.sway); }
    else if (f.type === 'bomber') { // взрывун: несётся к герою, рядом с ним поджигает фитиль
      if (f.state === 'go') { want += Math.sin(clock * 5 + f.sway) * (d > 5 ? 0.45 : 0.1); if (d < c.fuseRange && f.born > 0.7) { f.state = 'fuse'; f.t = c.fuse; f.beep = 0; } }
      else { sp *= 0.45; if ((f.beep -= dt) < 0) { f.beep = 0.11; SOUND.play('fuse', { at: f, rate: 1.35 - f.t * 0.6 }); } if (f.t < 0) { f.hp = 0; gore(f, 0, 0, 6); S.kills++; QUESTS.add('kills'); QUESTS.add('bomber'); /* взорвался сам: в счёт идёт, монет не даёт */ S.fuses.push({ x: f.x, z: f.z, c, t: 0 }); continue; } } }
    else if (f.type === 'spitter') { // плевун: держит расстояние и плюётся туда, куда бежит герой
      if (f.state === 'aim') { sp = 0; if (f.t < 0) { f.state = 'go'; f.t = c.pause * rnd(0.8, 1.3); const lead = c.flight * 0.55; S.spits.push({ x0: f.x + Math.sin(f.yaw) * 0.7, z0: f.z + Math.cos(f.yaw) * 0.7, x: S.x + S.vx * lead, z: S.z + S.vz * lead, t: 0, c }); SOUND.play('spit', { at: f }); } }
      else if (f.t < 0 && d < c.far + 1.5 && f.born > 1.5) { f.state = 'aim'; f.t = c.windup; }
      else if (d < c.near) { want += Math.PI; if (Math.hypot(f.x, f.z) > R * 0.9) want = Math.atan2(-f.x, -f.z) + f.side * 0.9; } else if (d < c.far) { want += f.side * 1.5; sp *= 0.6; } }
    else if (c.chargeSpeed) { // боров и подсвинок: замах, рывок по прямой, оглушение
      if (f.state === 'go' && f.t < 0 && d < c.chargeRange && f.born > 1.5) { f.state = 'windup'; f.t = c.windup; SOUND.roar(f); }
      else if (f.state === 'windup') { sp = 0; if (f.t < 0) { f.state = 'charge'; f.t = c.chargeTime; f.dx = Math.sin(f.yaw); f.dz = Math.cos(f.yaw); } }
      else if (f.state === 'charge') { sp = c.chargeSpeed; want = Math.atan2(f.dx, f.dz); shake = Math.max(shake, 0.12); if (rnd() < dt * 30) FX.dust(f.x, f.z, MAP.dirt, 2, 2.2); if (f.t < 0) { f.state = 'stun'; f.t = c.stun; } }
      else if (f.state === 'stun') { sp = 0; want = f.yaw; if (f.t < 0) { f.state = 'go'; f.t = rnd(1.5, 3); } } }
    if (f.chill > 0) { f.chill -= dt * 0.25; sp *= 1 - Math.min(0.6, f.chill * 0.9); }
    if (MAP.mud && !c.boss) sp *= sticky(f.x, f.z);
    // застрял за препятствием: на секунду проходит сквозь него, иначе волна не закончится
    f.ghost -= dt; f.chk -= dt; if (f.chk < 0) { if (live && d > c.reach + 1 && Math.hypot(f.x - f.cx, f.z - f.cz) < 1) { f.ghost = 1.2; f.side *= -1; } f.chk = 2; f.cx = f.x; f.cz = f.z; }
    f.yaw += angDiff(want, f.yaw) * (1 - Math.exp(-dt * (f.armor > 0 ? 2.2 : c.big ? 5 : 9)));
    f.clang = Math.max(0, f.clang - dt * 9);
    if (live && d < c.reach * 0.75 && f.state !== 'charge' && f.state !== 'act') sp = 0;
    f.x += (Math.sin(f.yaw) * sp + f.kx) * dt; f.z += (Math.cos(f.yaw) * sp + f.kz) * dt; const q = Math.exp(-dt * ((MAP.ponds || trial?.ice) && (f.kx || f.kz) && slippery(f.x, f.z) ? 3 : 8)); f.kx *= q; f.kz *= q; f.phase += sp * dt * (c.big ? 1.7 : f.type === 'bomber' ? 2.2 : 3);
    if (live && d < c.reach && f.born > 0.7 && f.state !== 'stun' && !f.gone && !f.air) { if (f.hitT < -0.18) f.hitT = 0.3; else if (f.hitT < 0 || f.state === 'charge') hurt(f.x, f.z, c.damage, f.type); }
  }
  for (let i = 0; i < F.length; i++) { const a = F[i]; for (let j = i + 1; j < F.length; j++) { const b = F[j], dx = b.x - a.x; if (dx > 3.1 || dx < -3.1 || a.gone || b.gone) continue; const dz = b.z - a.z, m = a.c.radius + b.c.radius, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2), p = (m - d) * 0.5, wa = b.c.mass / (a.c.mass + b.c.mass); a.x -= dx / d * p * wa * 1.2; a.z -= dz / d * p * wa * 1.2; b.x += dx / d * p * (1 - wa) * 1.2; b.z += dz / d * p * (1 - wa) * 1.2; } } if (a.gone || a.air) {} else if (a.c.boss) solid(a, a.c.radius, walls); else if (a.ghost <= 0) solid(a, a.c.radius * 0.8);
    const edge = shore(Math.atan2(a.z, a.x)), lim = a.c.boss ? edge * 0.9 : edge + 1.2, r = Math.hypot(a.x, a.z); /* зомби выходят из воды, а босс с карты не выпрыгивает */ if (r > lim) { a.x *= lim / r; a.z *= lim / r; } }
  S.foes = F.filter(f => f.hp > 0);
}

// ================= анимация и отрисовка =================
const M = new T.Matrix4(), J = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), SC = new T.Vector3(), col = new T.Color(), one = new T.Vector3(1, 1, 1);
const place = (m, x, y, z, rx, ry, rz, s) => m.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), typeof s === 'number' ? SC.setScalar(s) : s);
// Походки: наклон, руки (плечо, локоть, размах), длина шага, сгиб колена, качание. Углы в радианах; elbowY и kneeY: где сустав
const GAIT = {
  walker:  { lean: 0.16, arm: -1.2, elbow: -0.35, swing: 0.16, step: 0.62, knee: 1.1, bob: 0.07, sway: 0.05, twist: 0.16, roll: 0.07, wide: 0.06, odd: 1, flop: 0.22, elbowY: -0.36, kneeY: -0.3 },
  runner:  { lean: 0.62, arm: 0.35, elbow: -1.1, swing: 1.0, step: 1.0, knee: 1.5, bob: 0.13, sway: 0.02, twist: 0.3, roll: 0.05, wide: 0.12, odd: 0, flop: 0.4, elbowY: -0.33, kneeY: -0.32 },
  bomber:  { lean: 0.2, arm: -2.6, elbow: -0.35, swing: 0.45, step: 0.95, knee: 1.4, bob: 0.12, sway: 0.03, twist: 0.12, roll: 0.12, wide: 0.22, odd: 0, flop: 0.7, elbowY: -0.32, kneeY: -0.3 },
  piglet:  { lean: 0.2, arm: -0.35, elbow: -0.55, swing: 0.6, step: 0.62, knee: 0.9, bob: 0.12, sway: 0.08, twist: 0.2, roll: 0.1, wide: 0.2, odd: 0, flop: 0.2, elbowY: -0.45, kneeY: -0.28 },
  brute:   { lean: 0.16, arm: -0.3, elbow: -0.5, swing: 0.5, step: 0.55, knee: 0.8, bob: 0.13, sway: 0.12, twist: 0.2, roll: 0.09, wide: 0.22, odd: 0, flop: 0.2, elbowY: -0.45, kneeY: -0.28 },
  spitter: { lean: 0.08, arm: -0.4, elbow: -0.4, swing: 0.5, step: 0.7, knee: 0.8, bob: 0.05, sway: 0.09, twist: 0.12, roll: 0.16, wide: 0.35, odd: 0, flop: 0.4, elbowY: -0.2, kneeY: -0.24, hop: 0.1 },
  diver:   { lean: 0.1, arm: -1.05, elbow: -0.4, swing: 0.06, step: 0.5, knee: 0.9, bob: 0.07, sway: 0.09, twist: 0.06, roll: 0.1, wide: 0, odd: 0, flop: 0.05, elbowY: -0.32, kneeY: -0.28 },
};
const U = new T.Matrix4(), DOWN = new T.Matrix4();
function draw(dt) {
  FX.begin(dt);
  // эффекты
  S.bits = S.bits.filter(b => { b.life -= dt; b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += dt * 9; const g = groundY(b.x, b.z); if (b.y < g + 0.05) { b.y = g + 0.05; b.vy *= -0.35; b.vx *= 0.6; b.vz *= 0.6; } return b.life > 0; });
  bits.count = 0; for (const b of S.bits) { place(M, b.x, b.y, b.z, b.r, b.r * 0.7, 0, b.s * Math.min(1, b.life * 4)); push(bits, M, b.c); } done(bits);
  shots.count = 0; for (const k in fly) fly[k].count = 0;
  for (const b of S.bullets) { if (b.gun.beam) continue; const k = b.gun.shot, own = fly[k];
    if (k === 'flame') { const q = 1 - b.left / b.gun.range; place(M, b.x, 1.2 + q * 1.1, b.z, q * 9 + b.a, b.a, q * 7, 0.45 + q * 1.9); col.setRGB(1, 1 - q * 0.75, 1 - q * 0.7); } // пламя растёт и темнеет
    else if (k === 'frost') { const q = 1 - b.left / b.gun.range; place(M, b.x, 1.15, b.z, q * 6 + b.a, b.a, q * 5, 0.5 + q * 1.5); col.setRGB(0.75 + q * 0.25, 0.95, 1); }
    else if (k === 'boomer') { place(M, b.x, 1.12, b.z, 0, clock * 22, 0, 1.5); col.setRGB(1.5, 1.5, 1.5); }
    else if (k === 'bee') { place(M, b.x, 1.3 + Math.sin(clock * 16 + b.x * 3) * 0.18, b.z, 0, b.a, Math.sin(clock * 40) * 0.25, 2); col.setRGB(1.5, 1.5, 1.5); }
    else { place(M, b.x, 1.12, b.z, 0, b.a, k === 'storm' || k === 'ball' ? clock * 9 : 0, own ? 1.15 : 1); if (own) { const g = MODELS.glowing.includes(k) ? 1 : 1.5; col.setRGB(g, g, g); } else col.setRGB(2.2, 1.6, 0.6); }
    push(own || shots, M, col); const t = TRAIL[k || '']; if (t && (k !== 'flame' && k !== 'frost' || (b.glow ??= rnd() < 0.3))) { const r = k === 'flame' ? 1.1 : k ? 0.8 : 0.55; FX.glow(b.x, 1.15, b.z, r, t[0], t[1]); FX.floor(b.x, b.z, r * 1.6, t[0], t[1] * 0.35); } } done(shots); for (const k in fly) done(fly[k]);
  drawRays(dt);
  S.blasts = S.blasts.filter(b => { if ((b.t += dt) < 0) return true; FX.boom(b.x, b.z, b.r, b.cold); boomLight = 1; flash.position.set(b.x, 2.4, b.z); flash.color.set(b.cold ? '#7fe8ff' : '#ffa040'); return false; }); blast3.count = 0;
  for (const w of S.wells) { const k = w.t / C.vortexTime; place(M, w.x, 0.9, w.z, clock * 5, clock * 7, 0, 0.5 + k * 0.5 + Math.sin(clock * 24) * 0.08); col.setRGB(0.3, 0.12, 0.62); push(blast3, M, col); FX.glow(w.x, 1, w.z, 2.6 + k, '#8a4cff', 0.7); } done(blast3);
  coins3.count = coinRims.count = 0; coinRims.material.color.set(DARK_MAPS.includes(MAP.id) ? '#fff6d8' : '#5a2c00'); col.setRGB(1.7, 1.7, 1.7); for (const w of S.money) { place(M, w.x, w.y + Math.sin(clock * 4 + w.w) * 0.08, w.z, -0.35, clock * 3.2 + w.w, 0, (w.v > 1 ? 1.4 : 1.15) * Math.min(1, w.t * 6)); push(coins3, M, col); push(coinRims, M, WHITE); } done(coins3); done(coinRims);
  drawBox(); BONUS.draw(clock);
  S.decals = S.decals.filter(d => (d.t += dt) < 14); decals.count = 0; for (const d of S.decals) { place(M, d.x, d.y, d.z, 0, d.r, 0, d.s * Math.min(1, 0.35 + d.t * 6) * Math.min(1, (14 - d.t) / 2)); push(decals, M, d.c); } done(decals);
  toys3.count = toyRims.count = 0; for (const h of S.toys) if (h.t > 3 || h.t * 6 % 1 > 0.4) { place(M, h.x, 0.85 + Math.sin(clock * 4 + h.x) * 0.12, h.z, -0.3, clock * 1.6 + h.x, 0, 1.25); push(toys3, M, WHITE); push(toyRims, M, RIM); FX.shade(h.x, h.z, 0.5, 0.5); } done(toys3); done(toyRims);
  // на снегу белая обводка сердечка не видна, там она тёмная
  { const c = MAP.snowy ? '#5a0a18' : '#ffffff'; heartRims.material.color.set(c); heartRings.material.color.set(MAP.snowy ? '#c81e34' : c); }
  hearts3.count = heartRims.count = heartSpots.count = heartRings.count = 0; col.setRGB(1, 1, 1);
  for (const h of S.hearts) if (h.t > 3 || h.t * 6 % 1 > 0.4) { // не крутится, а покачивается: ребром к игроку сердечко не узнать
    const y = groundY(h.x, h.z) + 0.06, beat = Math.pow(Math.abs(Math.sin(clock * 3)), 6);
    place(M, h.x, 0.95 + Math.sin(clock * 4) * 0.15, h.z, -0.35, Math.sin(clock * 2) * 0.6, 0, 1.3 + beat * 0.12); push(hearts3, M, col); push(heartRims, M, col);
    place(M, h.x, y, h.z, 0, 0, 0, 0.95); push(heartSpots, M, col); place(M, h.x, y + 0.01, h.z, 0, 0, 0, 0.95 + beat * 0.12); push(heartRings, M, col);
  } done(hearts3); done(heartRims); done(heartSpots); done(heartRings);
  // простые тени
if (OPT().shadows !== 'none' || lower > 2) { const k = blobs() ? 0.62 : 0.4, q = blobs() ? 1.75 : 1.5; // мягкая тень у ног: с простыми тенями она единственная, с настоящими ставит фигуру на землю
    for (const f of S.foes) FX.shade(f.x, f.z, f.c.radius * q * Math.min(1, f.born * 1.6), k); if (!S.dead) FX.shade(S.x, S.z, 0.62 * q, k); if (S.box) FX.shade(S.box.x, S.box.z, 1.3, k); for (const b of barrels) if (b.live) FX.shade(b.x, b.z, 0.95, k); if (blobs()) for (const w of S.money) FX.shade(w.x, w.z, 0.4, 0.4); }
  // плевки и красные круги
  globs.count = danger.count = dangerIn.count = 0; const warn = (x, z, r, k) => { const y = groundY(x, z) + 0.05; col.set('#e8301c'); place(M, x, y, z, 0, 0, 0, r); push(danger, M, col); place(M, x, y, z, 0, 0, 0, r * k); push(dangerIn, M, col); };
  for (const p of S.spits) { const k = p.t / p.c.flight; warn(p.x, p.z, p.c.splash, k); place(M, p.x0 + (p.x - p.x0) * k, 1.1 * (1 - k) + 14 * k * (1 - k), p.z0 + (p.z - p.z0) * k, clock * 7, clock * 5, 0, 1.25); col.setRGB(1.3, 1.3, 1.3); push(globs, M, col); }
  if (mode !== 'menu') for (const f of S.foes) if (f.state === 'fuse') warn(f.x, f.z, f.c.blast, 1 - Math.max(0, f.t) / f.c.fuse);
  for (const w of S.wells) for (let i = 0; i < 3; i++) { const q = 1 - (w.t * 1.6 + i / 3) % 1; place(M, w.x, groundY(w.x, w.z) + 0.08, w.z, 0, clock * 3, 0, Math.max(0.1, w.gun.pull * q)); col.set(i % 2 ? '#a98af0' : '#4fd0dc'); push(danger, M, col); }
  for (const w of S.waves) for (let i = 0; i < 3; i++) { const q = w.t / 0.45 - i * 0.16; if (q <= 0) continue; place(M, w.x, 0.5, w.z, 0, 0, 0, w.r * Math.sqrt(q)); col.set(i % 2 ? '#ffd75e' : '#fff6dc'); push(danger, M, col); }
  drawBossShots(warn); done(globs); done(danger); done(dangerIn);
  // враги
  hatches.count = ice3.count = 0; const calm = idle();
  col.setRGB(1, 1, 1); for (const f of S.foes) if (f.ice > 0) { place(M, f.x, groundY(f.x, f.z), f.z, 0, f.sway, 0, f.c.radius / 0.55 * Math.min(1, (C.frozen - f.ice) * 10 + 0.4)); push(ice3, M, col); } done(ice3);
  for (const t in rigs) for (const k of JOINTS) rigs[t][k].count = 0;
  for (const f of S.foes) { if (f.c.boss) { drawBoss(f, dt); continue; }
    const G = GAIT[f.type], big = !!f.c.chargeSpeed, bomb = f.type === 'bomber', spit = f.type === 'spitter', held = f.armor > 0, s = Math.sin(f.phase), k0 = Math.cos(f.phase), rise = Math.min(1, f.born * 1.6), odd = f.sway > 3 ? 1 : -1;
    // чего хочет поза: наклон, руки (плечо и локоть), размах; к новой позе тело переходит плавно
    let lean = G.lean, arm = G.arm, elbow = G.elbow, swing = G.swing, shiver = 0, puffed = 0, crouch = 0, quick = 14;
    if (big) { if (f.state === 'windup') { lean = -0.35; arm = -2.6; elbow = -0.7; crouch = 0.12; shiver = Math.sin(clock * 70) * 0.05; } else if (f.state === 'charge') { lean = 0.6; arm = -1.3; elbow = -0.9; swing = 0.25; } else if (f.state === 'stun') { lean = 0.4 + Math.sin(clock * 5) * 0.06; arm = 0.25; elbow = -0.2; crouch = 0.1; } }
    if (spit && f.state === 'aim') { const go = Math.max(0, 1 - f.t / 0.15); lean = -0.4 + 0.75 * go; arm = -1.9 + go * 0.8; puffed = 0.2 * (1 - go); shiver = Math.sin(clock * 60) * 0.03; quick = 22; }
    if (bomb && f.state === 'fuse') { shiver = Math.sin(clock * 80) * 0.05; puffed = 0.12; }
    if (f.hitT > 0 && !held) { const h = 1 - f.hitT / 0.3; arm = -2.7 + h * 2.1; elbow = -0.9 + h * 0.9; lean += h * 0.35; quick = 40; }
    if (f.born < 0.7 && !calm) { arm = -2.9; elbow = -0.2; quick = 60; } // вылезает из земли, руки вверх
    const o = f.pose ||= { lean, arm, elbow, puffed, crouch, turn: f.yaw, roll: 0 }, q = 1 - Math.exp(-dt * quick), to = (n, v) => o[n] += (v - o[n]) * q; to('lean', lean); to('arm', arm); to('elbow', elbow); to('puffed', puffed); to('crouch', crouch);
    if (dt > 0) { to('roll', clamp(angDiff(f.yaw, o.turn) / dt * -0.05, -0.12, 0.12)); o.turn = f.yaw; }
    const still = f.state === 'windup' || f.state === 'aim' ? 0.15 : 1, step = G.step * still * (calm ? 0.8 : 1), limp = f.type === 'walker' ? 0.45 : 0, legA = step * (odd > 0 ? 1 - limp : 1), legB = step * (odd < 0 ? 1 - limp : 1), hop = G.hop ? Math.max(0, s) * G.hop : 0, wind = big && f.state === 'windup' ? 0.5 + 0.5 * Math.sin(clock * 30) : bomb ? Math.max(0, Math.sin(clock * (f.state === 'fuse' ? 45 : 9) + f.sway)) * (f.state === 'fuse' ? 4 : 1.4) : 0;
    const y = groundY(f.x, f.z) - (1 - rise) * 1.6 + (Math.abs(k0) * G.bob + hop - o.crouch) * f.size, fat = f.size * (1 + f.flash * 0.08), side = s * G.sway * f.size;
    place(M, f.x + shiver + Math.cos(f.yaw) * side, y, f.z - Math.sin(f.yaw) * side, 0, f.yaw, o.roll * 0.5, fat);
    // верх тела наклоняется и поворачивается в поясе, ноги остаются на земле
    const parts = MODELS.enemies[f.type], hip = parts.legL.pivot[1]; place(U, 0, hip, 0, o.lean - f.flash * 0.28 + Math.abs(s) * 0.04, -s * G.twist, k0 * G.roll + o.roll, SC.set(1 + o.puffed, 1 + o.puffed * 0.6, 1 + o.puffed)); U.multiply(DOWN.makeTranslation(0, -hip, 0)); U.premultiply(M);
    if (f.ice > 0) col.setRGB(0.7 + f.flash, 1.5 + f.flash, 2.6 + f.flash); else if (f.chill > 0.3) col.setRGB(0.8 + f.flash * 2, 1.15 + f.flash * 2, 1.6 + f.flash * 2); else if (bomb) { const k = 1.1 + f.flash * 2.6 + wind * 0.4; col.setRGB(k, k, k); /* мигает белым: красным он был похож на шустрика */ } else col.setRGB(1 + f.flash * 2.6 + wind * 1.4, 1 + f.flash * 2.6, 1 + f.flash * 2.6);
    const breath = Math.sin(clock * 2.6 + f.sway * 2) * 0.05;
    for (const k of JOINTS) { const p = parts[k].pivot, R = rigs[f.type][k];
      if (k === 'legL' || k === 'legR') { const g = k === 'legL' ? 1 : -1, a = g > 0 ? legA : legB; place(J, p[0], p[1], p[2], s * g * a - 0.06, 0, 0, one); J.premultiply(M); pushLimb(R, J, col, 0.12 + o.crouch * 3 + Math.max(0, -k0 * g) * G.knee * a, G.kneeY); }
      else if (k === 'armL' || k === 'armR') { const g = k === 'armL' ? 1 : -1, off = G.odd * g * odd; place(J, p[0], p[1], p[2], o.arm - s * g * swing + off * 0.35 + breath, 0, g * (G.wide + Math.abs(s) * 0.05), one); J.premultiply(U); pushLimb(R, J, col, o.elbow - off * 0.55 + Math.sin(f.phase - 0.9) * g * G.flop - breath, G.elbowY); }
      else { if (k === 'head') place(J, p[0], p[1], p[2], -o.lean * 0.65 + f.flash * 0.3 + Math.abs(k0) * 0.06, s * G.twist * 0.7 + Math.sin(clock * 0.9 + f.sway * 2) * 0.16, Math.sin(f.phase * 0.5 + f.sway) * 0.14, one); else place(J, p[0], p[1], p[2], 0, 0, 0, one); J.premultiply(U); push(R, J, col); } }
    if (held) { const g = 1 + f.clang * 1.2; col.setRGB(g, g, g); place(J, 0, 1.02, 0.86 - f.clang * 0.1 + (f.hitT > 0 ? 0.3 : 0), -0.08, 0, Math.sin(f.phase) * 0.05, one); J.premultiply(U); push(hatches, J, col); }
  }
  col.setRGB(0.8, 0.8, 0.8);
  S.debris = S.debris.filter(d => { d.life -= dt; d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.wx * dt; d.rz += d.wz * dt; const g = groundY(d.x, d.z) + d.floor; if (d.y < g) { d.y = g; d.vy *= -0.38; d.vx *= 0.55; d.vz *= 0.55; d.wx *= 0.45; d.wz *= 0.45; }
    place(M, d.x, d.y, d.z, d.rx, d.ry, d.rz, d.size * Math.min(1, d.life * 2.5)); if (d.life > 0) { if (limb(d.k)) pushLimb(rigs[d.type][d.k], M, col, C.bosses[d.type] ? 0 : 0.6, GAIT[d.type]?.elbowY || -0.35); else push(rigs[d.type][d.k], M, col); } return d.life > 0; });
  for (const t in rigs) for (const k of JOINTS) done(rigs[t][k]); done(hatches);
  { const g = S.teach && mode === 'play' && LESSONS.goal(); guide.visible = !!g && Math.hypot(g.x - S.x, g.z - S.z) > 2.6; if (guide.visible) { const a = Math.atan2(g.x - S.x, g.z - S.z), r = 1.7 + Math.sin(clock * 7) * 0.15; guide.position.set(S.x + Math.sin(a) * r, 0.3, S.z + Math.cos(a) * r); guide.rotation.y = a; }
    const p = S.teach && mode === 'play' && LESSONS.spot; if (p) { mark.visible = ray3.visible = true; mark.position.set(p.x, 0.05, p.z); mark.scale.setScalar(1.05 + Math.sin(clock * 5) * 0.08); mark.material.opacity = 0.9; ray3.position.set(p.x, 8, p.z); ray3.material.opacity = 0.2 + 0.06 * Math.sin(clock * 5); } }
  drawHero(dt); if (mode === 'intro') INTRO.pose(); drawWorld(dt); if (MAP.mark.beam && burning) FX.glow(MAP.mark.x, MAP.mark.lamp, MAP.mark.z, 4, '#ffdf90', 0.75); if (mode === 'intro') { beams.children.forEach(b => b.material.opacity = 0.42); INTRO.view(); } FX.end(dt);
}
// Позы боссов: наклон тела и углы рук для каждого приёма
function drawBoss(f, dt) {
  if (f.c.look) { f.zone = BRAWL.pose(f, dt); return; }
  const c = f.c, id = f.type, m = f.move, w = f.state === 'wind' ? 1 - Math.max(0, f.t) / MOVES[m].wind : 0, on = f.state === 'act' || f.state === 'charge', rise = Math.min(1, f.born / 1.3), s = Math.sin(f.phase * 0.8), idle = Math.sin(clock * 2.4), walk = id === 'jelly' ? 0 : 1;
  let lean = 0.06, roll = s * 0.05 * walk, up = Math.abs(s) * 0.12 * walk, aL = 0, aR = 0, turn = 0, spin = 0, step = s * 0.35;
  if (id === 'crab') { aL = -1.75 + idle * 0.12; aR = -2.65 - idle * 0.1; step = 0; // к рывку краб поворачивается боком
    if (m === 'dash') turn = Math.PI / 2; if (m === 'clap') { aL = aR = w ? -1.75 - w * 1.1 : -1.0; lean = w ? -w * 0.25 : 0.3; } if (m === 'fan') { lean = w ? -w * 0.3 : 0.25; aL = aR = -2.3; } }
  else if (id === 'bosun') { aL = -0.35 - s * 0.4; aR = -2.75 + idle * 0.05; if (m === 'anchor') { aR = w ? -2.75 - w * 0.5 : -1.35; lean = w ? -w * 0.3 : 0.5; aL = w ? -2.4 : -1; } if (m === 'spin') { aR = aL = -1.5; lean = 0; if (w) spin = -w * 1.2; else f.spun = (f.spun || 0) + dt * 17; } if (m === 'crew') { aL = -2.8; lean = -0.15; } }
  else if (id === 'jelly') { up = 0.75 + idle * 0.22; aL = aR = Math.sin(clock * 2.4 - 0.8) * 0.22; step = Math.sin(clock * 2.4 + 0.6) * 0.2; if (m) { up += 0.45; aL = aR = -0.9; lean = -0.12; if (m === 'ring') spin = clock * 9 % 6.283; } }
  else { aL = -1.35 + idle * 0.05; aR = -0.7 + idle * 0.1; step = 0; if (m === 'volley') { aL = w ? -1.35 - w * 0.9 : -2.2 + rnd(0.15); lean = -0.15; } if (m === 'tents' || m === 'crew') { aR = -2.6 + Math.sin(clock * 14) * 0.15; } if (m === 'dash') { lean = w ? -w * 0.25 : 0.45; aR = -1.7; } if (m === 'fan') { aL = -1.55; lean = w ? -0.12 : 0.1; } }
  if (f.state === 'stun') { lean = 0.28; aL = id === 'crab' ? -1 : aL * 0.4; aR = id === 'bosun' ? -1.3 : aR * 0.5; }
  if (m !== 'spin') f.spun = 0; const q = 1 - Math.exp(-dt * 18), P0 = f.pose ||= { lean, aL, aR, up }; for (const [k, v] of [['lean', lean], ['aL', aL], ['aR', aR], ['up', up]]) P0[k] += (v - P0[k]) * q; f.turn += (turn - f.turn) * (1 - Math.exp(-dt * 10));
  const shake2 = f.state === 'wind' ? Math.sin(clock * 60) * 0.05 * w : 0; place(M, f.x + shake2, groundY(f.x, f.z) - (1 - rise) * 6 + P0.up, f.z, P0.lean, f.yaw + f.turn + spin + (f.spun || 0), roll, c.size);
  const red = f.rage ? 0.22 + 0.16 * Math.sin(clock * 8) : 0, e = 1.12 + f.flash * 0.55; col.setRGB(e + red + (f.state === 'wind' ? w * 0.35 : 0), e - red * 0.45, e - red * 0.45);
  for (const k of JOINTS) { const p = MODELS.enemies[id][k].pivot; let rx = 0, rz = 0; if (k === 'armL') rx = P0.aL; else if (k === 'armR') rx = P0.aR; else if (k === 'head') { rx = -P0.lean * 0.5; rz = id === 'jelly' ? 0 : idle * 0.04; }
    else if (k === 'legL' || k === 'legR') { const g = k === 'legL' ? 1 : -1; if (id === 'crab') { rx = Math.sin(f.phase * 1.6 * 2) * 0.12 * g; rz = Math.abs(Math.sin(f.phase * 1.6 + (g > 0 ? 0 : 1.57))) * 0.16 * g; } else if (id === 'captain') { rx = Math.sin(f.phase * 1.3) * 0.12 * g; rz = Math.sin(clock * 3 + g) * 0.06; } else rx = step * g - P0.lean; }
    if (id === 'bosun' && m === 'spin' && k.startsWith('arm')) rz = k === 'armL' ? 1.2 : 0;
    place(J, p[0], p[1], p[2], rx, 0, rz, one); J.premultiply(M); if (limb(k)) { const side = k.endsWith('L') ? 0 : 1.3; if (id === 'bosun' && k !== 'armR') pushLimb(rigs[id][k], J, col, k === 'armL' ? (m === 'spin' ? 0 : -0.55) : Math.max(0, -rx) * 1.1 + 0.08, k === 'armL' ? -0.76 : -0.42); else if (id === 'jelly') pushLimb(rigs[id][k], J, col, Math.sin(clock * 2.4 - 1.9 + side) * 0.45, -0.95); else pushLimb(rigs[id][k], J, col, 0, -9); } else push(rigs[id][k], J, col); }
}
function drawBossShots(warn) {
  lanes3.count = orbs3.count = tents3.count = balls3.count = 0;
  for (const l of S.lanes) { col.set('#e8301c'); const y = groundY(l.x, l.z) + 0.07; for (const k of [1, l.t / l.time]) { place(M, l.x, y, l.z, 0, l.a, 0, SC.set(l.w, 1, l.len * k)); push(lanes3, M, col); } }
  for (const p of S.marks) { const k = p.t / p.time; warn(p.x, p.z, p.r, k); if (p.kind === 'ball' || p.kind === 'rock') { place(M, p.x0 + (p.x - p.x0) * k, p.y0 * (1 - k) + 34 * k * (1 - k), p.z0 + (p.z - p.z0) * k, 0, 0, 0, 1.9); if (p.kind === 'rock') col.setRGB(9, 2.6, 0.5); else col.setRGB(1.3, 1.3, 1.3); push(balls3, M, col); } }
  for (const p of S.shells) { const k = p.t / p.time; place(M, p.x0 + (p.x - p.x0) * k, 1.3 + 5 * k * (1 - k), p.z0 + (p.z - p.z0) * k, 0, 0, 0, 1.3); col.setRGB(1.4, 1.4, 1.4); push(balls3, M, col); }
  const b = S.boss; if (b && b.move === 'spin') warn(b.x, b.z, 4.4, b.state === 'wind' ? 1 - Math.max(0, b.t) / MOVES.spin.wind : 1);
  if (b && b.zone) warn(b.x, b.z, Math.abs(b.zone), b.zone > 0 ? 1 : (1 + b.zone / MOVES[b.move]?.zone) || 0.5); BRAWL.draw(warn);
  for (const o of S.orbs) { if (!o.model) FX.glow(o.x, 1.05, o.z, 1.2, o.c, 0.6); FX.floor(o.x, o.z, 1.7, o.c, 0.25); warn(o.x, o.z, o.r || 0.65, 1); if (BRAWL.orb(o)) continue; place(M, o.x, 1.05, o.z, clock * 6, clock * 4, 0, Math.min(1.15, 0.4 + o.t * 4)); col.set(o.c); push(orbs3, M, col); }
  for (const q of S.tents) { const k = Math.min(1, q.t * 9) * Math.min(1, (0.7 - q.t) * 5); place(M, q.x, groundY(q.x, q.z), q.z, Math.sin(clock * 12) * 0.08, q.r, 0, SC.set(1, Math.max(0.02, k), 1)); col.setRGB(1.15, 1.15, 1.15); push(tents3, M, col); }
  done(lanes3); done(orbs3); done(tents3); done(balls3); BRAWL.seal();
  arrow.visible = false; if (b && mode === 'play' && !S.dead) { P.set(b.x, 1.5, b.z).project(camera); if (Math.abs(P.x) > 1 || Math.abs(P.y) > 1) { const a = Math.atan2(b.x - S.x, b.z - S.z), r = 2.2 + Math.sin(clock * 8) * 0.15; arrow.visible = true; arrow.position.set(S.x + Math.sin(a) * r, 0.4, S.z + Math.cos(a) * r); arrow.rotation.y = a; } }
}
function drawRays(dt) { // лучи прямые, молнии ломаные
  rays.count = 0; S.rays = S.rays.filter(r => (r.t += dt) < (r.zap ? 0.12 : 0.09));
  const line = (x0, z0, x, z, w) => { const dx = x - x0, dz = z - z0, l = Math.hypot(dx, dz); if (l < 0.01) return; place(M, (x0 + x) / 2, 1.14, (z0 + z) / 2, 0, Math.atan2(dx, dz), 0, SC.set(w, w * 0.6, l)); push(rays, M, col); };
  for (const r of S.rays) { if (!r.seen) { r.seen = true; if (r.zap) FX.zap(r.x, r.z, r.sky ? 3 : 1.3); else FX.flashAt(r.x, 1.1, r.z, 0.7, r.c, 0.07); } const k = 1 - r.t / (r.zap ? 0.12 : 0.09);
    if (!r.zap) { col.set(r.c); line(r.x0, r.z0, r.x, r.z, (r.wide ? 0.34 : 0.1) * (0.4 + 0.6 * k)); if (r.wide) { col.setRGB(1, 1, 0.92); line(r.x0, r.z0, r.x, r.z, 0.14); } continue; }
    if (r.sky) { let px = 0, pz = 0; col.set('#8fe6ff'); for (let i = 0; i < 7; i++) { const nx = i ? rnd(-0.7, 0.7) : 0, nz = i ? rnd(-0.4, 0.4) : 0, a = Math.hypot(nx - px, nz - pz); E.set(Math.atan2(a, 2), Math.atan2(nx - px, nz - pz), 0); M.compose(P.set(r.x + (nx + px) / 2, i * 2 + 1, r.z + (nz + pz) / 2), Q.setFromEuler(E), SC.set(0.24 * (0.5 + k), Math.hypot(2, a), 0.24)); push(rays, M, col); px = nx; pz = nz; } continue; } // молния с неба
    let px = r.x0, pz = r.z0; const l = Math.hypot(r.x - px, r.z - pz), n = Math.max(2, Math.ceil(l / 1.3)); col.set('#8fe6ff'); for (let i = 1; i <= n; i++) { const q = i / n, j = i < n ? 0.4 : 0, x = r.x0 + (r.x - r.x0) * q + rnd(-j, j), z = r.z0 + (r.z - r.z0) * q + rnd(-j, j); line(px, pz, x, z, 0.12 * (0.5 + k)); px = x; pz = z; } }
  done(rays);
}
function drawBox() {
  const b = S.box; boxG.visible = mark.visible = !!b; ray3.visible = !!b && b.land; if (!b) return; const k = Math.min(1, b.t / C.airdrop.fall), open = clamp((b.t - C.airdrop.fall) / 0.7, 0, 1);
  boxG.position.set(b.x, (1 - k) * 17, b.z); boxG.rotation.set(0, 0.5, Math.sin(b.t * 2.4) * 0.13 * (1 - k)); chuteM.visible = open < 1; chuteM.scale.set(1 + open * 0.5, 1 - open * 0.85, 1 + open * 0.5); // купол складывается
  boxM.position.y = b.land ? Math.abs(Math.sin(clock * 3)) * 0.12 : 0; mark.position.set(b.x, 0.05, b.z); mark.scale.setScalar(b.land ? 1.05 + Math.sin(clock * 5) * 0.08 : 2.2 - k * 1.2); mark.material.opacity = 0.6 + 0.3 * Math.sin(clock * 9);
  ray3.position.set(b.x, 8, b.z); ray3.material.opacity = 0.16 + 0.06 * Math.sin(clock * 5);
}
const HUE = { bolt: 'zap', frost: 'cold', storm: 'cold', cannon: 'gun', flare: 'gun', grenade: 'gun', rocket: 'gun' }; // цвет вспышки у ствола; остальные снаряды летят без пороха
const TRAIL = { water: ['#4fb8ff', 0.35], flare: ['#ff8a2c', 1.1], flame: ['#ff7a1c', 0.6], bolt: ['#5fc8ff', 1], storm: ['#4ff0dc', 1.1], frost: ['#7fdcff', 0.35], vortex: ['#a060ff', 1], rocket: ['#ff9a3c', 1.1], cannon: ['#ff9a3c', 0.6], '': ['#ffb040', 0.5] }; // свечение снарядов
function drawHero(dt) {
  const h = hero.j, sp = Math.hypot(S.vx, S.vz), moving = sp > 0.5; S.phase += sp * dt * 2.1; const s = Math.sin(S.phase) * Math.min(1, sp / 4);
  hero.g.visible = !S.dead && !(S.safe > 0 && mode === 'play' && Math.sin(clock * 45) > 0.45); hero.g.position.set(S.x, groundY(S.x, S.z) + Math.abs(s) * 0.1, S.z);
  if (moving) { let m = Math.atan2(S.vx, S.vz); S.back = Math.abs(angDiff(m, S.yaw)) > 1.9; if (S.back) m += Math.PI; S.legYaw += angDiff(m, S.legYaw) * (1 - Math.exp(-dt * 14)); } else S.legYaw += angDiff(S.yaw, S.legYaw) * (1 - Math.exp(-dt * 8));
  hero.legs.rotation.y = S.legYaw; { const go = Math.min(1, sp / 4), k0 = Math.cos(S.phase) * go * (S.back ? -1 : 1), a = S.back ? 0.65 : 0.9; h.legL.rotation.x = s * a - 0.05; h.legR.rotation.x = -s * a - 0.05; hero.bend.legL.value.x = 0.1 + Math.max(0, -k0) * 1.25; hero.bend.legR.value.x = 0.1 + Math.max(0, k0) * 1.25; }
  let twist = 0; const sw = S.swing;
  if (sw >= 0) { const e = 1 - (1 - sw) ** 3; twist = 1.9 - e * 3.8; h.armR.rotation.set(-1.5, 0.1, 0); h.armL.rotation.set(-1.4, 0.65, 0); hero.bend.armR.value.x = -0.15; hero.bend.armL.value.x = -0.3; axeM.position.set(-0.3, 1.3, 0.55); axeM.rotation.set(0, 0, Math.PI); gunM.visible = false; }
  else { const rl = S.reload > 0 ? Math.sin(S.reload / S.gun.reload * Math.PI) : 0; h.armR.rotation.set(-0.78 + S.kick * 0.18, 0.4, 0); h.armL.rotation.set(-1.0 + rl * 0.6, -0.7, 0); hero.bend.armR.value.x = -0.95 - S.kick * 0.2; hero.bend.armL.value.x = -0.75 - rl * 0.5; gunM.visible = !trial || !!trial.gun; gunM.position.z = 0.55 - S.kick * (S.gun.rate < 5 ? 0.3 : 0.14); if (S.gun.id === 'minigun') gunM.rotation.z = S.kick > 0 ? clock * 30 % 6.283 * 0.02 : 0; else gunM.rotation.z = 0; gunM.rotation.x = rl * 0.6; axeM.position.set(0.15, 0.85, -0.82); axeM.rotation.set(-1.4, 0.5, 0); if (!gunM.visible) { axeM.position.set(-0.38, 1.05, 0.6); axeM.rotation.set(-0.5, 0.15, Math.PI); } }
  { const fwd = (S.vx * Math.sin(S.yaw) + S.vz * Math.cos(S.yaw)) / 6, str = (S.vx * Math.cos(S.yaw) - S.vz * Math.sin(S.yaw)) / 6, q = 1 - Math.exp(-dt * 10); S.tip = (S.tip || 0) + (fwd * 0.13 - (S.tip || 0)) * q; S.side = (S.side || 0) + (-str * 0.11 - (S.side || 0)) * q; // корпус наклоняется в сторону бега
    hero.top.rotation.order = 'YXZ'; hero.top.rotation.set(S.tip - S.kick * 0.05, S.yaw + twist + s * 0.07, S.side + Math.cos(S.phase) * Math.min(1, sp / 4) * 0.035); h.head.rotation.x = -S.tip * 0.6; } hero.top.position.y = Math.sin(clock * 3) * 0.015; h.head.rotation.y = -twist * 0.6;
  const lit = S.kick > 0.55 && sw < 0 && (!S.gun.shot || S.gun.shot === 'cannon'); muzzle.visible = false; { const fired = S.shots !== S.drawn && S.drawn !== undefined; S.drawn = S.shots; if (fired && !S.dead && !S.gun.wave) FX.shot(S.x + Math.sin(S.yaw) * 1.95 - Math.cos(S.yaw) * 0.12, S.z + Math.cos(S.yaw) * 1.95 + Math.sin(S.yaw) * 0.12, S.yaw, 0.75 + Math.min(0.9, S.gun.kick * 1.4), HUE[S.gun.shot] || (S.gun.shot ? 'air' : 'gun')); } muzzle.scale.set(rnd(0.6, 1), rnd(0.6, 1), rnd(1, 1.9)); boomLight = Math.max(0, boomLight - dt * 4); if (boomLight > 0) flash.intensity = 90 * boomLight * boomLight; else { flash.color.set('#ffc95a'); flash.intensity = lit ? 30 : 0; flash.position.set(S.x + Math.sin(S.yaw) * 2, 1.7, S.z + Math.cos(S.yaw) * 2); }
  slashG.position.set(S.x, 1.15, S.z); slash.material.opacity = sw >= 0 ? 0.6 * Math.sin(Math.min(1, sw * 1.2) * Math.PI) : 0; slashG.visible = sw >= 0; if (sw >= 0) slashG.rotation.y = S.yaw + twist - Math.PI / 2;
  ring.visible = mode === 'play' && !S.dead; ring.position.set(S.x, groundY(S.x, S.z) + 0.04, S.z);
}
BONUS.link({ get S() { return S; }, get fight() { return mode === 'play' || mode === 'pause'; }, scene, rnd, shore, reachable, groundY, burst, heal, cure, banner });
BRAWL.link({ MOVES, get S() { return S; }, get clock() { return clock; }, get walls() { return walls; }, JOINTS, FX, mat, strike, later, minions, burst, hurt, spawn, shore, groundY, angDiff, rig, newPool: pool, place, push, pushLimb, done, jolt(v) { shake = Math.max(shake, v); }, sound(k, f) { if (k) SOUND.play(k, f ? { at: f } : {}); else SOUND.roar(f); } });
const cp = new T.Vector3(), cl = new T.Vector3(); let bossK = 0, lx = 0, lz = 0, fx = MENU.x, fz = MENU.z;
// Небо меню: переход от тёмного верха к тёплому горизонту и гранёные облака. Цвета берутся из неба карты, поэтому подходят любой карте.
const clouds = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ fog: false, vertexColors: true, toneMapped: false }), 20); let skyFor = '', skyPic = null; clouds.frustumCulled = false; scene.add(clouds);
{ const g = clouds.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, v = 0.8 + 0.2 * y - 0.08 * x; for (let k = 0; k < 3; k++) c.set([v, v, v * 1.01], (i + k) * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); }
function drawSky() {
  const on = idle() || camK < 0.35; clouds.visible = on && !MAP.deep; if (!on) { scene.background = skyPlain; return; }
  if (skyFor !== MAP.id + MAP.skin) { skyFor = MAP.id + MAP.skin; const c = document.createElement('canvas'), x = c.getContext('2d'), base = new T.Color(MAP.sky), mix = (to, k) => '#' + base.clone().lerp(new T.Color(to), k).getHexString(); c.width = 2; c.height = 256; const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, mix('#0d2e4a', 0.55)); g.addColorStop(0.34, mix('#2d6f96', 0.2)); g.addColorStop(0.56, mix('#ffc27d', 0.6)); g.addColorStop(0.68, mix('#ffe0a6', 0.88)); g.addColorStop(1, mix('#ffe0a6', 0.88)); x.fillStyle = g; x.fillRect(0, 0, 2, 256); skyPic?.dispose(); skyPic = new T.CanvasTexture(c); skyPic.colorSpace = T.SRGBColorSpace;
    clouds.material.color.set(MAP.sky).lerp(new T.Color('#fff1da'), base.r + base.g + base.b < 0.25 ? 0.12 : 0.86); }
  scene.background = skyPic; clouds.count = 0;
  for (let n = 0; n < 4; n++) { const x = MENU.x - 62 + ((n * 27 + clock * 0.5) % 108), y = [23, 15, 27, 18][n], z = MENU.z - 62 - n * 5, k = [1.25, 0.9, 1, 0.75][n]; [[0, 0, 3.4], [-4, -0.7, 2.4], [4.1, -0.6, 2.7], [7.2, -1.1, 1.6], [-6.8, -1.1, 1.5]].forEach(([a, b, q], i) => { M.compose(P.set(x + a * k, y + b * k, z), Q.setFromEuler(E.set(0, i * 1.3 + n, 0)), SC.set(q * k * 1.25, q * k * 0.72, q * k)); clouds.setMatrixAt(clouds.count++, M); }); }
  clouds.instanceMatrix.needsUpdate = true;
}
function drawWorld(dt) {
  drawSky();
  beams.rotation.y = clock * 0.55; const a = beams.rotation.y; spot.target.position.set(spot.position.x + Math.sin(a) * 18, 0, spot.position.z + Math.cos(a) * 18); if (trial?.look === 'night' && !idle()) { const q = groundY(S.x, S.z); spot.intensity = S.dead ? 0 : 190; spot.angle = 0.62; spot.penumbra = 0.7; spot.distance = 34; spot.position.set(S.x - Math.sin(S.yaw) * 2.5, q + 5, S.z - Math.cos(S.yaw) * 2.5); spot.target.position.set(S.x + Math.sin(S.yaw) * 7, q, S.z + Math.cos(S.yaw) * 7); FX.floor(S.x, S.z, 4.2, '#ffd9a0', 0.3); } /* ночью светит фонарь героя */
  { const g = (1.05 + 0.1 * Math.sin(clock * 1.7)) * (FX.on ? 1.22 : 1); hotMat.color.setRGB(g, g, g); lamp.material.color.set('#fff2b0').multiplyScalar(FX.on ? 2.2 : 1); } drawWeather(fx, fz); drawToys(dt); PARTY.tick(clock, { story: mode === 'intro', still: OPT().fx === 'low', clear: towerMat.opacity < 0.7, circle: mode === 'play' && !S.dead && !S.teach && QUESTS.wants('nyTree') });
  const play = idle() ? 0 : 1; camK += (play - camK) * (1 - Math.exp(-dt * 3.2)); const e = camK * camK * (3 - 2 * camK); beams.children.forEach(b => b.material.opacity = (0.3 - e * 0.24) * (FX.on ? 1.6 : 1));
  const on = mode === 'play' && !touchMode, tx = on ? (pointer.x / innerWidth - 0.5) * 4.5 : Math.sin(S.yaw) * 1.2, tz = on ? (pointer.y / innerHeight - 0.5) * 3.5 : Math.cos(S.yaw) * 1.2, B = S.boss, gx = B ? clamp((B.x - S.x) * 0.4, -5, 5) : 0, gz = B ? clamp((B.z - S.z) * 0.4 - 1, -5, 2.5) : 0, q = 1 - Math.exp(-dt * 5); bossK += ((B ? 1 : 0) - bossK) * (1 - Math.exp(-dt * 2)); lx += (tx * (B ? 0.4 : 1) + gx - lx) * q * (B ? 0.6 : 1); lz += (tz * (B ? 0.4 : 1) + gz - lz) * q * (B ? 0.6 : 1); // в бою с боссом камера отъезжает и смещается к нему
  const w = 1 - Math.exp(-dt * 9); fx += (S.x - fx) * w; fz += (S.z - fz) * w;
  // стоя виден больший кусок поля, на маленьком экране боком камера ближе
  const tall = innerWidth < innerHeight, zoom = tall ? 1.3 : touchMode && innerHeight < 500 ? 0.88 + 0.34 * bossK : 1 + 0.16 * bossK; cp.set(fx + lx, 19.5 * zoom, fz + lz + 13.5 * zoom); cl.set(fx + lx, 0.5, fz + lz);
  shake = Math.max(0, shake - dt * 2.4); const sh = !OPT().shake ? 0 : shake * shake * 1.3 + (shake > 0 ? shake * 0.12 : 0);
  camera.position.lerpVectors(tall ? camTall : cam, cp, e); if (e < 0.5) camera.position.x += Math.sin(clock * 0.25) * 0.5 * (1 - e * 2); cl.lerpVectors(tall ? lookTall : look, cl, e); cl.x += rnd(-sh, sh); cl.z += rnd(-sh, sh); camera.lookAt(cl);
  sun.target.position.set(Math.round(fx + lx), 0, Math.round(fz + lz)); sun.position.set(sun.target.position.x + 13, 24, sun.target.position.z + 9);
  const hid = !idle() && S.z < MAP.mark.z + 1 && Math.abs(S.x - MAP.mark.x) < 7; towerMat.opacity += ((hid ? 0.3 : 1) - towerMat.opacity) * q;
}

// ================= экран =================
const ico = k => `<span class="ico">${ICON[k]}</span>`, COIN = ico('coin'), GEM = ico('gem'), num = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const shown = {}; const set = (k, v, f) => { if (shown[k] !== v) { const old = shown[k]; shown[k] = v; f(v, old); } }; let hurtA = 0, bannerT;
const buzz = ms => { if (touchMode && OPT().vibro) try { navigator.vibrate?.(ms); } catch (e) {} };
function hud(dt) {
  if (mode !== 'play' && mode !== 'pause') return;
set('hpMax', S.max, () => { delete shown.hp; }); set('hp', S.hp, (v, old) => { const e = $('hp'), k = `scaleX(${v / S.max})`; for (const q of $('hpBar').firstElementChild.children) q.style.transform = k; e.lastElementChild.textContent = v; e.classList.toggle('low', v <= S.max * 0.3); e.classList.remove('lost'); if (v < old) { void e.offsetWidth; e.classList.add('lost'); } });
  const re = S.reload > 0, temp = S.left < Infinity; AMMO.draw(S.gun, S.ammo, re ? clamp(1 - S.reload / S.gun.reload, 0, 1) : -1, innerWidth < 780 ? 120 : innerHeight < 500 ? 156 : 220);
  set('an', S.power.ammo > 0 ? '∞' : (re ? Math.floor(clamp(1 - S.reload / S.gun.reload, 0, 1) * S.gun.magazine) : S.ammo) + '/' + S.gun.magazine, v => { const [a, b] = v.split('/'); $('ammoN').innerHTML = b ? `${a}<small>/${b}</small>` : '<span class="endless">∞</span>'; }); BONUS.hud(); set('re', re, v => $('gunBox').classList.toggle('re', v));
  set('at', (re ? tr('Перезарядка') : S.gun.name) + (temp ? tr(', ещё {0} с', Math.max(0, Math.ceil(S.left))) : ''), v => $('ammoText').textContent = v); set('tmp', temp, v => $('ammoText').classList.toggle('drop', v));
  set('so', S.coins, v => $('coins').innerHTML = COIN + num(v)); set('sc', S.score, v => { $('score').textContent = num(v); $('score').classList.toggle('long', v > 99999); });
  const p = S.plan, all = p ? Object.keys(C.enemies).reduce((n, t) => n + p[t], 0) : 1, left = S.queue.length + S.foes.length;
  const boss = S.boss; set('bo', !!boss, v => $('mid').classList.toggle('boss', v)); set('bh', boss ? Math.ceil(boss.hp / boss.max * 200) / 2 : 100, v => { for (const q of $('bossBar').firstElementChild.children) q.style.transform = `translateX(${Math.max(0, v) - 100}%)`; }); set('br', !!boss?.rage, v => $('bossBar').classList.toggle('rage', v));
  set('inf', boss ? boss.c.name : S.teach ? tr('Обучение') : trial ? tr('Волна {0} из {1}', Math.max(1, S.wave), trial.waves.length) : tr('Волна {0}', Math.max(1, S.wave)), v => $('info').textContent = v); set('wb', S.teach ? Math.round(LESSONS.part * 100) : S.wave ? Math.round(clamp(left / all, 0, 1) * 100) : 100, v => $('waveBar').firstElementChild.firstElementChild.style.transform = `translateX(${v - 100}%)`);
  set('co', S.combo > 4 ? tr('Серия {0}', S.combo) : '', v => { const e = $('combo'); e.textContent = v; if (S.combo % 10 === 0) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } });
  if (touchMode) set('ax', S.axe > 0.05, v => $('tAxe').classList.toggle('wait', v));
  hurtA = +$('hurt').style.opacity || 0; if (hurtA) $('hurt').style.opacity = Math.max(0, hurtA - dt * 2);
}
function banner(a, b = '') { const e = $('banner'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => e.classList.remove('on'), 2300); }
// ================= оружейная в главном меню =================
const pics = { ...PACK_PICS }, faces = {}; // faces: портреты врагов для заданий
function drawPics() { // картинки оружия снимаются с тех же моделей, что и в игре, на прозрачном фоне
  const rr = new T.WebGLRenderer({ alpha: true, antialias: true }), sc = new T.Scene(), cm = new T.PerspectiveCamera(20, 1.75, 0.1, 50), key = new T.DirectionalLight('#ffe9c8', 3.6), m = new T.MeshLambertMaterial({ vertexColors: true }), o = new T.Mesh(undefined, m), v = new T.Vector3();
  rr.toneMapping = renderer.toneMapping; rr.toneMappingExposure = renderer.toneMappingExposure; rr.setSize(420, 240, false); key.position.set(3, 5, 6); sc.add(new T.HemisphereLight('#dff4f6', '#6a5a4a', 2.2), key, o);
  for (const k of [...IDS, ...EDGES, ...Object.keys(C.wares)]) { o.geometry = (MODELS.guns[k] || MODELS.blades[k] || MODELS.wares[k]).clone(); if (MODELS.blades[k]) o.geometry.rotateZ(-Math.PI / 2); // клинок виден плашмя
     o.rotation.set(0.32, 1.15, 0); o.position.set(0, 0, 0); o.updateMatrixWorld(); const bb = new T.Box3().setFromObject(o, true), s = bb.getSize(new T.Vector3()); bb.getCenter(v); o.position.copy(v).negate(); cm.position.z = Math.max(s.x / 1.75, s.y) / 2 / Math.tan(0.1745) * 1.06 + s.z / 2; rr.render(sc, cm); pics[k] = rr.domElement.toDataURL(); o.geometry.dispose(); }
  o.visible = false; rr.setSize(128, 128, false); cm.aspect = 1; cm.updateProjectionMatrix();
  for (const t of [...Object.keys(C.enemies), 'crab']) { const g = new T.Group(), bb = new T.Box3(); for (const k of JOINTS) { const p = MODELS.enemies[t][k], q = new T.Mesh(p.geo, m); q.position.set(...p.pivot); if (k.startsWith('arm')) q.rotation.x = -0.5; g.add(q); }
    g.rotation.y = 0.45; sc.add(g); g.updateMatrixWorld(true); bb.setFromObject(t === 'crab' ? g : g.children[1], true); const s = bb.getSize(new T.Vector3()), h = Math.max(s.x, s.y) * (t === 'crab' ? 1 : 1.55); bb.getCenter(v); if (t !== 'crab') v.y -= s.y * 0.2;
    cm.position.set(v.x, v.y + h * 0.35, v.z + h / 2 / Math.tan(0.1745) + s.z / 2); cm.lookAt(v); rr.render(sc, cm); faces[t] = rr.domElement.toDataURL(); sc.remove(g); }
  m.dispose(); rr.dispose(); rr.forceContextLoss();
}
const LIST = IDS.map(id => ({ ...C.gun, ...C.weapons[id], id })), COLD = EDGES.map(id => ({ ...C.blades[id], id }));
const BARS = [['Сила', w => Math.sqrt(w.power / Math.max(...LIST.map(q => q.power)))], ['Темп', w => Math.sqrt(w.rate / 24)], ['Дальность', w => w.range / 30], ['Магазин##патроны', w => Math.sqrt(w.magazine / 180)]];
const BARS2 = [['Урон', w => Math.sqrt(w.damage / 26)], ['Темп', w => 0.38 / w.cooldown], ['Длина', w => w.radius / 4.1], ['Размах', w => w.arcDeg / 360]];
// следующая покупка за монеты: самое дешёвое оружие сильнее лучшего из купленных
const nextGun = () => { const top = Math.max(...LIST.map((w, i) => !w.donate && owned.has(w.id) ? i : 0)); return LIST.slice(top + 1).find(w => !w.donate); };
const nextEdge = () => COLD.slice(Math.max(...EDGES.map((id, i) => edges.has(id) ? i : 0)) + 1)[0];
const nextBuy = () => [nextGun(), nextEdge()].filter(Boolean).sort((a, b) => a.price - b.price)[0]; // что ближе по цене
const nextGem = () => LIST.filter(w => w.donate && !owned.has(w.id)).sort((a, b) => a.gems - b.gems)[0];
const cost = w => w.donate ? { v: w.gems, have: gems, ico: GEM } : { v: w.price, have: bank, ico: COIN }, rich = w => cost(w).v <= cost(w).have; // цена в монетах или алмазах
const mine = id => owned.has(id) || edges.has(id);
const wallet = () => `${COIN}${num(bank)}<span class="gems" aria-label="${tr('Алмазы: {0}', gems)}">${GEM}${num(gems)}</span>`;
let seenGun = FIRST, stand = 'coins'; // stand: открытый отдел: coins, blades, donate или gems
function openArmory() { save(); const first = nextGun(); seenGun = owned.size === 1 && first && bank >= first.price ? first.id : S.own; /* новичку сразу показывается первая доступная покупка */ stand = C.weapons[seenGun].donate ? 'donate' : 'coins'; fillArmory(); setMode('armory'); showSel(); }
function openStand(k) { if (stand === k) return; stand = k; seenGun = k === 'donate' ? 'magnet' : k === 'gems' ? 'bucket' : k === 'blades' ? edge : C.weapons[S.own].donate ? FIRST : S.own; fillArmory(); showSel(); }
function showSel() { const e = $('goods').querySelector('.sel'); $('goods').scrollTop = 0; if (e) { const a = e.getBoundingClientRect(), b = $('goods').getBoundingClientRect(); const y = a.top - b.top - (b.height - a.height) / 2; $('goods').scrollTop = y < 60 ? 0 : y; } }
function showGun(id) { seenGun = id; fillArmory(); const i = $('show').querySelector('img'); i.classList.remove('in'); void i.offsetWidth; i.classList.add('in'); }
function fillArmory() { // только рисует: полки справа, выбранный товар слева
  $('purse').innerHTML = wallet(); $('stall').classList.toggle('donate', stand === 'donate' || stand === 'gems');
  for (const b of $('stands').children) { const n = { coins: nextGun(), blades: nextEdge(), donate: nextGem() }[b.dataset.stand]; b.setAttribute('aria-pressed', b.dataset.stand === stand); b.classList.toggle('can', !!n && rich(n)); } // точка: в отделе есть что купить
  if (!$('goods').children.length) {
    const box = {}; for (const k of ['coins', 'blades', 'donate', 'gems']) { box[k] = document.createElement('div'); box[k].dataset.stand = k; $('goods').append(box[k]); }
    const shelf = (to, title, items) => { const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = title; d.className = 'shelf'; to.append(h, d);
      for (const w of items) { const e = document.createElement('button'); e.dataset.id = w.id; e.innerHTML = `<img alt="" src="${pics[w.id]}"><b>${w.name}</b><span class="tag"></span>`; e.onclick = () => { showGun(w.id); if (C.weapons[w.id]) SOUND.shot(w.id); else SOUND.play(C.blades[w.id] ? 'swing' : 'click'); }; // сразу слышно, как оружие стреляет
        d.append(e); } };
    for (const n of [0, 1, 2, 3, 5, 4]) { const on = LIST.filter(w => w.shelf === n), paid = on.some(w => w.donate); shelf(paid ? box.donate : box.coins, C.shelves[n], n === 5 ? [{ ...C.wares.magnet, id: 'magnet' }, ...on] : on); } // «Диковины» дешевле, поэтому выше «Легенд»
    C.racks.forEach((t, n) => shelf(box.blades, t, COLD.filter(w => w.rack === n)));
    shelf(box.gems, tr('Наборы алмазов'), Object.keys(C.packs).map(id => ({ id, name: tr('{0} алмазов', C.packs[id].gems) })));
    const note = (to, text) => { const p = document.createElement('p'); p.className = 'note'; p.textContent = text; to.append(p); }, day = tr('Алмазы дают и за задания: по одному, до {0} в день.', C.quests.gemsDay);
    note(box.donate, day); note(box.gems, day + ' ' + tr('Покупка наборов заработает, когда игра выйдет в магазинах приложений.'));
  }
  for (const e of $('goods').children) e.hidden = e.dataset.stand !== stand;
  for (const e of $('goods').querySelectorAll('.shelf button')) { const id = e.dataset.id, w = C.weapons[id] || C.blades[id], has = mine(id), on = has && (chosen === id || edge === id), soon = !has && !w;
    e.className = 'ware ' + (on ? 'has on' : has ? 'has' : soon ? 'soon' : rich(w) ? 'can' : '') + (id === seenGun ? ' sel' : ''); e.setAttribute('aria-pressed', id === seenGun); e.lastElementChild.innerHTML = on ? tr('В руках') : has ? ico('check') : soon ? tr('Скоро') : cost(w).ico + num(cost(w).v); if (has && !on) e.lastElementChild.setAttribute('aria-label', tr('Куплено')); else e.lastElementChild.removeAttribute('aria-label'); }
  const cold = !!C.blades[seenGun], w = (cold ? COLD : LIST).find(q => q.id === seenGun) || { ...(C.wares[seenGun] || C.packs[seenGun]), id: seenGun, soon: true }, cur = cold ? COLD.find(q => q.id === edge) : LIST.find(q => q.id === (owned.has(chosen) ? chosen : FIRST)), box = $('show'), has = mine(w.id), on = has && w === cur, soon = !!w.soon, price = cost(w), poor = !has && !soon && !rich(w), b = $('deal'), pc = v => Math.round(clamp(v, 0.04, 1) * 100);
  box.querySelector('img').src = pics[w.id]; box.querySelector('h3').textContent = C.packs[w.id] ? `${w.name}: ${num(w.gems)}` : w.name; box.querySelector('p').textContent = w.about;
  box.querySelector('dl').innerHTML = w.soon ? '' : (cold ? BARS2 : BARS).map(([n, f]) => { const a = pc(f(cur)), z = pc(f(w)); return `<dt>${tr(n)}</dt><dd><i style="width:${Math.min(a, z)}%"></i><i class="${z > a ? 'up' : 'down'}" style="width:${Math.abs(z - a)}%"></i></dd>`; }).join(''); // зелёным видно, что лучше, чем в руках, красным, что хуже
  b.className = 'f ' + (on ? 'held' : has ? '' : soon ? 'soon' : poor ? 'poor' : 'gold'); b.innerHTML = on ? tr('В руках') : has ? tr('Взять') : soon ? tr('Скоро') : poor ? tr('Не хватает {0}', price.ico + num(price.v - price.have)) : tr('Купить {0}', price.ico + num(price.v)); b.setAttribute('aria-disabled', !!(on || soon || (poor && !w.donate))); // если не хватает алмазов, кнопка ведёт в отдел «Алмазы»
}
function take(id) { // купить, а если уже куплено, взять в руки
  const cold = !!C.blades[id], w = C.blades[id] || C.weapons[id]; if (!w) return false;
  if (!mine(id)) { if (!rich(w)) { SOUND.play('deny'); return false; } if (w.donate) gems -= w.gems; else bank -= w.price; (cold ? edges : owned).add(id); SOUND.play('buy'); QUESTS.best('guns', gunsWon()); } else if ((cold ? edge : chosen) !== id) SOUND.play('ready'); else return true;
  seenGun = id; if (cold) { edge = id; wield(id); } else { chosen = S.own = id; equip(id); } save(); fillArmory(); labels(); return true;
}
// Окно при заходе в игру: раз в день и только после первого боя. Хранится в браузере: mayak-offer
function closeOffer() { $('offer').hidden = true; }
function showOffer() {
  const soon = `<small class="soon">${tr('Скоро')}</small>`, price = w => w.gems ? `<small class="soon">${GEM}${num(w.gems)}</small>` : soon, tile = (id, w, more = '') => `<button data-id="${id}"${more ? ' class="main"' : ''}><img class="item" alt="" src="${pics[id]}"><b>${w.name}</b>${more}${owned.has(id) ? `<small class="soon">${tr('Уже ваше')}</small>` : price(w)}</button>`;
  $('offer').querySelector('.stall').innerHTML = tile('magnet', C.wares.magnet, `<small>${C.wares.magnet.about}</small>`) + `<div class="rest">${LIST.filter(w => w.donate).sort((a, b) => owned.has(a.id) - owned.has(b.id) || a.gems - b.gems).slice(0, 5).map(w => tile(w.id, w)).join('')}<button data-id="tasks">${GEM}<b>${tr('Алмазы')}</b><small class="soon">${tr('Дают за задания')}</small></button></div>`;
  $('offer').onclick = e => { const b = e.target.closest('button'); if (!b) return; closeOffer(); if (b.matches('.closeBtn')) return; if (b.dataset.id === 'tasks') { $('menu').querySelector('.openQuests').click(); return; } openArmory(); openStand('donate'); showGun(b.dataset.id || 'magnet'); };
  $('offer').hidden = false; $('offer').focus({ preventScroll: true });
}
function greet() { const t = new Date().toDateString(); if (!best || store.get('mayak-offer') === t) return; store.set('mayak-offer', t); showOffer(); }
// Кнопки предложений справа в главном меню: магнит, ближайшее некупленное оружие за алмазы, наборы алмазов
function fillDeals() {
  const w = nextGem(), can = w && rich(w), soon = `<small>${tr('Скоро')}</small>`;
  const deal = (to, id, pic, name, more) => `<button class="f bid" data-stand="${to}" data-id="${id}">${ico(pic)}<span>${name}${more}</span></button>`;
  $('deals').innerHTML = (best ? TRIAL.button() : '') + deal('donate', 'magnet', 'dealMagnet', tr('Магнит'), soon) + (w ? deal('donate', w.id, 'dealGun', tr('Оружие'), `<small>${GEM}${num(w.gems)}</small>`).replace('</button>', can ? '<span class="new">!</span></button>' : '</button>') : '') + deal('gems', 'bucket', 'dealGems', tr('Алмазы'), soon);
}
$('deals').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'openTrial') { openTrial(); return; } openArmory(); openStand(b.dataset.stand); showGun(b.dataset.id); showSel(); };
// ================= выбор карты =================
function openAtlas() { mapNew = false; save(); fillAtlas(); setMode('atlas'); $('atlas').querySelector('.sel').scrollIntoView({ block: 'nearest', inline: 'center' }); }
function fillAtlas() {
  $('cards').replaceChildren(...MAP_IDS.map(id => { const m = C.maps[id], ok = isOpen(id), e = document.createElement('button'); e.dataset.id = id; e.className = 'place' + (id === ground ? ' sel' : '') + (ok ? '' : ' shut'); e.setAttribute('aria-pressed', id === ground); if (!ok) e.setAttribute('aria-disabled', true);
    e.innerHTML = `<span class="view"><img alt="" src="${MAP_PICS[id]}">${ok ? '' : ico('lock')}<i>${tr('Сложность {0}', MAP_IDS.indexOf(id) + 1)}</i>${rise('coins', id) > 1 ? `<i>${COIN}+${Math.round((rise('coins', id) - 1) * 100)}%</i>` : ''}</span><b>${m.name}</b>` + (ok ? `<small>${m.about}</small><em>${waves[id] ? tr('Рекорд: волна {0}', waves[id]) : tr('Ещё не играли')}</em>` : `<small>${tr('Отбейте {0} волн за один бой {1}', m.need, C.maps[prevMap(id)].on)}</small><em>${isOpen(prevMap(id)) ? tr('Лучший бой: {0} из {1}', Math.max(0, (waves[prevMap(id)] || 0) - 1), m.need) : tr('Сначала откройте ту карту')}</em>`);
    e.onclick = () => pickMap(id); return e; }));
}
function pickMap(id) {
  if (!isOpen(id)) { SOUND.play('deny'); const e = $('cards').querySelector(`[data-id=${id}]`); if (e) { e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); } return false; }
  if (id !== ground) { ground = id; store.set('mayak-map', id); buildMap(id); reset(); menuScene(); fx = MENU.x; fz = MENU.z; SOUND.play('ready'); labels(); fillAtlas(); $('cards').querySelector('.sel').focus({ preventScroll: true }); } return true;
}
function setMode(m) { mode = m; document.body.classList.toggle('play', m === 'play'); $('menu').hidden = m !== 'menu'; $('pause').hidden = m !== 'pause'; $('over').hidden = m !== 'over'; $('armory').hidden = m !== 'armory'; $('atlas').hidden = m !== 'atlas'; $('crew').hidden = m !== 'crew'; $('trial').hidden = m !== 'trial'; $('hud').hidden = idle() || m === 'over' || m === 'intro'; if (m !== 'intro') light(idle() || INTRO.saw('end')); $('touch').hidden = m !== 'play' || !touchMode; for (const k in keys) keys[k] = false; pointer.down = false; axeAsk = false; sticks[0] = sticks[1] = null; placeSticks(); }
// Выход из боя через паузу: сначала предупреждение, что монеты боя пропадут. В обучении терять нечего, а погибшему герою бой засчитывается
let leaving = null;
function leave(go, again) {
  if (mode !== 'pause' || S.teach) { go(); return; } if (S.dead) { gameOver(); return; }
  leaving = go; $('leaveTitle').textContent = tr(again ? 'Начать бой заново?' : 'Выйти из боя?'); $('leaveGo').textContent = tr(again ? 'Всё равно начать' : 'Всё равно выйти');
  $('leaveText').classList.toggle('trialText', !!trial); $('leaveLoot').hidden = !S.loot; $('leaveLoot').innerHTML = COIN + tr('Пропадут монеты: {0}', num(S.loot)); $('leave').hidden = false; $('leaveStay').focus({ preventScroll: true });
}
function closeLeave() { $('leave').hidden = true; leaving = null; }
function toMenu() { setTrial(null); S.loot = 0; save(); QUESTS.fresh(); buildMap(ground); reset(); menuScene(); labels(); setMode('menu'); }
// Сценка: 'start' (вступление), имя карты (плавание к ней) или 'end' (финал). В ней всегда Тихон, водяной пистолет и кухонный нож
function tale(id, next, loot = 0) { setTrial(null); SOUND.init(); SOUND.play('go'); LESSONS.hide(); buildMap(INTRO.map(id)); reset(); dropRigs(['captain']); rig('captain'); S.loot = loot; save(); wide(); dress('keeper'); equip('water'); wield('knife'); $('banner').classList.remove('on'); $('hurt').style.opacity = 0; quiet = slow = 0; setMode('intro'); camK = 1; fx = S.x; fz = S.z; document.activeElement?.blur(); INTRO.begin(id, next); }
// финал посреди боя: бой ждёт в стороне и потом продолжается с того же места
let curtain = false;
function finale() { const was = S, id = MAP.id; tale('end', () => { buildMap(id); S = was; BRAWL.resume(S); dress(CREW.id); wield(edge); showInHands(S.gun.id); fx = S.x; fz = S.z; setMode('play'); }, was.loot); }
function start() {
  if (INTRO.due) { tale('start', start); return; } if (INTRO.won) { tale('end', start); return; } if (!LESSONS.due && ground !== MAP_IDS[0] && !INTRO.saw(ground)) { tale(ground, start); return; }
  setTrial(null); SOUND.init(); SOUND.play('go'); S.loot = 0; save(); QUESTS.fresh(); const teach = LESSONS.due; buildMap(teach ? MAP_IDS[0] : ground); reset(); dropRigs(MAP.bosses || C.bossPlan.usual); if (teach) LESSONS.begin(); else LESSONS.hide(); $('tAxe').firstElementChild.src = pics[edge]; fx = fz = 0; quiet = slow = 0; $('banner').classList.remove('on'); $('hurt').style.opacity = 0; wide(); setMode('play'); document.activeElement?.blur(); }
// ---------- испытание дня ----------
// Бой с условиями из trials (config.js): оружие дают, монеты не падают, рекорды, волны и карты не засчитываются. Экран и награда в trial.js
function openTrial() { save(); setMode('trial'); TRIAL.open(); }
function startTrial() {
  const t = TRIAL.now(); if (TRIAL.done(t.day)) { toMenu(); openTrial(); return; }
  SOUND.init(); SOUND.play('go'); S.loot = 0; save(); QUESTS.fresh(); TRIAL.forget(); setTrial(t); buildMap(t.map, t.look); reset(); dropRigs(MAP.bosses); LESSONS.hide(); $('tAxe').firstElementChild.src = pics[t.blade]; fx = fz = 0; quiet = slow = 0; $('banner').classList.remove('on'); $('hurt').style.opacity = 0; wide(); setMode('play'); document.activeElement?.blur();
}
function trialWon() { // последняя волна отбита: награда сразу, экран чуть позже
  S.won = true; S.rest = 2.6; S.safe = 1e9; TRIAL.win(trial); banner(tr('Испытание пройдено!')); SOUND.play('win'); buzz(200); for (let i = 0; i < 3; i++) burst(S.x, 2.4, S.z, ['#ffd24a', '#8fe6ff', '#ff8fb0'][i], 20, 7, 0.22);
}
function trialOver(won) {
  if (!won) { const c = C.enemies[S.by] || C.bosses[S.by]; TRIAL.lose(Math.max(1, S.wave), S.by === 'rock' ? MAP.hint : c ? c.tip || c.hint : ''); }
  toMenu(); openTrial(); QUESTS.fresh(); if (won) SOUND.play('record');
}
function gameOver() {
  if (trial) { trialOver(false); return; }
  bank += S.loot; S.loot = 0; save(); const rec = S.score > best; if (rec) { best = S.score; store.set('mayak-best', best); } const t = Math.floor(S.time), place = LEADERS.add({ s: S.score, w: S.wave, k: S.kills, m: MAP.id, g: chosen });
  $('total').textContent = num(S.score); $('totalNote').textContent = rec ? tr('Новый рекорд!') : tr('Рекорд: {0}', best) + (place > 1 ? ' · ' + tr('этот бой на {0}-м месте', place) : ''); $('totalNote').classList.toggle('rec', rec);
  $('stats').innerHTML = [['flag', S.wave, 'волна'], ['skull', S.kills, 'врагов'], ['axe', S.axeKills, 'вблизи'], ['coin', S.coins, 'монет'], ...(S.bosses ? [['trophy', S.bosses, S.bosses === 1 ? 'босс' : S.bosses < 5 ? 'босса' : 'боссов']] : []), ['clock', Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), 'время']].map(([k, v, n], i) => `<div class="plaque" style="--i:${i}">${ico(k)}<small>${tr(n)}</small><b class="${String(v).length > (k === 'clock' ? 4 : 3) ? 'long' : ''}">${typeof v === 'number' ? num(v) : v}</b></div>`).join('');
  { const c = C.enemies[S.by] || C.bosses[S.by], t = c ? c.tip || c.hint : S.by === 'rock' ? MAP.hint : ''; $('advice').textContent = t ? (c ? tr('Последний удар: {0}.', c.name) + ' ' : '') + t : ''; $('advice').hidden = !t; }
  { const n = nextGun(), buy = owned.size === 1 && n && bank >= n.price; $('guns2').classList.toggle('gold', !!buy); $('again').classList.toggle('gold', !buy); } // после первых боёв зовём в магазин
  goalLine(); setMode('over'); QUESTS.fresh(); if (rec) SOUND.play('record');
}
function goalLine() { // под итогами боя: что дальше
  const next = nextBuy(); $('goal').textContent = S.opened ? tr('Открыта новая карта: {0}', C.maps[S.opened].name) : !next ? tr('Лучшее оружие за монеты уже у вас') : bank >= next.price ? tr('Монет хватает на новое оружие: {0}', next.name) : tr('До оружия «{0}» осталось монет: {1}', next.name, next.price - bank);
}
// герои: экран выбора лежит в crew.js, деньги и сцена здесь
CREW.init({ get bank() { return bank; }, coin: v => COIN + num(v), pay(v) { bank -= v; }, changed() { reset(); menuScene(); save(); labels(); }, leave() { labels(); setMode('menu'); } });
function openCrew() { save(); CREW.open(); setMode('crew'); }
const labels = () => { // главное меню: кошелёк, рекорд и оружие в руках
  const next = nextBuy(), can = next && bank >= next.price, id = owned.has(chosen) ? chosen : FIRST;
  CREW.label(); $('tAxe').firstElementChild.src = pics[edge]; $('purse0').innerHTML = wallet(); $('record').hidden = !best; $('record').innerHTML = ico('trophy') + tr('Рекорд {0}', best); partyButton();
  $('guns').innerHTML = `${ico('shop')}<span>${tr('Магазин')}<small>${can ? tr('Есть новинка') : C.weapons[id].name}</small></span>${can ? '<span class="new">!</span>' : ''}`;
  $('maps').innerHTML = `${ico('map')}<span>${tr('Карта')}<small>${mapNew ? tr('Открыта новая') : C.maps[ground].name}</small></span>${mapNew ? '<span class="new">!</span>' : ''}`;
  $('heroes').innerHTML = `${ico('trophy')}<span>${tr('Рекорды')}<small>${tr('Лучшие бои')}</small></span>`;
  fillDeals();
};
TRIAL.init({ maps: () => MAP_IDS.filter(id => isOpen(id) && (id === MAP_IDS[0] || INTRO.saw(id))), step: () => QUESTS.step, gems: () => QUESTS.gemsLeft(), pics, purse: wallet, go: startTrial, leave() { TRIAL.forget(); labels(); setMode('menu'); }, pay(v, g) { bank += v; gems += QUESTS.takeGems(g); save(); } });
document.body.classList.toggle('party', PARTY.on);
function partyButton() { const b = $('openParty'); b.hidden = !PARTY.on; if (!PARTY.on) return; const n = QUESTS.partyReady; b.innerHTML = `${ico('fir')}<span>${tr('Новый год')}<small>${tr('до {0}', PARTY.until())}</small></span>${n ? `<span class="new">${n}</span>` : ''}`; }
// задания: прогресс до их появления засчитывается сразу, без сообщений
function initQuests() {
  for (const [k, v] of [['wave', Math.max(0, ...Object.values(waves).map(w => +w || 0))], ['kinds', beaten.size], ['boss', beaten.size], ['guns', gunsWon()], ['tens', tens()]]) QUESTS.best(k, v, true);
  QUESTS.init({ pics: faces, open: isOpen, purse: wallet, pay(v, g = 0) { bank += v; gems += g; save(); labels(); }, change() { if (mode === 'over') goalLine(); }, fighting: () => mode === 'play' || mode === 'pause' });
}
// смена языка: списки оружия держат копии названий, полки магазина собираются заново при открытии
LANG.onChange(() => { for (const w of LIST) Object.assign(w, { name: C.weapons[w.id].name, about: C.weapons[w.id].about }); for (const w of COLD) Object.assign(w, { name: C.blades[w.id].name, about: C.blades[w.id].about }); $('goods').replaceChildren(); labels(); });
// обучение: зомби для тренировки выходят на заданном расстоянии от героя
function initLessons() {
  // свободное место на расстоянии d от героя: не в воде, не в дереве и так, чтобы дорогу к нему ничто не загораживало
  const place = (d, a) => { let x, z, i = 0; const shut = (px, pz, r) => obstacles.some(q => Math.hypot(q.x - px, q.z - pz) < q.r + r); do { x = S.x + Math.sin(a) * d; z = S.z + Math.cos(a) * d * 0.6; a += 0.35; } while (++i < 36 && (Math.hypot(x, z) > shore(Math.atan2(z, x)) * 0.85 || shut(x, z, 1.4) || (i < 19 && [0.25, 0.5, 0.75].some(k => shut(S.x + (x - S.x) * k, S.z + (z - S.z) * k, 0.7))))); return { x, z }; };
  LESSONS.init({ get S() { return S; }, touch: () => touchMode, place, zombie(d, a, o) { const p = place(d, a); Object.assign(spawn('walker', p.x, p.z), { free: true }, o); },
    coin(p) { S.money.push({ x: S.x + (p.x - S.x) * 0.7, y: 2.5, z: S.z + (p.z - S.z) * 0.7, vx: (p.x - S.x) * 1.6, vy: 5, vz: (p.z - S.z) * 1.6, v: 1, t: 0, sp: 0, pull: false, w: rnd(6) }); },
    gift(v) { gain(v); save(); SOUND.play('prize'); burst(S.x, 2.4, S.z, '#ffd24a', 26, 6, 0.22); } });
  INTRO.init({ get S() { return S; }, get map() { return MAP; }, get crew() { return CREW.id; }, rig: makeRig, dress: dressRig, go(id) { S.foes = []; buildMap(id); }, scene, camera, hero, sun, hemi, flash, mesh, push, done, burst, spawn, shore, hot: hotMat, gun: gunM, axe: axeM, lamp: light, ground: groundY, pool: (geo, cap) => pool(geo, mat, cap, true), mood: q => mood(q || MAP), weather(k) { MAP.weather = k || MAPS.list[MAP.id].weather; if (!k) SOUND.map(MAP.id); } });
  SETTINGS.onStory(id => { SETTINGS.close(); leave(() => tale(id, () => { toMenu(); camK = 0; fx = MENU.x; fz = MENU.z; })); });
  SETTINGS.onLearn(() => { SETTINGS.close(); leave(() => { LESSONS.repeat(); start(); }); });
}
const toggleAuto = () => { SETTINGS.set({ auto: !OPT().auto }); banner(tr('Автоприцел'), tr(OPT().auto ? 'включён' : 'выключен')); };
const click = (id, f) => { $(id).onclick = f; };
// щелчок у кнопок, у которых нет своего звука
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.matches('#deal, #hire, .mate, #go, #go2, #go3, #start, #again, #trialGo, .ware, .place, .pay')) return; SOUND.play(b.matches('.closeBtn, #leaveGo, #quit2') ? 'back' : 'click'); }, true);
for (const b of $('stands').children) b.onclick = () => openStand(b.dataset.stand);
click('who', openCrew); click('guns', openArmory); click('maps', openAtlas); click('shut', () => { labels(); setMode('menu'); }); click('deal', () => { const w = C.weapons[seenGun]; if (w?.donate && !mine(seenGun) && !rich(w)) { openStand('gems'); SOUND.play('click'); return; } const had = mine(seenGun), e = $('goods').querySelector('.sel'); if (take(seenGun) && !had) { e.classList.add('bought'); buzz(40); } }); click('guns2', () => { toMenu(); openArmory(); }); click('maps2', () => { toMenu(); openAtlas(); }); click('back', () => { labels(); setMode('menu'); }); click('resume', () => setMode('play')); click('quit', () => leave(toMenu)); click('restart', () => leave(trial ? startTrial : start, true)); click('leaveStay', () => { closeLeave(); setMode('play'); }); click('leaveGo', () => { const go = leaving; closeLeave(); go?.(); }); click('quit2', toMenu);
for (const k of ['go', 'go2', 'go3', 'start', 'again']) click(k, start);
$('tPause').addEventListener('pointerdown', () => setMode('pause'));
document.querySelectorAll('.openQuests').forEach(b => b.onclick = () => QUESTS.open(() => b.focus({ preventScroll: true })));
document.querySelectorAll('.openLeaders').forEach(b => b.onclick = () => LEADERS.open(() => b.focus({ preventScroll: true }), mode === 'over'));
click('openParty', () => QUESTS.open(() => { partyButton(); $('openParty').focus({ preventScroll: true }); }, 'party'));
click('openMail', () => MAIL.open(() => $('openMail').focus({ preventScroll: true })));
click('openLang', () => LANG.open(() => $('openLang').focus({ preventScroll: true })));
document.querySelectorAll('.openSet').forEach(b => b.onclick = () => SETTINGS.open(() => b.focus({ preventScroll: true })));
// телефон: игра на весь экран и боком, если браузер это разрешает
function wide() { if (!touchMode || document.fullscreenElement) return; try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch (e) {} }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && mode === 'play') setMode('pause'); });

// e.code не зависит от раскладки, поэтому WASD работает и на русской клавиатуре
addEventListener('keydown', e => {
  if (SETTINGS.isOpen) { if (e.code === 'Escape') SETTINGS.close(); return; }
  if (LANG.isOpen) { if (e.code === 'Escape') LANG.close(); return; }
  if (QUESTS.isOpen) { if (e.code === 'Escape') QUESTS.close(); return; }
  if (MAIL.isOpen) { if (e.code === 'Escape') MAIL.close(); return; }
  if (LEADERS.isOpen) { if (e.code === 'Escape') LEADERS.close(); return; }
  if (!$('offer').hidden) { if (e.code === 'Escape') closeOffer(); return; }
  if (!$('leave').hidden) { if (e.code === 'Escape' && !e.repeat) { closeLeave(); $('quit').focus({ preventScroll: true }); } return; }
  if (mode === 'intro') { if (e.code === 'Escape') INTRO.skip(); return; }
  if (mode === 'play') { if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); keys[e.code] = true; if (e.repeat) return; if (e.code === 'Space') axeAsk = true; if (e.code === 'KeyR') reload(); if (e.code === 'KeyQ') toggleAuto(); if (e.code === 'Escape' || e.code === 'KeyP') setMode('pause'); }
  else if (mode === 'armory' && e.code === 'Escape') $('back').click();
  else if (mode === 'atlas' && e.code === 'Escape') $('shut').click();
  else if (mode === 'crew' && e.code === 'Escape') $('dismiss').click();
  else if (mode === 'trial' && e.code === 'Escape') $('trial').querySelector('.closeBtn').click();
  else if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) setMode('play');
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('pagehide', save);
addEventListener('blur', () => { if (mode === 'play') setMode('pause'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); if (document.hidden && mode === 'play') setMode('pause'); if (!document.hidden && idle()) { if (PARTY.on !== PARTY.due()) { save(); location.reload(); return; } QUESTS.fresh(); } }); // праздник начался или кончился, пока игра спала: она запускается заново
addEventListener('contextmenu', e => { if (!e.target.closest?.('input')) e.preventDefault(); }); // в поле можно вставить текст
const cv = renderer.domElement;
// Экранные стики: 0 бег, 1 стрельба
const homes = [null, null], reach = () => 58 * { s: 0.85, m: 1, l: 1.2 }[OPT().tsize];
function setTouch(on) { const was = touchMode; touchMode = on; if (was !== on && S.teach) LESSONS.show(); document.body.classList.toggle('touch', on); $('touch').hidden = mode !== 'play' || !on; if (on) placeSticks(); }
function placeSticks() { // места стиков заданы в CSS, здесь только читаются
  if ($('touch').hidden) return; const sw = OPT().swap; for (const i of [0, 1]) { const q = $('h' + (sw ? 1 - i : i)).getBoundingClientRect(); homes[i] = { x: q.left, y: q.top }; stickUI(i); }
}
function stickUI(i) {
  const s = sticks[i], h = homes[i], e = $('s' + i); if (!s && !h) return; const r = reach(), ox = s ? s.ox : h.x, oy = s ? s.oy : h.y; let x = s ? s.x - ox : 0, y = s ? s.y - oy : 0; const d = Math.hypot(x, y), k = d > r * 0.8 ? r * 0.8 / d : 1;
  e.classList.toggle('on', !!s); e.style.left = ox + 'px'; e.style.top = oy + 'px'; e.firstElementChild.style.transform = `translate(${x * k}px,${y * k}px)`;
}
addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') { pointer.x = e.clientX; pointer.y = e.clientY; return; }
  sticks.forEach((s, i) => { if (!s || s.id !== e.pointerId) return; s.x = e.clientX; s.y = e.clientY;
    if (OPT().stick === 'float') { const dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy); if (d > s.r) { s.ox += dx * (1 - s.r / d); s.oy += dy * (1 - s.r / d); } } // стик тянется за пальцем
    stickUI(i); });
});
cv.addEventListener('pointerdown', e => {
  if (mode !== 'play') return;
  if (e.pointerType === 'touch') { if (!touchMode) setTouch(true); const i = (e.clientX < innerWidth / 2) !== OPT().swap ? 0 : 1; if (sticks[i]) return;
    const h = OPT().stick === 'fixed' && homes[i] || { x: e.clientX, y: e.clientY }; sticks[i] = { id: e.pointerId, ox: h.x, oy: h.y, x: e.clientX, y: e.clientY, r: reach() }; $('s' + i).classList.add('known'); stickUI(i); return; }
  if (touchMode) setTouch(false); pointer.x = e.clientX; pointer.y = e.clientY;
});
// mousedown, а не pointerdown: вторая кнопка при зажатой первой не даёт pointerdown
cv.addEventListener('mousedown', e => { if (mode !== 'play' || touchMode) return; e.preventDefault(); if (e.button === 0) pointer.down = true; if (e.button === 2) axeAsk = true; });
addEventListener('mouseup', e => { if (e.button === 0) pointer.down = false; });
const lift = e => sticks.forEach((s, i) => { if (s && s.id === e.pointerId) { sticks[i] = null; stickUI(i); } }); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
$('tAxe').addEventListener('pointerdown', () => { axeAsk = true; });
addEventListener('resize', placeSticks);

// настройки применяются сразу, даже во время паузы
function applySettings(o, patch) {
  if (!patch || ['shadows', 'res', 'grass', 'adapt', 'fps'].some(k => k in patch)) { lower = 0; quiet = slow = 0; applyGraphics(); }
  if (!patch || 'volume' in patch || 'music' in patch || 'sfx' in patch) SOUND.volume(o.volume / 100, o.music / 100, o.sfx / 100);
  if (patch && 'vibro' in patch) buzz(40);
  $('fps').hidden = !o.showFps; document.body.classList.toggle('swap', o.swap); document.documentElement.style.setProperty('--ts', { s: 0.85, m: 1, l: 1.2 }[o.tsize]); placeSticks();
}
SETTINGS.onChange(applySettings);
SETTINGS.onChange((o, patch) => { if (!patch || !('allMaps' in patch) || isOpen(ground)) return; if (idle()) { pickMap(MAP_IDS[0]); } else ground = MAP_IDS[0]; labels(); });

// ================= цикл =================
// Сцена меню: несколько топляков бродят у маяка
function menuScene() {
  S.yaw = 0.75; S.x = MENU.x; S.z = MENU.z;
  const cast = [['brute', -9, -8], ['diver', PARTY.on ? -7.8 : -3.5, PARTY.on ? -5.2 : -7], ['bomber', PARTY.on ? -8.5 : -5.5, PARTY.on ? -3 : -4.5], ['piglet', 2, -8], ...Array.from({ length: 12 }, (_, i) => [i % 5 === 4 ? 'runner' : 'walker'])];
  for (let [t, x, z] of cast) {
    const c = C.enemies[t]; let i = 0;
    if (x === undefined) do { x = rnd(-15, 4); z = rnd(-14, -5); } while (++i < 40 && (S.foes.some(f => Math.hypot(f.x - MENU.x - x, f.z - MENU.z - z) < f.c.radius + c.radius + 0.7) || obstacles.some(o => !o.flat && Math.hypot(o.x - MENU.x - x, o.z - MENU.z - z) < o.r + c.radius + 0.3)));
    const f = spawn(t, MENU.x + x, MENU.z + z), v = Math.min(f.sp * 0.35, 1.05); Object.assign(f, { born: 2, yaw: rnd(6.283), pace: v, v, spin: 0 });
  }
  S.bits = [];
}
// Прогулка в меню: направление меняется только плавно, поэтому никто не дёргается. Соседей, камни и героя обходят заранее, а не выталкиваются из них.
function stroll(dt) {
  const F = S.foes, cx = MENU.x - 5, cz = MENU.z - 9, ease = (v, to, k) => v + (to - v) * (1 - Math.exp(-dt * k));
  for (const f of F) {
    const c = f.c, w = f.sway + Math.sin(clock * 0.11 + f.sway * 3) * 2.4; let ax = Math.sin(w), az = Math.cos(w), near = 0; f.flash = 0;
    const away = (x, z, gap, k) => { const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx, dz) || 0.01, q = clamp((gap - d) / 1.6, 0, 1); ax += dx / d * q * k; az += dz / d * q * k; if ((dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw)) < 0) near = Math.max(near, q); };
    const ex = (f.x - cx) / 10.5, ez = (f.z - cz) / 5.5, out = Math.hypot(ex, ez); if (out > 0.7) { const q = Math.min(3, (out - 0.7) * 6); ax -= ex / out * q; az -= ez / out * q; }
    for (const o of F) if (o !== f) away(o.x, o.z, c.radius + o.c.radius + 1.3, 1.6); for (const o of obstacles) if (!o.flat) away(o.x, o.z, o.r + c.radius + 1.4, 2.6); away(MENU.x, MENU.z, 4.2, 3);
    for (const o of F) if (o !== f) { const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz) || 0.01, q = c.radius + o.c.radius - d; if (q > 0) { f.x += dx / d * q * 1.6 * dt; f.z += dz / d * q * 1.6 * dt; } } // если всё же сошлись, медленно расходятся
    f.spin = ease(f.spin, clamp(angDiff(Math.atan2(ax, az), f.yaw) * 0.9, -0.75, 0.75), 2.5); f.yaw += f.spin * dt;
    f.v = ease(f.v, f.pace * (1 - near * 0.85), 2); f.x += Math.sin(f.yaw) * f.v * dt; f.z += Math.cos(f.yaw) * f.v * dt; f.phase += (f.v * 2.4 + Math.abs(f.spin) * 0.8) * dt;
  }
}
let prev = 0, slow = 0, quiet = 0, raf = true, due = 0, seen = 0, seenT = 0;
menuScene(); drawPics(); labels(); MAIL.init({ purse: wallet, pay(v, c = 0) { gems += v; bank += c; save(); labels(); } }, !best && INTRO.due); initQuests(); initLessons(); LEADERS.init({ best(v) { if (v > best) { best = v; store.set('mayak-best', v); if (mode === 'menu') labels(); } } }, best); setTouch(touchMode); applySettings(OPT()); greet();
// какая музыка сейчас нужна: меню, своя у каждой карты, у босса отдельная; гибель героя обрывает её
function soundscape(dt) {
  if (mode === 'intro') { SOUND.music(INTRO.song, INTRO.soft); return; }
  const over = mode === 'over' || S.dead > 0, boss = S.boss || S.bossT > 0; SOUND.music(idle() ? 'menu' : over ? '' : boss ? 'boss' : MAP.id, mode === 'pause' ? 'pause' : !idle() && S.rest > 0 ? 'rest' : 'full');
  if (S.dead > 0.7 && !S.sung) { S.sung = true; SOUND.play('over'); } if (mode === 'play' || idle()) SOUND.tick(dt, S, mode === 'play' && !S.dead);
}
function frame(dt) {
  soundscape(dt);
  clock += dt; if (mode === 'play') { if (stop > 0) { stop -= dt; dt *= 0.08; } step(dt); if (curtain) { curtain = false; finale(); } } else if (mode === 'intro') INTRO.step(dt); else if (idle()) stroll(dt);
  INTRO.tick(dt);
  draw(mode === 'pause' ? 0 : dt); hud(dt);
}
function loop(t) {
  if (!raf) return; requestAnimationFrame(loop);
  // ограничение частоты кадров; небольшой допуск, чтобы на экране 60 Гц не терялись кадры
  const cap = OPT().fps === 'max' ? 0 : 1000 / OPT().fps; if (cap) { if (t < due - cap * 0.04) return; due = Math.min(Math.max(due + cap, t), t + cap * 0.94); }
  const real = (t - prev) / 1000; prev = t; if (real <= 0) return;
  seen++; if (t - seenT > 500) { if (OPT().showFps) $('fps').textContent = Math.round(seen * 1000 / (t - seenT)) + ' FPS'; seen = 0; seenT = t; }
  // если устройство не успевает, картинка сама становится проще: сначала чёткость, потом тени
  if (OPT().adapt && (mode === 'play' || mode === 'intro' || (idle() && SOUND.ready)) && real < 0.25) { slow += (real - slow) * 0.03; quiet += real; if (slow > Math.max(cap / 1000, 1 / 60) * 1.42 && quiet > 3 && lower < 3) { quiet = 0; lower++; applyGraphics(); } }
  frame(Math.min(real, 0.04)); FX.render();
}
requestAnimationFrame(loop);
// Для проверки из консоли: GAME.state, GAME.spawn('brute')
window.GAME = { tale, rig, MOVES, draw1: draw, get state() { return S; }, get mode() { return mode; }, get bank() { return bank; }, set bank(v) { bank = v; save(); labels(); }, get gems() { return gems; }, set gems(v) { gems = v; save(); labels(); }, spawn, callBoss, pickMap, buildMap, strike, get map() { return MAP; }, get obstacles() { return obstacles; }, camera, scene, frame, startTrial, equip, callBox, BONUS, take, pointer, keys, start, axe() { axeAsk = true; }, halt() { raf = false; }, blast(x, z, r, d) { explode(x, z, r, d, 8); }, render() { FX.render(); }, calls: () => renderer.info.render, project(x, z) { const v = new T.Vector3(x, 1.1, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; } };
}
