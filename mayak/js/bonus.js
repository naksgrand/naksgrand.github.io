// Расходники: пузыри с бонусом, которые появляются на карте в бою. Герой пробегает сквозь пузырь, и бонус начинает действовать.
// Числа и тексты лежат в bonus (config.js), рисунки для экрана в art/icons/bonus-<имя>.webp. В обучении и в испытании дня пузырей нет.
const BONUS = (() => {
  const T = THREE, B = CONFIG.bonus, KINDS = Object.keys(B.kinds), $ = id => document.getElementById(id);
  let g, bag = [];

  // ---------- пузырь: внутри тот же рисунок, что и на экране ----------
  // прозрачная плёнка: по краю яркая, в середине почти не видна
  const film = (color, power, base) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color(color) }, a: { value: 1 } },
    vertexShader: 'varying float k; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); k = 1. - abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform vec3 c; uniform float a; varying float k; void main(){ float e = pow(k, ${power.toFixed(1)}); gl_FragColor = vec4(mix(c, vec3(1.), e * .55), (${base.toFixed(2)} + e * .85) * a); }` });
  const flat = (geo, opacity) => { const m = new T.Mesh(geo.rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity, depthWrite: false })); m.visible = false; return m; };
  let holder, bubble, thing, ring, pillar, guard, field; const pics = {};
  const pic = k => { if (!pics[k]) { pics[k] = new T.TextureLoader().load(ICON_PICS['bonus-' + k]); pics[k].colorSpace = T.SRGBColorSpace; } return pics[k]; };
  function link(api) {
    g = api; KINDS.forEach(pic);
    bubble = new T.Mesh(new T.SphereGeometry(1, 24, 16), film('#8fe6ff', 2, 0.1)); thing = new T.Sprite(new T.SpriteMaterial({ map: pic(KINDS[0]), toneMapped: false, fog: false, depthWrite: false }));
    bubble.renderOrder = 2; thing.renderOrder = 3;
    holder = new T.Group(); holder.add(bubble, thing); holder.visible = false;
    ring = flat(new T.RingGeometry(0.82, 1, 32), 0.9); field = flat(new T.RingGeometry(0.965, 1, 56), 0.7);
    pillar = new T.Mesh(new T.CylinderGeometry(0.35, 0.6, 9, 14, 1, true).translate(0, 4.5, 0), new T.MeshBasicMaterial({ transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); pillar.visible = false;
    guard = new T.Mesh(new T.SphereGeometry(1.25, 24, 16), film('#3aa0ff', 2.4, 0.08)); guard.visible = false; g.scene.add(holder, ring, field, pillar, guard);
  }

  // ---------- бой ----------
  const fresh = S => { S.bonus = null; S.bonusT = []; S.power = { ammo: 0, speed: 0, magnet: 0 }; S.shield = false; bag = []; }; // power: сколько секунд ещё действует
  const wave = boss => { g.S.bonusT = g.S.wave < B.fromWave ? [] : [g.rnd(...B.delay), ...(boss ? [g.rnd(...B.bossDelay)] : [])]; }; // когда в этой волне появятся пузыри
  const useful = k => { const S = g.S; return k === 'aid' ? S.hp < S.max * B.hurt : k === 'shield' ? !S.shield : true; };
  function pick() { // по кругу в случайном порядке, чтобы одно и то же не выпадало подряд; лишнее сейчас остаётся в мешке
    if (!bag.some(useful)) { const n = KINDS.filter(k => !bag.includes(k)); while (n.length) bag.push(n.splice(Math.floor(g.rnd(n.length)), 1)[0]); }
    return bag.splice(bag.findIndex(useful), 1)[0];
  }
  function call(k) {
    const S = g.S, a = g.rnd(6.283), d = g.rnd(...B.dist); let p = { x: S.x + Math.sin(a) * d, z: S.z + Math.cos(a) * d }; // за берегом точка сдвигается на сушу
    const l = Math.hypot(p.x, p.z), lim = g.shore(Math.atan2(p.z, p.x)) * 0.86; if (l > lim) { p.x *= lim / l; p.z *= lim / l; }
    S.bonus = { ...g.reachable(p), id: k || pick(), t: 0 }; SOUND.play('blub', { at: S.bonus });
  }
  function take(k) {
    const S = g.S, q = B.kinds[k]; if (k === 'aid') g.heal(q.heal); else if (k === 'shield') S.shield = true; else S.power[k] = q.time;
    if (k === 'ammo') { S.ammo = S.gun.magazine; S.reload = 0; }
    SOUND.play('bonus'); g.burst(S.x, 1.2, S.z, q.color, 16, 5, 0.18); g.banner(tr(q.name), tr(q.about, q.heal ? g.cure(q.heal) : q.time));
  }
  function step(dt) {
    const S = g.S; if (S.dead) return;
    if (!S.rest) { S.bonusT = S.bonusT.map(t => t - dt); if (!S.bonus && S.bonusT.some(t => t <= 0)) { S.bonusT.splice(S.bonusT.findIndex(t => t <= 0), 1); call(); } }
    for (const k in S.power) if (S.power[k] > 0 && (!S.rest || k === 'magnet') && (S.power[k] -= dt) <= 0) { S.power[k] = 0; SOUND.play('timeout'); } // между волнами время стоит, только магнит работает и дальше
    const b = S.bonus; if (!b) return; b.t += dt;
    if (Math.hypot(b.x - S.x, b.z - S.z) < B.reach) { S.bonus = null; take(b.id); } else if (b.t > B.life) { S.bonus = null; SOUND.play('blub', { at: b }); g.burst(b.x, 1.1, b.z, '#bff2ff', 10, 3, 0.12); }
  }
  function block() { // щит принимает удар на себя
    const S = g.S; if (!S.shield) return false; S.shield = false; SOUND.play('guard'); g.burst(S.x, 1.2, S.z, '#8fd0ff', 26, 7, 0.2); return true;
  }
  const fast = () => g.S.power.speed > 0 ? B.kinds.speed.speed : 1, pull = () => g.S.power.magnet > 0 ? B.kinds.magnet.radius : 0;

  // ---------- вид ----------
  function draw(clock) {
    const S = g.S, b = S.bonus, on = !!b && (b.t < B.life - 3 || b.t * 6 % 1 > 0.35); holder.visible = ring.visible = pillar.visible = on;
    if (on) { const q = B.kinds[b.id], y = g.groundY(b.x, b.z), k = Math.min(1, b.t * 3), s = k * (1 + Math.sin(clock * 5) * 0.03);
      thing.material.map = pic(b.id); holder.position.set(b.x, y + 1.25 + Math.sin(clock * 2.6) * 0.14, b.z); thing.scale.setScalar(k * (1.5 + Math.sin(clock * 5) * 0.05));
      bubble.scale.set(s * 1.15, (2 * k - s) * 1.15, s * 1.15); bubble.material.uniforms.c.value.set(q.color); ring.material.color.set(q.color); pillar.material.color.set(q.color);
      ring.position.set(b.x, y + 0.06, b.z); ring.scale.setScalar(k * (1.05 + Math.sin(clock * 5) * 0.06)); pillar.position.set(b.x, y, b.z); FX.shade(b.x, b.z, 0.8, 0.5); FX.floor(b.x, b.z, 2.4, q.color, 0.3); }
    const live = !S.dead && g.fight; guard.visible = live && S.shield; if (guard.visible) { guard.position.set(S.x, g.groundY(S.x, S.z) + 1.05, S.z); guard.scale.setScalar(1 + Math.sin(clock * 3) * 0.025); }
    const m = S.power.magnet; field.visible = live && m > 0; if (field.visible) { const k = 1 - clock * 0.9 % 1; field.position.set(S.x, g.groundY(S.x, S.z) + 0.07, S.z); field.scale.setScalar(B.kinds.magnet.radius * (0.25 + 0.75 * k)); field.material.color.set(B.kinds.magnet.color); field.material.opacity = (m < 3 ? 0.4 : 0.8) * Math.min(1, (1 - k) * 4) * (0.35 + 0.65 * k); }
    if (live && S.power.ammo > 0) FX.glow(S.x + Math.sin(S.yaw) * 1.1, 1.15, S.z + Math.cos(S.yaw) * 1.1, 0.8 + Math.sin(clock * 12) * 0.1, B.kinds.ammo.color, 0.5);
  }
  let was = '';
  function hud() { // значки действующих бонусов: рамка убывает вместе со временем
    const S = g.S, list = [...(S.shield ? ['shield'] : []), ...Object.keys(S.power).filter(k => S.power[k] > 0)], key = list.join(), e = $('powers');
    if (key !== was) { was = key; e.innerHTML = list.map(k => `<span class="power" style="--c:${B.kinds[k].color}" role="img" aria-label="${tr(B.kinds[k].name)}">${ICON['bonus-' + k]}</span>`).join(''); }
    list.forEach((k, i) => { const q = e.children[i], t = S.power[k]; if (t === undefined) return; q.style.setProperty('--p', (t / B.kinds[k].time * 100).toFixed(1) + '%'); q.classList.toggle('ends', t < 3); });
  }
  return { link, fresh, wave, call, take, step, block, fast, pull, draw, hud };
})();
