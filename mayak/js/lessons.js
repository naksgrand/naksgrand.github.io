// Обучение: короткая тренировка перед первой волной и подсказки, которые показываются по одному разу.
// Хранится в браузере: mayak-lessons. Повторить тренировку можно в настройках, вкладка «Управление».
const LESSONS = (() => {
  const KEY = 'mayak-lessons', $ = id => document.getElementById(id), C = CONFIG, ico = k => `<span class="ico">${ICON[k]}</span>`;
  let game, d = null, again = false, wait = 0; // d.done: тренировка пройдена или пропущена; d.tips: какие подсказки уже показаны, null = не показывать
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') d = { done: !!o.done, tips: Array.isArray(o.tips) ? o.tips.map(String) : null }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const side = i => (SETTINGS.v.swap ? 1 - i : i) ? 1 : 0, key = (...k) => k.map(t => `<kbd>${t}</kbd>`).join('');

  // ---------- тренировка ----------
  // mark: какую кнопку на экране подсветить; gun: можно ли стрелять; start: что происходит в начале; have: сколько сделано из n; near: куда показывает стрелка; min: сколько секунд шаг виден самое меньшее
  const STEPS = [
    { mark: 's0', n: 12, min: 1.5, title: 'Бегите', text: () => game.touch() ? tr(side(0) ? 'Правый стик двигает героя' : 'Левый стик двигает героя') : tr('{0} или стрелки', key('W', 'A', 'S', 'D')),
      start(t) { t.x = game.S.x; t.z = game.S.z; }, have(t, S) { const m = Math.hypot(S.x - t.x, S.z - t.z); t.x = S.x; t.z = S.z; return t.got + Math.min(m, 1); } },
    { mark: 's1', gun: true, n: 4, min: 4, title: 'Стреляйте', text: () => SETTINGS.v.auto ? tr('Герой сам стреляет, если зомби рядом.') + ' ' + tr(!game.touch() ? 'Мышью можно целиться самому' : side(1) ? 'Правый стик: целиться самому' : 'Левый стик: целиться самому') : game.touch() ? tr(side(1) ? 'Тяните правый стик в сторону зомби' : 'Тяните левый стик в сторону зомби') : tr('Наведите мышь на зомби и держите левую кнопку'),
      start() { for (let i = 0; i < 4; i++) game.zombie(8, i * 1.57 + 0.6, { sp: 1.5, gift: 1 }); }, have: (t, S) => 4 - S.foes.length, near: S => S.foes },
    { gun: true, n: 2, min: 2, title: 'Соберите монеты', text: () => tr('Подбегите к ним вплотную. На монеты покупают оружие'), skip: S => !S.money.length || S.coins > 1, have: (t, S) => S.money.length ? S.coins : 2, near: S => S.money },
    { mark: 'tAxe', n: 2, min: 1.5, title: 'Бейте вблизи', text: () => (game.touch() ? tr('Подпустите зомби и нажмите красную кнопку') : tr('Подпустите зомби и нажмите {0} или правую кнопку мыши', key(tr('Пробел')))),
      start() { for (let i = 0; i < 2; i++) game.zombie(6.5, i * 3.14 + 0.9, { sp: 2.2, hp: 1, free: true }); }, have: (t, S) => 2 - S.foes.length, near: S => S.foes },
    { gun: true, n: 1, min: 3, title: 'Вы готовы', text: () => tr('Обычный зомби отнимает {0} здоровья из {1}. Бегайте и не давайте себя окружить', C.enemies.walker.damage, game.S.max), start(t, S) { S.hp = S.max; S.ammo = S.gun.magazine; S.reload = 0; }, have: t => t.time > 2.9 ? 1 : 0 },
  ];
  const now = () => game.S.teach && STEPS[game.S.teach.i];
  function begin() { const S = game.S; again = false; S.teach = { i: -1, got: 0, time: 0 }; next(); }
  function next() {
    const S = game.S, t = S.teach; do t.i++; while (STEPS[t.i]?.skip?.(S)); t.got = t.time = 0; t.ok = false;
    const q = STEPS[t.i]; if (!q) return finish(); q.start?.(t, S); show();
  }
  function finish() { // и после последнего шага, и по кнопке «Пропустить»
    const S = game.S; S.teach = null; S.foes = []; S.hp = S.max; S.ammo = S.gun.magazine; S.reload = 0; S.rest = 1.2; S.time = 0; d.done = true; save(); hide();
  }
  function step(dt) {
    const S = game.S, t = S.teach, q = STEPS[t.i]; t.time += dt; if (!t.ok) { t.got = Math.min(q.n, q.have(t, S)); if (t.got >= q.n) { t.ok = true; if (t.i < STEPS.length - 1) SOUND.play('task'); } }
    $('lessonBar').style.transform = `scaleX(${t.got / q.n})`; $('lesson').classList.toggle('ok', t.ok); if (t.ok && t.time >= q.min) next();
  }
  function show() {
    const S = game.S, q = now(); if (!q) return hide(); const e = $('lesson'); e.hidden = false; e.classList.remove('ok', 'in'); void e.offsetWidth; e.classList.add('in');
    $('lessonText').innerHTML = `<b>${tr(q.title)}</b><span>${q.text()}</span>`; $('lessonSkip').hidden = S.teach.i === STEPS.length - 1; for (const k of ['s0', 's1', 'tAxe']) $(k).classList.toggle('teach', q.mark === k);
  }
  function hide() { $('lesson').hidden = true; for (const k of ['s0', 's1', 'tAxe']) $(k).classList.remove('teach'); }
  // ближайшая цель шага: на неё показывает стрелка у ног героя
  function goal() { const S = game.S, l = now()?.near?.(S); let b = null, bd = 1e9; for (const o of l || []) { const v = Math.hypot(o.x - S.x, o.z - S.z); if (v < bd) { bd = v; b = o; } } return b; }

  // ---------- подсказки по ходу игры ----------
  // when: когда показать. Каждая один раз, между ними не меньше 7 секунд
  const TIPS = {
    box: { icon: 'box', when: S => S.box?.land, text: () => tr('В ящике сильное оружие на {0} секунд. Подбегите к нему', C.airdrop.time) },
    red: { icon: 'bolt', when: S => S.spits.length || S.marks.length || S.lanes.length, text: () => tr('Красное на земле: сюда придётся удар. Уходите оттуда') },
    heart: { icon: 'heart', when: S => S.hearts.length && S.hp < S.max, text: () => tr('Подберите сердечко: оно лечит {0} здоровья', C.heal.heart) },
    hurt: { icon: 'shield', when: S => S.hp < S.max && S.safe > 0, text: () => tr('После удара вы секунду неуязвимы. Бегите из толпы') },
    crowd: { icon: 'flag', when: S => S.foes.filter(f => Math.hypot(f.x - S.x, f.z - S.z) < 8).length >= 9, text: () => tr('Бегайте по кругу: зомби соберутся в кучу, и попадать станет легче') },
    reload: { icon: 'again', when: S => S.reload > 0 && S.wave > 1 && S.foes.length > 2, text: () => tr('Герой перезаряжает оружие сам. Удар вблизи в это время работает') },
  };
  function watch(dt) {
    if (!d.tips || (wait -= dt) > 0) return; const S = game.S; if (S.dead) return;
    const k = Object.keys(TIPS).find(k => !d.tips.includes(k) && TIPS[k].when(S)); if (!k) { wait = 0.25; return; }
    d.tips.push(k); save(); wait = 7; QUESTS.say(`<span class="pic">${ico(TIPS[k].icon)}</span>`, tr('Подсказка'), TIPS[k].text(), 4500);
  }

  return {
    // veteran: игрок уже играл до появления обучения, ему оно само не показывается
    init(o, veteran) { game = o; if (!d) { d = veteran ? { done: true, tips: null } : { done: false, tips: [] }; save(); } $('lessonSkip').onclick = () => { if (game.S.teach) finish(); }; },
    get due() { return again || !d.done; }, repeat() { again = true; d.tips = []; save(); }, begin, step, watch, hide, show, goal, get gun() { return !!now()?.gun; }, get data() { return d; },
    get part() { return (game.S.teach.i + 1) / STEPS.length; },
  };
})();
