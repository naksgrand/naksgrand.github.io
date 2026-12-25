// Приёмы и позы боссов, у которых в config.js записан look. Первые четыре босса (краб, боцман, медуза, спрут) устроены в game.js.
// Приём собирают из готовых видов (dash, leap, toss…), меняя числа. Модели летящих предметов лежат рядом с моделями боссов (MODELS.props).
// Правило для любого нового приёма: место удара заранее отмечено красным, после тяжёлого удара босс ненадолго открыт (open).
const BRAWL = (() => {
  const T = THREE, TAU = Math.PI * 2, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let g, S; // g: то, что даёт game.js (см. link), S: состояние боя
  const by = (f, a, b) => f.rage ? b ?? a : a, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sees = f => Math.atan2(S.x - f.x, S.z - f.z);
  const lead = q => ({ x: S.x + S.vx * q, z: S.z + S.vz * q });
  const inside = p => { const l = Math.hypot(p.x, p.z), m = g.shore(Math.atan2(p.z, p.x)) * 0.86; if (l > m) { p.x *= m / l; p.z *= m / l; } return p; };

  // ---------- что босс оставляет на поле ----------
  // Лужа: огонь и яд ранят, лёд, паутина и смола держат за ноги
  const POOL = { fire: { c: '#ff6a1c', dmg: 15, bit: '#ffb52e' }, poison: { c: '#8fe03c', dmg: 12, bit: '#c8ff6a' }, dark: { c: '#8a4cff', dmg: 15, bit: '#c49cff' }, zap: { c: '#5fd8ff', dmg: 15, bit: '#e8fbff' }, ice: { c: '#9fe4ff', slow: 0.6, bit: '#ffffff' }, web: { c: '#e8e4f4', slow: 0.5, bit: '#ffffff' }, tar: { c: '#2a2430', slow: 0.55, bit: '#4a4152' }, mud: { c: '#6b4a2c', slow: 0.55, bit: '#8f6a44' }, honey: { c: '#ff9ac8', slow: 0.55, bit: '#ffd0e6' } };
  const pool = (x, z, kind, r = 1.8, life = 5) => { if (S.pools.length > 22) S.pools.shift(); S.pools.push({ x, z, r, life, t: 0, kind, ...POOL[kind] }); };
  const puddle = (kind, r, life) => p => pool(p.x, p.z, kind, r, life);

  // удар по месту: kind toss летит от босса дугой, drop падает с неба, spike вылезает из земли, slam просто удар
  const blow = (kind, x, z, r, time, dmg, o = {}, f) => Object.assign(g.strike(x, z, r, time, dmg, kind, f), o);
  const shot = (f, a, sp, o = {}) => { const q = { x: f.x + Math.sin(a) * f.c.radius * 0.9, z: f.z + Math.cos(a) * f.c.radius * 0.9, a, dx: Math.sin(a), dz: Math.cos(a), sp, t: 0, c: f.c.orb || '#ffb52e', life: 4, by: f, ...o }; if (S.orbs.length < 110) S.orbs.push(q); return q; };

  // ---------- виды приёмов ----------
  const P = { // позы: [левая рука, правая рука, наклон]; w: замах, a: сам приём
    throw: { w: [-0.7, -3.0, -0.28], a: [-0.4, -0.9, 0.32] }, both: { w: [-2.9, -2.9, -0.3], a: [-0.9, -0.9, 0.4] }, dash: { w: [-0.4, -0.4, -0.28], a: [-1.5, -1.5, 0.5] }, call: { w: [-2.7, -2.7, -0.2], a: [-2.9, -2.9, -0.12] }, cast: { w: [-1.4, -2.8, -0.1], a: [-1.5, -1.6, 0.12] }, wide: { w: [-1.5, -1.5, -0.12], a: [-1.5, -1.5, 0] }, low: { w: [-0.6, -0.6, 0.35], a: [-0.2, -0.2, 0.1] },
  };
  const F = {
    // рывок по прямой; trail: след из луж; again: сколько рывков подряд ещё
    dash: ({ wind = 0.85, act = 0.62, sp = 18, trail, r = 1.5, life = 3.5, again = 0, rage = again, open = 1, w = 1, dust = '#d9c48c', pose = P.dash, snd = 'bellow', on, end } = {}) => ({ wind, act, open, lock: true, again, rage, pose,
      begin(f, t) { S.lanes.push({ x: f.x, z: f.z, a: f.a, len: sp * act + 2, w: f.c.radius * 2 * w, time: t, t: 0 }); }, go(f) { f.state = 'charge'; f.tick = 0; g.sound(snd); on?.(f); }, end,
      run(f, d, dt) { g.jolt(0.18); g.burst(f.x, 0.1, f.z, dust, 1, 4, 0.3); if (trail && (f.tick -= dt) < 0) { f.tick = 0.13; pool(f.x, f.z, trail, r, life); } return sp; } }),
    // прыжки: место приземления отмечено; after: что остаётся; n: сколько прыжков
    leap: ({ wind = 0.55, n = 1, rage = n, r = 3, time = 0.8, dmg = 30, high = 5, far = 11, after, open = 0.9, pose = P.both, snd } = {}) => ({ wind, act: 99, open, pose, free: true, begin(f) { f.hops = by(f, n, rage); f.jump = null; if (snd) g.sound(snd); },
      run(f, d, dt) { let j = f.jump; if (!j) { if (f.hops-- <= 0) { f.t = -1; return 0; } const p = lead(time * 0.45), dx = p.x - f.x, dz = p.z - f.z, l = Math.hypot(dx, dz) || 1, m = Math.min(l, far), q = inside({ x: f.x + dx / l * m, z: f.z + dz / l * m }); j = f.jump = { x0: f.x, z0: f.z, x: q.x, z: q.z, t: 0 }; blow('slam', q.x, q.z, r, time, dmg, { after: p => after?.(p, f) }); f.a = Math.atan2(dx, dz); g.sound('whoosh'); }
        j.t += dt; const k = Math.min(1, j.t / time); f.x = j.x0 + (j.x - j.x0) * k; f.z = j.z0 + (j.z - j.z0) * k; f.y = high * 4 * k * (1 - k); f.air = k > 0.12 && k < 0.9; if (j.t > time + 0.22) f.jump = null; return 0; }, end(f) { f.y = 0; f.air = false; } }),
    // бросок предметов дугой вокруг героя; first точно в него
    toss: ({ wind = 0.6, n = 5, rage = n + 2, r = 2, flight = 1.15, dmg = 30, model = 'rock', gap = 0.1, spread = 5.5, after, snd = 'boom', open, pose = P.throw, size = 1 } = {}) => ({ wind, act: 0.4 + gap * n, open, pose, go(f) { const m = by(f, n, rage); for (let i = 0; i < m; i++) g.later(i * gap, () => { const a = i * 2.4 + rnd(0.5), q = i ? rnd(2.3, spread) : 0; blow('toss', S.x + Math.cos(a) * q, S.z + Math.sin(a) * q, r, flight, dmg, { model, after, snd, size }, f); if (!(i % 2)) g.sound('whoosh'); }); } }),
    // падает с неба по следам героя
    rain: ({ wind = 0.6, n = 7, rage = n + 3, r = 1.8, time = 1, dmg = 30, model = 'rock', gap = 0.2, spread = 3, after, snd = 'boom', open, pose = P.call, size = 1 } = {}) => ({ wind, act: 0.3 + gap * n, open, pose, go(f) { const m = by(f, n, rage); for (let i = 0; i < m; i++) g.later(i * gap, () => { const q = lead(i % 2 ? 0.5 : 0), j = i % 3 ? spread : 0; blow('drop', q.x + rnd(-j, j), q.z + rnd(-j, j), r, time, dmg, { model, after, snd, size }); }); } }),
    // шипы бегут по земле от босса; lines: сколько дорожек, spread: угол между ними
    crack: ({ wind = 0.7, lines = 1, rage = lines + 2, spread = 0.5, n = 8, gap = 1.7, r = 1.3, step = 0.09, time = 0.55, dmg = 30, model = 'spike', open = 0.8, pose = P.both, after, all } = {}) => ({ wind, act: 0.4 + n * step, open, lock: true, pose, go(f) { g.sound('boom'); g.jolt(0.5); const m = by(f, lines, rage), turn = f.a; for (let l = 0; l < m; l++) { const a = turn + (all ? l / m * TAU : (l - (m - 1) / 2) * spread); for (let i = 1; i <= n; i++) { const q = f.c.radius * 0.6 + i * gap, x = f.x + Math.sin(a) * q, z = f.z + Math.cos(a) * q; if (Math.hypot(x, z) > g.shore(Math.atan2(z, x)) * 0.96) break; g.later(i * step, () => blow('spike', x, z, r, time, dmg, { model, after })); } } } }),
    // веер, кольца и спираль снарядов
    fan: ({ wind = 0.55, n = 6, rage = n + 3, arc = 1.7, sp = 8, waves = 1, gap = 0.35, open, pose = P.throw, snd = 'spit', ...o } = {}) => ({ wind, act: 0.3 + gap * (waves - 1), open, pose, go(f) { const m = by(f, n, rage); for (let k = 0; k < waves; k++) g.later(k * gap, () => { const a = sees(f); for (let i = 0; i < m; i++) shot(f, a + ((i + (k % 2) * 0.5) / Math.max(1, m - 1) - 0.5) * arc, sp, o); g.sound(snd); }); } }),
    ring: ({ wind = 0.7, n = 13, waves = 2, rage = waves + 1, gap = 0.5, sp = 6.5, open, pose = P.wide, snd = 'spit', ...o } = {}) => ({ wind, act: 0.3 + gap * waves, open, pose, go(f) { for (let k = 0; k < by(f, waves, rage); k++) g.later(k * gap, () => { for (let i = 0; i < n; i++) shot(f, (i + k * 0.5) / n * TAU, sp, { ...o, curl: (o.curl || 0) * (k % 2 ? -1 : 1) }); g.sound(snd); }); } }),
    spiral: ({ wind = 0.7, arms = 2, rage = arms + 1, time = 2.4, every = 0.13, turn = 1.9, sp = 6, open = 0.7, spin = 0, walk = 0, pose = P.wide, ...o } = {}) => ({ wind, act: time, open, pose, spin, begin(f) { f.tick = 0; f.coil = rnd(TAU); f.way = rnd() < 0.5 ? -1 : 1; }, run(f, d, dt) { f.coil += turn * f.way * dt; if ((f.tick -= dt) < 0) { f.tick = every; const m = by(f, arms, rage); for (let i = 0; i < m; i++) shot(f, f.coil + i / m * TAU, sp, o); if (rnd() < 0.4) g.sound('spit'); } return walk; } }),
    // медленные снаряды, которые сами поворачивают за героем (turn: рад/с), и бумеранги, которые возвращаются к боссу
    seek: ({ wind = 0.6, n = 4, rage = n + 2, sp = 5, turn = 1.5, life = 5, arc = 2.6, open, pose = P.call, snd = 'spit', ...o } = {}) => ({ wind, act: 0.4, open, pose, go(f) { const m = by(f, n, rage), a = sees(f); for (let i = 0; i < m; i++) shot(f, a + (i / Math.max(1, m - 1) - 0.5) * arc, sp * rnd(0.85, 1.15), { turn, life, ...o }); g.sound(snd); } }),
    boomer: ({ wind = 0.65, n = 1, rage = n + 2, arc = 1.1, sp = 12, back = 0.8, r = 0.95, open = 0.5, pose = P.throw, ...o } = {}) => ({ wind, act: 1.5, open, pose, go(f) { const m = by(f, n, rage), a = sees(f); for (let i = 0; i < m; i++) shot(f, a + (m > 1 ? (i / (m - 1) - 0.5) * arc : 0), sp, { back, r, life: 3.4, whirl: 14, ...o }); g.sound('whoosh'); } }),
    // стена снарядов с проходом
    wall: ({ wind = 0.8, n = 13, gap = 1.6, hole = 3, sp = 6.5, waves = 1, rage = waves + 1, every = 0.95, open = 0.6, pose = P.both, snd = 'splat', ...o } = {}) => ({ wind, act: 0.3 + every * waves, open, lock: true, pose, go(f) { for (let k = 0; k < by(f, waves, rage); k++) g.later(k * every, () => { const a = sees(f), free = Math.floor(rnd(2, n - hole - 1)); for (let i = 0; i < n; i++) if (i < free || i >= free + hole) { const w = (i - (n - 1) / 2) * gap; shot(f, a, sp, { x: f.x + Math.cos(a) * w + Math.sin(a), z: f.z - Math.sin(a) * w + Math.cos(a), life: 5, ...o }); } g.sound(snd); g.jolt(0.3); }); } }),
    // несколько ударов полосами; pull: крюк, который тащит к боссу
    lanes: ({ wind = 0.85, n = 1, rage = n, spread = 0.5, len = 11, w = 1.8, dmg = 30, act = 0.35, open = 0.8, max = 11, pose = P.throw, all, pull, model, color = '#b9bfd0', dust = '#7a5a38', snd = 'boom' } = {}) => ({ wind, act, open, max, lock: true, pose,
      begin(f, t) { const m = by(f, n, rage); f.cuts = Array.from({ length: m }, (_, i) => f.a + (all ? i / m * TAU : (i - (m - 1) / 2) * spread)); for (const a of f.cuts) S.lanes.push({ x: f.x, z: f.z, a, len, w, time: t, t: 0, dmg, pull: pull && f }); },
      go(f) { g.sound(snd); g.jolt(0.5); for (const a of f.cuts) { if (pull || model) S.lashes.push({ x: f.x, z: f.z, a, len, t: 0, c: color, model }); else for (let i = 2; i < len; i += 1.4) g.burst(f.x + Math.sin(a) * i, 0.2, f.z + Math.cos(a) * i, dust, 3, 6, 0.28); } } }),
    // вертится и идёт на героя; pull тянет к себе
    spin: ({ wind = 0.8, act = 2, r = 4, dmg = 30, sp = 4.2, rage = sp + 1, open = 1, max = 9, pull = 0, rate = 17, shots, pose = P.wide } = {}) => ({ wind, act, open, max, spin: rate, zone: r, pose, begin(f) { f.tick = 0; }, run(f, d, dt) { if (d < r) g.hurt(f.x, f.z, dmg); else if (pull && d < 13) drag(f, pull, dt); if (rnd() < 0.5) g.burst(f.x, 0.2, f.z, '#d9c48c', 1, 6, 0.2); if (shots && (f.tick -= dt) < 0) { f.tick = shots.every; shot(f, rnd(TAU), shots.sp || 6, shots); } if (rnd() < dt * 5) g.sound('whoosh'); return by(f, sp, rage); } }),
    // вращающийся луч: n лучей, sweep рад/с
    beam: ({ wind = 1, act = 3, n = 1, rage = n + 1, sweep = 0.75, len = 17, w = 0.9, dmg = 25, c = '#fff0a0', open = 1, aim = 0.9, pose = P.cast } = {}) => ({ wind, act, open, lock: true, pose, free: true, begin(f, t) { const m = by(f, n, rage), way = rnd() < 0.5 ? -1 : 1; S.beams.push({ f, a: f.a - way * aim, n: m, way, sweep, len, w, dmg, c, warm: t, t: 0, time: act }); }, go() { g.sound('charge'); }, run(f) { const b = S.beams.find(q => q.f === f); if (b) f.a = b.a; return 0; } }),
    // ветер: push > 0 сдувает, < 0 тянет к боссу; заодно летят снаряды
    gust: ({ wind = 0.8, act = 2.4, push = 4, open = 0.8, c = '#dff4ff', every = 0.28, sp = 8, arc = 1.5, core, pose = P.both, ...o } = {}) => ({ wind, act, open, pose, begin(f) { f.tick = 0; if (core) S.lanes.length; }, run(f, d, dt) { drag(f, -push, dt); if (rnd() < dt * 60) { const a = sees(f) + rnd(-0.8, 0.8), q = push > 0 ? rnd(1, 5) : rnd(8, 14); S.bits.length < 380 && S.bits.push({ x: f.x + Math.sin(a) * q, y: rnd(0.4, 2.4), z: f.z + Math.cos(a) * q, vx: Math.sin(a) * push * 4, vy: 3, vz: Math.cos(a) * push * 4, s: 0.14, r: 0, life: 0.5, c: new T.Color(c) }); } if (every && (f.tick -= dt) < 0) { f.tick = by(f, every, every * 0.7); shot(f, sees(f) + rnd(-arc / 2, arc / 2), sp, o); } if (rnd() < dt * 3) g.sound('whoosh'); return 0; } }),
    // кольцо ударов вокруг героя с одним выходом, потом удар в середину
    cage: ({ wind = 0.6, n = 11, hole = 3, q = 4.6, r = 1.35, time = 0.95, dmg = 30, model = 'spike', kind = 'spike', after, open = 0.6, core = 2.2, pose = P.call, snd = 'boom' } = {}) => ({ wind, act: time + 1, open, pose, go(f) { const x = S.x, z = S.z, o = rnd(TAU); for (let i = 0; i < n - hole; i++) { const a = o + i / n * TAU; blow(kind, x + Math.sin(a) * q, z + Math.cos(a) * q, r, time, dmg, { model, after, snd }); } if (core) g.later(time * 0.8, () => blow(kind, x, z, core, time, dmg, { model, snd, size: 1.5 })); if (f.rage) g.later(time + 0.3, () => { const p = lead(0.4); blow(kind, p.x, p.z, core || r, time * 0.9, dmg, { model, snd, size: 1.5 }); }); } }),
    summon: ({ wind = 0.7, crew = { walker: 5 }, more = 2, pose = P.call } = {}) => ({ wind, act: 0.3, pose, go(f) { let first = true; for (const k in crew) { g.minions(f, k, crew[k] + (f.rage && first ? more : 0)); first = false; } g.sound('', f); } }),
    // уходит под землю и вылезает под героем
    burrow: ({ wind = 0.6, time = 1.9, sp = 9.5, r = 3.2, up = 0.75, dmg = 30, after, dirt = '#7a5a38', open = 1, pose = P.low, shots } = {}) => ({ wind, act: 99, open, pose, free: true, sink: true, begin(f) { f.dig = 0; f.up = null; g.sound('boom'); }, run(f, d, dt) { f.dig += dt; if (!f.up) { f.gone = true; if (rnd() < dt * 45) { g.burst(f.x + rnd(-0.8, 0.8), 0.1, f.z + rnd(-0.8, 0.8), dirt, 2, 5, 0.3); g.jolt(0.1); } if (f.dig > time || (f.dig > 0.7 && d < 1.2)) { const q = lead(up * 0.4); inside(q); f.up = { x: q.x, z: q.z, t: 0 }; f.x = q.x; f.z = q.z; blow('slam', q.x, q.z, r, up, dmg, { after: p => { after?.(p, f); if (shots) for (let i = 0; i < shots.n; i++) shot(f, i / shots.n * TAU, shots.sp || 6.5, shots); } }); return 0; } f.a = sees(f); return sp; }
        f.up.t += dt; f.y = -6 * (1 - clamp((f.up.t - up + 0.12) / 0.14, 0, 1)); if (f.up.t > up) { f.gone = false; f.y = 0; f.t = -1; g.burst(f.x, 0.3, f.z, dirt, 26, 9, 0.4); } return 0; }, end(f) { f.gone = false; f.y = 0; } }),
    // исчезает и появляется в другом месте; on: что делает, появившись
    blink: ({ wind = 0.45, n = 1, rage = n + 1, away = 7, c = '#8a4cff', on, open = 0.5, pose = P.cast } = {}) => ({ wind, act: 0.45, again: n - 1, rage: rage - 1, open, pose, go(f) { g.burst(f.x, 1.6, f.z, c, 22, 6, 0.3); f.gone = true; f.y = -9; g.sound('whoosh'); const a = rnd(TAU), q = inside({ x: S.x + Math.sin(a) * away, z: S.z + Math.cos(a) * away }); g.later(0.3, () => { if (f.hp <= 0) return; f.x = q.x; f.z = q.z; f.y = 0; f.gone = false; f.yaw = f.a = sees(f); g.burst(f.x, 1.6, f.z, c, 22, 6, 0.3); on?.(f); }); }, end(f) { f.gone = false; f.y = 0; } }),
    // двойники: слабые копии, которые умеют только часть приёмов
    twins: ({ wind = 0.7, n = 2, moves = [], hp = 0.05, c = '#8a4cff', pose = P.call } = {}) => ({ wind, act: 0.4, pose, go(f) { const have = S.foes.filter(q => q.fake).length; for (let i = have; i < n; i++) { const a = f.yaw + (i % 2 ? 1.6 : -1.6), q = inside({ x: f.x + Math.sin(a) * 4.5, z: f.z + Math.cos(a) * 4.5 }), t = g.spawn(f.type, q.x, q.z); Object.assign(t, { fake: true, free: true, moves, hp: Math.max(3, f.max * hp), born: 1, t: 1.2 + i * 0.7 }); t.max = t.hp; g.burst(q.x, 1.6, q.z, c, 18, 6, 0.3); } g.sound('', f); } }),
    // прячется в панцирь: пули почти не ранят; bounce: катится и отскакивает от берега
    shell: ({ wind = 0.7, act = 3, sp = 11, dmg = 30, open = 1.5, rate = 20, shots, guard = true, pose = P.low } = {}) => ({ wind, act, open, lock: true, pose, spin: rate, free: true, guard, begin(f, t) { f.tick = 0; S.lanes.push({ x: f.x, z: f.z, a: f.a, len: 13, w: f.c.radius * 2, time: t, t: 0 }); }, go(f) { f.state = 'charge'; }, run(f, d, dt) { if (Math.hypot(f.x, f.z) > g.shore(Math.atan2(f.z, f.x)) * 0.86 && Math.sin(f.a) * f.x + Math.cos(f.a) * f.z > 0 || g.walls.some(o => dist(o, f) < o.r + f.c.radius + 0.2 && Math.sin(f.a) * (o.x - f.x) + Math.cos(f.a) * (o.z - f.z) > 0)) { f.a = sees(f) + rnd(-0.25, 0.25); g.jolt(0.4); g.sound('clang', f); if (shots) for (let i = 0; i < shots.n; i++) shot(f, i / shots.n * TAU, shots.sp || 6, shots); } g.burst(f.x, 0.1, f.z, '#d9c48c', 1, 4, 0.25); return by(f, sp, sp * 1.15); } }),
    // несколько дел сразу или свой код
    mix: (a, ...more) => ({ ...a, begin(f, t) { a.begin?.(f, t); for (const m of more) m.begin?.(f, t); }, go(f) { a.go?.(f); for (const m of more) m.go?.(f); } }),
  };
  // сдвигает героя: к боссу (k > 0) или от него
  function drag(f, k, dt) { const dx = f.x - S.x, dz = f.z - S.z, d = Math.hypot(dx, dz) || 1; if (k > 0 && d < f.c.radius + 0.8) return; S.x += dx / d * k * dt; S.z += dz / d * k * dt; }

  const MAPS = {}; // приёмы по картам: добавляют файлы bosses-*.js через BRAWL.add
  const add = moves => Object.assign(MAPS, moves(F, { P, pool, puddle, shot, blow, lead, sees, inside, rnd, TAU, by, dist, get S() { return S; }, get g() { return g; } }));

  // ---------- каждый кадр ----------
  function fresh(s) { S = s; Object.assign(S, { pools: [], beams: [], lashes: [], spikes: [], tug: null, mired: 0, mire: 1 }); }
  function resume(s) { S = s; } // бой продолжается после сценки: приёмы снова работают с ним, а не с состоянием сценки
  function clean() { S.pools = []; S.beams = []; S.lashes = []; S.tug = null; }
  function step(dt) {
    S.mired -= dt; if (S.mired <= 0) S.mire = 1;
    S.pools = S.pools.filter(p => { p.t += dt; if (p.t > 0.35 && p.t < p.life - 0.3 && Math.hypot(p.x - S.x, p.z - S.z) < p.r) { if (p.dmg) g.hurt(p.x, p.z, p.dmg); if (p.slow) { S.mired = 0.12; S.mire = p.slow; } } if (rnd() < dt * 3) g.burst(p.x + rnd(-1, 1) * p.r * 0.6, 0.1, p.z + rnd(-1, 1) * p.r * 0.6, p.bit, 1, 3, 0.13); return p.t < p.life; });
    S.beams = S.beams.filter(b => { if (b.f.hp <= 0) return false; b.t += dt; if (b.t < b.warm) return true; if (b.t > b.warm + b.time) return false; b.a += b.sweep * b.way * dt * (b.f.rage && b.n < 3 ? 1.1 : 1); const dx = S.x - b.f.x, dz = S.z - b.f.z;
      for (let i = 0; i < b.n; i++) { const a = b.a + i / b.n * TAU, q = dx * Math.sin(a) + dz * Math.cos(a), w = dx * Math.cos(a) - dz * Math.sin(a); if (q > 0 && q < b.len && Math.abs(w) < b.w / 2 + 0.25) g.hurt(b.f.x, b.f.z, b.dmg); } return true; });
    S.lashes = S.lashes.filter(l => (l.t += dt) < 0.45); S.spikes = S.spikes.filter(q => (q.t += dt) < 0.95);
    if (S.tug) { const q = S.tug; q.t -= dt; drag(q.f, 17, dt); if (q.t < 0 || q.f.hp <= 0 || dist(q.f, S) < q.f.c.radius + 1.3) S.tug = null; }
  }
  const caught = l => { if (l.pull) S.tug = { f: l.pull, t: 0.5 }; }; // крюк зацепил героя
  function fly(o, dt) { // путь необычных снарядов
    if (o.turn && o.t < (o.hunt || o.life - 1)) o.a += clamp(g.angDiff(Math.atan2(S.x - o.x, S.z - o.z), o.a), -o.turn * dt, o.turn * dt);
    if (o.curl) o.a += o.curl * dt * Math.max(0, 1 - o.t / 2.5);
    if (o.back && o.t > o.back) { const f = o.by; o.a = Math.atan2(f.x - o.x, f.z - o.z); if (dist(o, f) < 1.4 || f.hp <= 0) o.t = 99; }
    if (o.wave) { const w = Math.cos(o.t * 6) * o.wave * dt * 6; o.x += Math.cos(o.a) * w; o.z -= Math.sin(o.a) * w; }
    o.dx = Math.sin(o.a); o.dz = Math.cos(o.a);
  }
  const spill = o => pool(S.x, S.z, ...o.pool);
  // удар по отметке новых видов; возвращает true, если вид свой
  function land(p) {
    const own = p.kind === 'toss' || p.kind === 'drop' || p.kind === 'spike';
    if (p.kind === 'spike') { S.spikes.push({ x: p.x, z: p.z, t: 0, a: rnd(TAU), model: p.model, k: p.r / 1.3 }); g.burst(p.x, 0.2, p.z, '#cfd6dc', 5, 5, 0.2); g.sound('splat', p); }
    else if (own) { g.burst(p.x, 0.4, p.z, MODELS.props[p.model]?.c || '#7a5a38', 14, 6, 0.24); if (p.snd === 'boom') { g.S.blasts.push({ x: p.x, z: p.z, r: p.r, t: 0 }); } else g.FX.dust(p.x, p.z, '#cfc4b0', 3, 1.4); g.sound(p.snd || 'splat', p); }
    p.after?.(p); return own;
  }

  // ---------- рисование ----------
  const M = new T.Matrix4(), J = new T.Matrix4(), col = new T.Color(), one = new T.Vector3(1, 1, 1), SC = new T.Vector3(), rigs = {}; let discs, bars;
  function link(api) { g = api; const flat = (geo, k, n) => g.newPool(geo, new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: k, depthWrite: false }), n, false); discs = flat(new T.CircleGeometry(1, 22).rotateX(-Math.PI / 2), 0.42, 60); bars = flat(new T.BoxGeometry(1, 1, 1).translate(0, 0, 0.5), 0.8, 40); Object.assign(api.MOVES, MAPS); }
  // модель летящего предмета; пул создаётся, когда предмет понадобился впервые
  const props = k => rigs[k] ||= (() => { const d = MODELS.props[k] || MODELS.props.rock, geo = MODELS.kit.merge(d.parts()); return Object.assign(g.newPool(geo, g.mat, 48, true), { d }); })();
  const put = (k, x, y, z, rx, ry, rz, s) => { const o = props(k); g.place(M, x, y, z, rx, ry, rz, s); col.setRGB(1.25, 1.25, 1.25); g.push(o, M, col); };
  function draw(warn) {
    for (const k in rigs) rigs[k].count = 0; discs.count = bars.count = 0; const clock = g.clock;
    for (const p of S.pools) { const k = Math.min(1, p.t * 4) * Math.min(1, (p.life - p.t) * 2), y = g.groundY(p.x, p.z) + 0.055; for (const [r, m] of [[1, 0.75], [0.66, 1.15]]) { g.place(M, p.x, y + (m > 1 ? 0.01 : 0), p.z, 0, p.x, 0, p.r * k * r * (1 + Math.sin(clock * 5 + p.x) * 0.03)); col.set(p.c).multiplyScalar(m); g.push(discs, M, col); } if (p.dmg) { warn(p.x, p.z, p.r * k, 0.01); g.FX.floor(p.x, p.z, p.r * 1.5, p.c, 0.5 * k); } }
    for (const b of S.beams) for (let i = 0; i < b.n; i++) { const a = b.a + i / b.n * TAU, on = b.t > b.warm, w = on ? b.w * (0.85 + 0.15 * Math.sin(clock * 50)) : 0.12 + 0.2 * b.t / b.warm; g.place(M, b.f.x, on ? 1.3 : 0.12, b.f.z, 0, a, 0, SC.set(w, on ? w * 0.5 : 0.04, b.len)); col.set(on ? b.c : '#e8301c'); g.push(bars, M, col);
      if (on) { g.place(M, b.f.x, 1.32, b.f.z, 0, a, 0, SC.set(w * 0.4, w * 0.55, b.len)); col.setRGB(1, 1, 1); g.push(bars, M, col); g.place(M, b.f.x, 0.09, b.f.z, 0, a, 0, SC.set(b.w + 0.3, 0.03, b.len)); col.set('#e8301c'); g.push(bars, M, col); for (let q = 3; q < b.len; q += 3.5) g.FX.floor(b.f.x + Math.sin(a) * q, b.f.z + Math.cos(a) * q, 2.4, b.c, 0.5); } }
    for (const l of S.lashes) { const k = Math.sin(Math.min(1, l.t / 0.45) * Math.PI), len = l.len * k, ex = l.x + Math.sin(l.a) * len, ez = l.z + Math.cos(l.a) * len; g.place(M, l.x, 1.2, l.z, 0, l.a, 0, SC.set(0.24, 0.2, Math.max(0.1, len))); col.set(l.c); g.push(bars, M, col); if (l.model) put(l.model, ex, 1.2, ez, 0, l.a, 0, 1.2); }
    for (const q of S.spikes) { const k = Math.min(1, q.t * 10) * Math.min(1, (0.95 - q.t) * 5); put(q.model || 'spike', q.x, g.groundY(q.x, q.z), q.z, 0, q.a, 0, SC.set(q.k, Math.max(0.02, k * q.k), q.k)); }
    for (const p of S.marks) if (p.kind === 'toss' || p.kind === 'drop') { const k = p.t / p.time, s = 1.15 * (p.size || 1); if (p.kind === 'toss') put(p.model, p.x0 + (p.x - p.x0) * k, 2.6 * (1 - k) + 20 * k * (1 - k) + 0.3, p.z0 + (p.z - p.z0) * k, clock * 5, clock * 4, 0, s); else put(p.model, p.x, 0.4 + 24 * (1 - k * k), p.z, props(p.model).d.point ? 0 : clock * 3, p.x, 0, s); }
  }
  const seal = () => { for (const k in rigs) g.done(rigs[k]); g.done(discs); g.done(bars); }; // после всех put, и снарядов тоже: пустой набор прячется
  const orb = o => { if (!o.model) return false; put(o.model, o.x, 1.05, o.z, o.whirl || o.fly ? 0 : clock2(o), o.whirl ? g.clock * o.whirl : o.a, o.fly ? Math.sin(g.clock * 14 + o.x) * 0.3 : 0, Math.min(1, 0.4 + o.t * 4) * 1.45 * (o.size || 1)); return true; };
  const clock2 = o => o.roll ? o.t * 9 : 0;

  // Поза и рисование босса. look в config.js: arm: руки в покое [левая, правая], wide: насколько разведены, gait: step шагает, many много ног, hover парит, hop прыгает, slide скользит;
  // flap: машет руками-крыльями (рад/с), elbow и knee: где сгиб и насколько, bob: качание, lean: наклон в покое, face: насколько голова следит за героем
  function pose(f, dt) {
    const c = f.c, L = c.look, id = f.type, m = f.move && g.MOVES[f.move], clock = g.clock, wind = f.state === 'wind' && m ? 1 - Math.max(0, f.t) / (f.windT || m.wind) : 0, on = (f.state === 'act' || f.state === 'charge') && m, born = Math.min(1, f.born / 1.3), s = Math.sin(f.phase * 0.8), idle = Math.sin(clock * 2.4 + (f.fake ? 1 : 0)), walk = L.gait === 'step' ? 1 : 0;
    let [aL, aR] = L.arm || [-0.3, -0.3], lean = L.lean ?? 0.06, up = 0, roll = 0, step = 0, squash = 1; aL += idle * 0.07; aR -= idle * 0.07;
    if (walk) { up = Math.abs(s) * 0.12; roll = s * 0.05; step = s * (L.stride || 0.35); aL -= s * (L.swing ?? 0.25); aR += s * (L.swing ?? 0.25); }
    if (L.gait === 'hover') { up = (L.bob ?? 0.7) + idle * 0.2; step = idle * 0.12; } if (L.gait === 'hop') { const h = Math.abs(Math.sin(f.phase * 0.55)); up = f.state === 'go' ? h * 0.9 : 0; squash = 1 + (h - 0.5) * 0.1; }
    if (m?.pose) { const q0 = on ? m.pose.a : m.pose.w, q = L.gait4 ? [q0[0] * 0.25, q0[1] * 0.25, q0[2] * 0.7] : q0, k = on ? 1 : wind; if (f.state === 'wind' || on) { aL += (q[0] - aL) * k; aR += (q[1] - aR) * k; lean += (q[2] - lean) * k; } }
    if (f.state === 'stun') { lean += 0.26; aL *= 0.4; aR *= 0.4; }
    if (m?.sink && f.state === 'wind') up -= wind * wind * 7; if (f.gone) up = -9;
    const q = 1 - Math.exp(-dt * 18), o = f.pose ||= { lean, aL, aR, up }; o.lean += (lean - o.lean) * q; o.aL += (aL - o.aL) * q; o.aR += (aR - o.aR) * q; o.up += (up - o.up) * (m?.sink || f.gone ? 1 : q);
    if (on && m.spin) f.spun = (f.spun || 0) + dt * m.spin; else f.spun = 0;
    const tremble = f.state === 'wind' ? Math.sin(clock * 60) * 0.05 * wind : 0, air = f.y > 0.3 ? 0.06 : 0; SC.set(c.size * (2 - squash) * (1 - air), c.size * (squash + air * 1.6), c.size * (2 - squash) * (1 - air));
    g.place(M, f.x + tremble, g.groundY(f.x, f.z) - (1 - born) * 6 + o.up + (f.y || 0), f.z, o.lean, f.yaw + (on && m.spin ? f.spun : 0), roll, SC);
    const red = f.rage ? 0.22 + 0.16 * Math.sin(clock * 8) : 0, e = 1.12 + f.flash * 0.55; if (f.fake) col.setRGB(0.75 + f.flash, 0.6 + f.flash, 1.35 + f.flash); else col.setRGB(e + red + wind * 0.35, e - red * 0.45, e - red * 0.45); if (on && m.guard) col.multiplyScalar(0.8);
    const R = g.rig(id), parts = MODELS.enemies[id];
    for (const k of g.JOINTS) { const p = parts[k].pivot, sd = k.endsWith('L') ? 1 : -1, arm = k.startsWith('arm'), leg = k.startsWith('leg'); let rx = 0, ry = 0, rz = 0;
      if (arm) { rx = sd > 0 ? o.aL : o.aR; rz = sd * (L.wide || 0); if (L.flap) rz += sd * Math.sin(clock * L.flap * (on ? 1.5 : 1)) * (L.beat || 0.5); }
      else if (k === 'head') { rx = -o.lean * 0.5; rz = idle * 0.04; ry = f.state === 'wind' && m?.lock ? 0 : Math.sin(clock * 0.9) * 0.1; if (L.turret) ry += clock * L.turret; }
      else if (leg) { if (L.gait === 'many') { rx = Math.sin(f.phase * 1.6 * 2) * 0.12 * sd; rz = Math.abs(Math.sin(f.phase * 1.6 + (sd > 0 ? 0 : 1.57))) * 0.16 * sd; } else if (L.gait === 'hover') { rx = step * sd + 0.15 * (L.trail ?? 1) + Math.sin(clock * 2.4 - 0.7) * 0.12; } else rx = step * sd - o.lean; if (f.y > 0.3) rx += 0.5; }
      g.place(J, p[0], p[1], p[2], rx, ry, rz, one); J.premultiply(M);
      if (arm) g.pushLimb(R[k], J, col, L.elbow ? L.elbow[1] * (on || f.state === 'wind' ? 0.3 : 1) : 0, L.elbow ? L.elbow[0] : -99); else if (leg) g.pushLimb(R[k], J, col, L.knee && walk ? Math.max(0, -rx) * 1.1 + 0.08 : 0, L.knee || -99); else g.push(R[k], J, col); }
    if (on && m.zone) return m.zone; if (f.state === 'wind' && m?.zone) return m.zone * -wind; return 0;
  }
  return { F, P, add, link, fresh, resume, clean, step, fly, land, spill, caught, draw, seal, orb, pose };
})();
