// Сценки после вступления: плавания между островами (по одной на карту, около 9 секунд) и финал, где огонь возвращается на маяк.
// Проигрыватель, вещи и позы лежат в intro.js, сюда они приходят набором k. Кадры описаны там же.
{
  // Плавание к карте id: fix: реплика на прежнем острове, пока Тихон чинит лодку; sea: реплика у нового; gag: что случается с лодкой;
  // to: с какой стороны подплывают к новому острову (угол), end: чем кончается дорога
  const TRIPS = {
    port:    { fix: 'Лодка как новая. Почти', sea: 'Вижу тебя, ворюга!', gag: 'plank' },
    ice:     { fix: 'Досок в порту полно. Жаль, все кривые', sea: 'Эх, сейчас бы горячего чаю', to: -2.62 },
    volcano: { fix: 'Молоток примёрз. И я тоже', sea: 'Что-то вода сегодня тёплая', gag: 'shiver' },
    beach:   { fix: 'Лодка дымится. Зато я согрелся', sea: 'Отпуск потом. Сначала огонь!', gag: 'smoke' },
    swamp:   { fix: 'Золота гора, а гвоздей ни одного', sea: 'Ну и запах. Спрут, ты тут мылся?' },
    park:    { fix: 'Залепил дыру тиной. Держит, но пахнет', sea: 'Украл огонь и пошёл кататься!' },
    seabed:  { fix: 'Готово. Теперь точно не утонет', sea: 'Ну вот, приплыли', end: 'sink' },
    cave:    { fix: 'Дырявая лодка на дне не тонет. Удобно', sea: 'Темно, как дома без огня', end: 'quiet' },
    dark:    { fix: 'Последний гвоздь. Остался последний остров', sea: 'Так вот где ты прячешь мой огонь!', end: 'tower' },
  };
  const IDS = Object.keys(CONFIG.maps);

  const voyage = (id, q) => k => {
    const { V, clamp, part, mix, rnd, at, stand, look, arm, sit, legs, hold, boat, paddle, say, hush, play, place } = k, prev = IDS[IDS.indexOf(id) - 1], HITS = [0.5, 0.95, 1.4];
    const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), y0 = p => Math.max(k.g.ground(p.x, p.z), -0.3);
    // лодка на берегу, чуть на боку
    const beached = () => { const b = k.p.boat, p = at(-3.6, 0.9); b.visible = true; b.position.set(p.x, y0(p) + 0.12, p.z); b.rotation.set(0, k.OUT + 1.25, 0.14); };
    // спутник в лодке сидит на носу, перед Тихоном
    const crew = (p, yaw, y) => { if (!k.mate) return; place({ x: p.x + Math.sin(yaw) * 0.95, z: p.z + Math.cos(yaw) * 0.95 }, y, yaw); sit(1.2, -1.4, 0.16, k.mate); arm('L', -0.7, 0, 0.1, -0.5, k.mate); arm('R', -0.7, 0, -0.1, -0.5, k.mate); };
    const row = (p, yaw, w) => { stand({ x: p.x - Math.sin(yaw) * 0.28, z: p.z - Math.cos(yaw) * 0.28 }, yaw); };
    const rowing = w => { k.bare(); k.g.hero.g.position.y = k.p.boat.position.y - 0.06; sit(1.2, -1.4); paddle(w); };
    const SPEED = 2.1;

    const repair = { // чинит лодку на прежнем острове
      d: 3.9, cam: () => [[...at(3.4, -3.4, 1.7)], [...at(-3.4, 0.5, 1.15)], [...at(2.5, -2.6, 1.55)], [...at(-3.4, 0.3, 1.2)]],
      cues: [...HITS.map(h => [h, () => { k.jolt = 0.05; SOUND.play('hammer'); const p = at(-3, -0.05); k.g.burst(p.x, y0(p) + 0.95, p.z, '#ffd98a', 5, 3, 0.08); }]), [1.6, say(q.fix, 1)], ...(q.gag === 'plank' ? [[2.75, play('bonk')]] : []), [3.65, hush]],
      start() { k.invite(); beached(); k.p.hammer.visible = true; },
      run(dt) { beached(); stand(at(-2.5, -0.95), face(at(-2.5, -0.95), at(-3.5, 0.9))); k.shut(this.d - k.t);
        if (q.gag === 'smoke' && Math.random() < dt * 9) { const p = at(-3.6 + rnd(-0.6, 0.6), 0.9 + rnd(-1, 1)); FX.puff(p.x, y0(p) + 0.7, p.z, { vy: 1.1, life: 1.3, s0: 0.12, s1: 0.4, c: '#6d6870' }); }
        const c = k.p.chips[1].o, f = clamp((k.t - 2.45) / 0.3); if (q.gag === 'plank') { const p = at(-2.5, 0.75); c.visible = true; c.position.set(p.x, mix(y0(p) + 0.8, y0(p) + 0.07, f * f), p.z); c.rotation.set(0, k.OUT + 1.25, mix(1.45, 0.1, f)); } },
      pose() { const t = k.t; k.bare(); let up = 1; for (const h of HITS) { const d = t - h; if (d > -0.12 && d < 0.3) up = d < 0 ? -d / 0.12 : part(d, 0.04, 0.3); } if (t > HITS[2]) up = Math.min(up, 1 - part(t, 1.75, 2.1)); // молоток вверх и вниз
        const cold = q.gag === 'shiver' ? Math.sin(t * 55) * 0.035 * part(t, 1.6, 1.8) : 0, rest = part(t, 1.55, 1.95), h = k.g.hero; h.g.position.y -= 0.2 * (1 - rest); legs(1 - rest, -0.75, 1.15, 0.25, 0.75); h.top.rotation.x += 0.3 * (1 - rest); h.top.rotation.y += cold + 1.1 * rest; h.top.rotation.z += cold;
        const r = mix(mix(-1.0, -2.35, up), -0.5, rest), b = mix(-0.35, -0.8, rest); arm('R', r, 0, -0.1, b); arm('L', mix(-0.9, -0.3, rest), 0.2, 0.12, -0.5); hold(k.p.hammer, 'R', r + b + 2.2, 0, 0, 0.02); if (q.gag === 'plank') look(0.45 * part(t, 2.8, 3), 0.35 * part(t, 2.8, 3)); else look(0, -0.15 * rest);
        if (k.mate) { place(at(-3.1, 2.7), y0(at(-3.1, 2.7)), k.OUT - 0.75); arm('R', -0.95 - Math.max(0, Math.sin(t * 6)) * 0.12, 0.35, 0, -0.9, k.mate); arm('L', -0.95, -0.35, 0, -0.9, k.mate); } } };

    // плывёт к новому острову, впереди уходит Спрут с огнём
    const sea = { d: 5.1, cam: () => [[...at(36.5, 4.6, 2.9)], [...at(22, -2.2, 1.2)], [...at(32, 3.4, 2.4)], [...at(17, -1.6, 1.7)]],
      cues: [[0.25, () => k.title(CONFIG.maps[id].name)], [1.5, say(q.sea, 1)], [4.55, hush]],
      start() { arrive(); if (q.end) return; k.captain(9, -7, k.OUT - 1.6); },
      run(dt) { const p = at(29 - k.t * SPEED), yaw = k.OUT + Math.PI; boat(p, Math.sin(k.t * 3.4) * 0.06, 0, yaw); row(p, yaw); if (Math.random() < dt * 12) FX.puff(p.x + Math.sin(k.OUT) * 1.7, -0.5, p.z + Math.cos(k.OUT) * 1.7, { life: 0.7, s0: 0.08, s1: 0.22, c: k.g.map.foam }); k.shut(this.d - k.t);
        if (k.boss) { const b = at(9 - k.t * 0.2, -7 - k.t * 2.4); k.boss.x = b.x; k.boss.z = b.z; k.boss.phase += dt * 5; k.thief(0.6); }
        if (q.end === 'tower') { const m = k.g.map.mark; k.fire(m.x, m.lamp + 0.8, m.z + 0.4, 1.7); } },
      pose() { rowing(k.t * 5.4); look(q.end === 'tower' ? -0.3 * part(k.t, 1, 1.5) : -0.1, 0.12); crew(at(29 - k.t * SPEED), k.OUT + Math.PI, k.p.boat.position.y - 0.06); } };

    // на морское дно лодка просто тонет
    const sink = { d: 5.4, cam: () => [[...at(2.6, -5.6, 2.3)], [...at(-4.6, 0.2, 3.4)], [...at(1.6, -4.4, 1.8)], [...at(-4.6, 0.2, 1.4)]],
      cues: [[0.1, play('bubble', { v: 1.4 })], [0.3, () => k.title(CONFIG.maps[id].name)], [1.3, play('bubble')], [2.6, () => { SOUND.play('land'); k.jolt = 0.3; const p = at(-4.6); k.g.burst(p.x, 0.2, p.z, k.g.map.dirt, 18, 5, 0.25); }], [3.05, say(q.sea, 1)], [5.0, hush]],
      start: arrive,
      run(dt) { const p = at(-4.6), f = clamp(k.t / 2.6), b = k.p.boat; b.visible = true; b.position.set(p.x, y0(p) + 0.05 + 7.5 * (1 - f) ** 1.25, p.z); b.rotation.set(Math.sin(k.t * 2.2) * 0.13 * (1 - f), k.OUT - 0.7, Math.sin(k.t * 1.7) * 0.2 * (1 - f) + 0.05); stand({ x: p.x - Math.sin(k.OUT - 0.7) * 0.28, z: p.z - Math.cos(k.OUT - 0.7) * 0.28 }, k.OUT - 0.7);
        if (Math.random() < dt * (f < 1 ? 26 : 6)) FX.puff(p.x + rnd(-1, 1), b.position.y + rnd(0.4, 1.4), p.z + rnd(-1, 1), { vy: 2.4, life: 1.1, s0: 0.05, s1: 0.13, c: '#c8f8ff' }); k.shut(this.d - k.t); },
      pose() { const f = clamp(k.t / 2.6), y = k.p.boat.position.y - 0.06; k.bare(); k.g.hero.g.position.y = y; sit(1.2, -1.4); const fl = 1 - part(k.t, 2.6, 2.9); arm('L', -0.5 - 1.5 * fl, 0, 0.12 + 0.5 * fl, -0.4); arm('R', -0.5 - 1.5 * fl, 0, -0.12 - 0.5 * fl, -0.4); look(f < 1 ? -0.3 : 0.15, k.t > 2.8 ? Math.sin((k.t - 2.8) * 4) * 0.4 * (1 - part(k.t, 3.6, 4.2)) : 0); crew(at(-4.6), k.OUT - 0.7, y); } };
    function arrive() { k.g.go(id); k.home(false); k.mood(null); k.coast(q.to ?? -2.18); k.p.hammer.visible = false; for (const c of k.p.chips) c.o.visible = false; k.open(); }

    return { map: prev, shots: [repair, q.end === 'sink' ? sink : sea], begin() { if (prev === 'island') k.g.lamp(false); k.home(prev === 'island'); },
      light: () => ({ hemi: 1.05, at: k.shoreLight(k.g.map.night ? 14 : 5) }), song: () => k.g.map.id, soft: () => 'rest' };
  };

  // Финал. Спрут отдаёт огонь, и выясняется, зачем он его украл
  const finale = k => {
    const { V, clamp, part, mix, rnd, at, stand, look, arm, sit, legs, hold, boat, paddle, say, hush, play, place, tentacle, fire } = k, FRONT = 5.2;
    const side = (o, s) => at(o, s), yawIn = () => k.OUT + Math.PI;
    const sad = (o, lean) => { const b = k.boss, p = at(o, 0), shiver = Math.sin(k.time * 48) * 0.03; Object.assign(b, { x: p.x + shiver, z: p.z, yaw: yawIn(), state: 'stun', move: '' }); if (b.pose) b.pose.lean = lean; };
    // щупальце Спрута тянется к берегу; возвращает место, где у него кончик
    const reach = (o, s, y, wrap = 0.42) => { const e = at(o, s, y); tentacle(at(FRONT + 0.6, s * 0.9 + 1.4, -2), at(FRONT + 0.2, s + 2, 1.8), at(mix(FRONT, o, 0.55), s + 0.8, y + 1.5), e, { wrap, turn: 5, r0: 0.5, r1: 0.12, tilt: 0.35 }); return e; };
    const home = night => { k.g.go('island'); k.home(true); k.coast(-2.18); k.mood(night ? k.NIGHT : null); k.g.lamp(!night); };
    const friend = (p, yaw) => { if (k.mate) place(p, k.g.ground(p.x, p.z), yaw); };
    return { map: 'dark', shots: [
      { // «Отдавай»
        d: 4.2, cam: () => [[...at(-7.4, 2.9, 2.5)], [...at(3, -0.7, 1.9)], [...at(-6.6, 2.5, 2.4)], [...at(3, -0.6, 1.9)]], cues: [[0.5, say('Отдавай. Пошутили, и хватит', 1)], [2.6, play('roar-captain', { v: 0.45, rate: 1.5 })], [3.6, hush]],
        start() { k.invite(); k.captain(FRONT, 0, yawIn()); }, run() { sad(FRONT, 0.2); const e = reach(mix(2.6, -0.9, part(k.t, 1.8, 3.4)), -0.5, mix(3, 1.9, part(k.t, 1.8, 3.4))); fire(e.x, e.y + 0.25, e.z, 0.75); stand(at(-3), k.OUT); friend(at(-3.8, -1.9), k.OUT + 0.2); },
        pose() { k.bare(); const t = k.t, w = part(t, 0.2, 0.6), take = part(t, 2.6, 3.4); arm('R', mix(-0.2, -1.45, w), 0, -0.1, -0.15); arm('L', mix(-0.15, -1.35, take), 0, 0.12, -0.3); if (take === 0) k.g.hero.j.armR.rotation.x += Math.sin(t * 9) * 0.08; } },
      { // без огня Спрут дрожит в темноте
        d: 4.7, cam: () => [[...at(-4.4, 3.6, 1.9)], [...at(FRONT, 0.2, 1.75)], [...at(-3.4, 3.1, 1.8)], [...at(FRONT, 0.1, 1.7)]], cues: [[0.2, play('roar-captain', { v: 0.4, rate: 1.9 })], [1.1, say('Погоди. Ты что, темноты боишься?', -1)], [4.3, hush]],
        run() { const nod = part(k.t, 3, 3.2) * (1 - part(k.t, 4.2, 4.5)); sad(FRONT, 0.24 + nod * 0.24 * (1 - Math.cos((k.t - 3) * 11)) / 2 * 1.6); stand(at(-2.6, 0.9), k.OUT); k.dim = 1; }, pose() { k.bare(); arm('L', -1.3, -0.3, 0.1, -0.7); arm('R', -0.3, 0, -0.12, -0.4); hold(k.p.hammer, 'R'); k.p.hammer.visible = false; if (k.mate) k.mate.g.visible = false; } },
      { // фонарик
        d: 4.3, cam: () => [[...at(-6.4, 3.4, 2.3)], [...at(1.6, -0.6, 1.9)], [...at(-6, 3.1, 2.3)], [...at(2.2, -0.5, 2.1)]], cues: [[0.35, say('Держи фонарик. И больше не балуй', 1)], [1.7, play('gift')], [2.3, play('roar-captain', { v: 0.6, rate: 1.7 })], [3.8, hush]],
        run() { const q = part(k.t, 1.8, 2.7), joy = part(k.t, 2.3, 2.6); sad(FRONT, 0.24 * (1 - joy)); if (joy) { k.boss.state = 'go'; k.boss.phase += 0.2; } stand(at(-3), k.OUT); friend(at(-3.8, -1.9), k.OUT + 0.2); const e = reach(mix(-1.5, 2.4, q), -0.5, mix(1.6, 3.4 + Math.sin(k.t * 9) * 0.25, q)); k.lantern(e.x, e.y - 0.35, e.z); const f = at(-3.5, 0.95, 0.75); fire(f.x, f.y, f.z, 0.55); k.glow = [e.x, e.y, e.z, '#ffb060', 30]; },
        pose() { k.bare(); const q = part(k.t, 1.8, 2.3); arm('R', mix(-1.45, -0.2, q), 0, -0.1, -0.15); arm('L', -0.2, 0, 0.12, -0.3); } },
      { // домой: Спрут толкает лодку
        d: 4.4, cam: () => [[...at(6, -7, 2.3)], [...at(21, 0.2, 1.9)], [...at(3.4, -6, 2.2)], [...at(11, 0, 1.7)]], cues: [[0.3, play('whoosh')], [0.9, say('Вот это мотор!', 1)], [3.7, hush]],
        start() { home(true); k.captain(30, 0, yawIn()); k.open(); },
        run(dt) { const o = 24 - k.t * 3.6, p = at(o), y = yawIn(), b = at(o + 3.9); boat(p, Math.sin(k.t * 7) * 0.05, -0.06, y); stand({ x: p.x - Math.sin(y) * 0.28, z: p.z - Math.cos(y) * 0.28 }, y); Object.assign(k.boss, { x: b.x, z: b.z, yaw: y, state: 'go' }); k.boss.phase += dt * 8;
          for (const s of [-1, 1]) if (Math.random() < dt * 30) { const w = at(o - 1, s * 1.1); FX.puff(w.x, -0.4, w.z, { vx: rnd(-1, 1), vy: rnd(1, 3), vz: rnd(-1, 1), life: 0.6, s0: 0.1, s1: 0.3, c: '#dcecf6' }); }
          const f = at(o - 1.15, 0, 0.55); const l = at(o + 4.4, -2.3, 4.3 + Math.sin(k.t * 6) * 0.3); tentacle(at(o + 4.6, -1.6, -2), at(o + 4.8, -3.2, 0.6), at(o + 4.8, -3.2, 3.4), l, { wrap: 0.42, turn: 5, r0: 0.5, r1: 0.12, tilt: 0.35 }); k.lantern(f.x, f.y + 0.15, f.z); fire(l.x, l.y + 0.3, l.z, 0.9); k.shut(this.d - k.t); },
        pose() { k.bare(); k.p.oar.visible = false; k.g.hero.g.position.y = k.p.boat.position.y - 0.06; sit(1.2, -1.4); const w = Math.sin(k.t * 12) * 0.1; arm('L', -2.7 + w, 0, 0.35, -0.2); arm('R', -2.7 - w, 0, -0.35, -0.2); if (k.mate) { const o = 24 - k.t * 3.6, y = yawIn(); place(at(o + 1.05), k.p.boat.position.y - 0.06, y); sit(1.2, -1.4, 0.16, k.mate); arm('L', -1, 0, 0.5, -0.2, k.mate); arm('R', -1, 0, -0.5, -0.2, k.mate); } } },
      { // маяк снова горит
        d: 5.2, cam: () => [[4.2, 2.2, -12.5], [-6.4, 7.6, -29], [3.6, 2.5, -9.4], [-5.6, 6.8, -29]], cues: [[0.2, play('whoosh')], [LIT, () => { k.mood(null); k.g.lamp(true); k.bolt = 1; k.jolt = 0.25; SOUND.play('record'); k.g.burst(k.LAMP.x, k.LAMP.y, k.LAMP.z + 1, '#ffe9a8', 40, 9, 0.22); k.title('Маяк снова горит!'); }], [5, () => { document.getElementById('introTitle').hidden = true; }]],
        start() { k.boss = null; k.g.S.foes = []; k.p.boat.visible = false; k.open(); }, run() { k.grab(Math.max(0, 2.35 + (LIT - k.t) * (k.t < LIT ? 0.85 : 1))); stand(k.PORCH, 0.42); }, pose() { k.tea(2, 1); if (k.mate) k.mate.g.visible = false; } },
      { // чай на двоих
        d: 5.2, cam: () => [[1.9, 1.95, -15.2], [-1.1, 1.8, -21.5], [1.5, 1.85, -16], [-1.1, 1.8, -21.5]], cues: [[0.6, say('Сорок лет и один день. И ни одного происшествия', 1)], [4.8, hush]], run() { guest(); }, pose: drink },
      { // а зомби-то остались
        d: 3.9, cam: () => [[1.5, 1.85, -16], [-1.1, 1.7, -21.5], [2, 1.9, -15.2], [-0.9, 1.6, -21.5]], cues: [[0.15, play('moan-walker')], [0.9, play('moan-walker', { rate: 0.85 })], [1.3, say('Эх, опять чай остынет', 1)], [3.4, hush]],
        start() { const f = k.g.spawn('walker', 2.9, -21.7); Object.assign(f, { born: 0, yaw: -0.35 }); this.z = f; }, run(dt) { guest(); this.z.born += dt * 0.8; this.z.phase += dt * 2; k.shut(this.d - k.t); }, pose() { drink(); look(-0.05, 0.3 * part(k.t, 0.3, 0.7)); } },
    ],
      begin() { k.home(false); }, light: () => { const n = k.n; return n < 3 ? { hemi: n === 1 ? 0.75 : 0.95, sun: n === 1 ? 0.7 : 0.9, at: k.shoreLight(n === 1 ? 9 : 14) } : n === 3 ? { hemi: 1.3, sun: 1.5, at: k.shoreLight(20) } : k.n > 4 ? {} : { at: k.porchLight() }; },
      pose() { if (k.n > 3) { k.lantern(undefined, undefined, undefined, k.n > 4 ? 0.15 : 0.55); } if (k.n < 2) k.p.lantern.visible = k.p.cage.visible = false; else k.p.lantern.visible = k.p.cage.visible = true; }, tall: () => k.n > 3 ? 1.95 : 2.05,
      song: () => k.n < 2 ? '' : k.n === 3 ? 'island' : 'menu', soft: () => k.n === 2 ? 'rest' : 'full' };
    // щупальце с красной кружкой тянется к столику
    function guest() { stand(k.PORCH, 0.42); const u = Math.max(0, Math.sin(k.time * 1.6)) * 0.25, e = V(-2.5, 1.35 + u, -19.7), c = k.p.cup; tentacle(V(-15, -3, -36), V(-14, 3.5, -27), V(-6, 1.2, -20.4), e, { wrap: 0.3, turn: 6, r0: 0.6, r1: 0.1, tilt: 0.3, split: 0.7 }); c.visible = true; c.position.set(e.x, e.y + 0.3, e.z); c.rotation.set(0, 0, u * 0.6); if (Math.random() < 0.1) FX.puff(e.x, e.y + 0.35, e.z, { vy: 0.5, life: 0.8, s0: 0.03, s1: 0.08, c: '#e8eef4' }); }
    function drink() { k.tea(1, 4); if (k.mate) { place({ x: 1.0, z: -22.9 }, 0, -0.15); arm('R', -1.1, 0.3, 0, -0.9, k.mate); } }
  };
  const LIT = 1.9; // в какую секунду кадра зажигается маяк
  for (const id in TRIPS) INTRO.add(id, voyage(id, TRIPS[id]));
  INTRO.add('end', finale);
}
