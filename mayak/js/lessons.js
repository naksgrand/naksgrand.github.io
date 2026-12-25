// Обучение: сразу после вступительной сценки Тихон за минуту показывает всё руками игрока. Плюс подсказки, которые показываются по одному разу.
// Хранится в браузере: mayak-lessons. Повторить можно в настройках, вкладка «Управление».
const LESSONS = (() => {
  const KEY = 'mayak-lessons', NOW = 2, $ = id => document.getElementById(id), C = CONFIG, ico = k => `<span class="ico">${ICON[k]}</span>`, PARTS = ['s0', 's1', 'tAxe'];
  const GIFT = 25, CASH = 5; // подарок в конце (один раз за всё время) и сколько монет высыпается в уроке про монеты
  // done: пройдено или пропущено; v: какое обучение (после переделки оно показывается ещё раз); gift: подарок уже получен; tips: какие подсказки уже показаны
  let game, d = { done: false, v: NOW, gift: false, tips: [] }, again = false, wait = 0, talk = null, cardT = 0;
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') d = { done: !!o.done && o.v === NOW, v: NOW, gift: !!o.gift, tips: Array.isArray(o.tips) ? o.tips.map(String) : [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const right = i => !!(SETTINGS.v.swap ? 1 - i : i), key = (...k) => k.map(t => `<kbd>${t}</kbd>`).join('');

  // ---------- уроки ----------
  // say: реплика Тихона, how: что нажать. show: сколько кнопок уже на экране (1 джойстик, 2 оба, 3 и удар). mark: где рука показывает жест
  // gun: 'hand' стрелять можно только самому, без автоприцела, 'any' как обычно; hit: можно ли бить вблизи
  // start: что происходит в начале, have: сколько сделано из n, near: куда показывает стрелка, min: сколько секунд урок виден самое меньшее
  const STEPS = [
    { show: 1, mark: 's0', n: 2, min: 1, say: 'Веди меня к отметке!', how: () => !game.touch() ? tr('{0} или стрелки', key('W', 'A', 'S', 'D')) : tr(right(0) ? 'Двигайте правый джойстик' : 'Двигайте левый джойстик'),
      start(t) { t.spot = game.place(6, 0.9); }, have(t, S) { if (Math.hypot(t.spot.x - S.x, t.spot.z - S.z) > 1.4) return t.got; SOUND.play('ready'); if (!t.got) t.spot = game.place(8, 4.4); return t.got + 1; }, near: t => [t.spot] },
    { show: 2, mark: 's1', gun: 'hand', n: 1, min: 1.5, say: 'Гость пожаловал. Угости его!', how: () => !game.touch() ? tr('Наведите мышь на зомби и держите левую кнопку') : tr(right(1) ? 'Тяните правый джойстик в сторону зомби' : 'Тяните левый джойстик в сторону зомби'),
      start(t, S) { S.ammo = S.gun.magazine; S.reload = 0; game.zombie(8, 1.2, { sp: 0.9 }); }, have: (t, S) => 1 - S.foes.length, near: (t, S) => S.foes },
    { show: 3, mark: 'tAxe', hit: true, n: 1, min: 1.5, say: 'Подпусти поближе и бей!', how: () => game.touch() ? tr('Когда зомби рядом, нажмите красную кнопку') : tr('Когда зомби рядом, нажмите {0} или правую кнопку мыши', key(tr('Пробел'))),
      start() { game.zombie(6, 5, { sp: 2.2, hp: 0.5 }); }, have: (t, S) => 1 - S.foes.length, near: (t, S) => S.foes },
    { show: 3, n: CASH, min: 1.5, say: 'Сами в карман не прыгнут, собирай!', how: () => tr('Пробегите по монетам'),
      start() { for (let i = 0; i < CASH; i++) game.coin(game.place(3.2 + i % 2 * 1.8, i * 1.257 + 0.4)); }, have: (t, S) => CASH - S.money.length, near: (t, S) => S.money },
    { show: 3, n: 1, min: 1.5, say: 'Ох, спина! Сердечко бы сюда', how: () => tr('Подберите сердечко: оно лечит {0} здоровья', C.heal.heart),
      start(t, S) { S.hp = Math.min(S.hp, S.max - C.heal.heart); S.hearts = [{ ...game.place(6.5, 2.4), t: 1e6 }]; }, have: (t, S) => S.hearts.length ? 0 : 1, near: (t, S) => S.hearts },
    { show: 3, gun: 'any', hit: true, n: 3, min: 1.5, say: 'Трое на одного? Бедные зомби!', how: () => SETTINGS.v.auto ? tr('Герой сам стреляет, если зомби рядом.') : tr('Теперь без подсказок'),
      start(t, S) { S.hp = S.max; S.ammo = S.gun.magazine; S.reload = 0; for (let i = 0; i < 3; i++) game.zombie(9, i * 2.09 + 0.5, { sp: 2.2 }); }, have: (t, S) => 3 - S.foes.length },
    { show: 3, gun: 'any', hit: true, n: 1, min: 4, skip: () => d.gift, say: 'Держи на первое оружие!', how: () => tr('Подарок: {0|монета|монет|монеты}. Магазин в главном меню', GIFT), start(t, S) { S.hp = S.max; d.gift = true; save(); game.gift(GIFT); }, have: () => 1 },
    { show: 3, gun: 'any', hit: true, n: 1, min: 3.5, say: 'Чую, Спрут пришлёт кого покрупнее…', how: () => tr('Первый босс придёт в {0}-й волне', C.bossPlan.from), have: () => 1 },
  ];
  const now = () => game.S.teach && STEPS[game.S.teach.i];
  function begin() { const S = game.S; S.teach = { i: -1, got: 0, time: 0, free: again && d.gift }; again = false; next(); } // free: повтор, монеты ненастоящие
  function next() {
    const S = game.S, t = S.teach; do t.i++; while (STEPS[t.i]?.skip?.()); t.got = t.time = 0; t.ok = 0; t.spot = null;
    const q = STEPS[t.i]; if (!q) return finish(); q.start?.(t, S); show();
  }
  function finish() { // и после последнего урока, и по кнопке «Пропустить»
    const S = game.S; if (S.teach.free) S.coins = 0; Object.assign(S, { teach: null, foes: [], hearts: [], money: [], hp: S.max, ammo: S.gun.magazine, reload: 0, rest: 1.2, time: 0, kills: 0, axeKills: 0, score: 0, combo: 0 }); d.done = true; save(); hide();
  }
  function step(dt) {
    const S = game.S, t = S.teach, q = STEPS[t.i]; t.time += dt; hum(dt);
    if (t.ok) t.ok += dt; else { t.got = Math.min(q.n, q.have(t, S)); if (t.got >= q.n) { t.ok = 1e-6; if (q.near) SOUND.play('task'); $('hand').hidden = true; } }
    $('lessonBar').style.transform = `scaleX(${t.got / q.n})`; $('lesson').classList.toggle('ok', !!t.ok); if (t.ok > 0.6 && t.time >= q.min) next();
  }
  // карточка с портретом: Тихон говорит, под репликой написано, что делать
  function card(say, how) {
    const e = $('lesson'); e.hidden = false; e.classList.remove('ok', 'in'); void e.offsetWidth; e.classList.add('in'); $('lessonFace').src = HERO_PICS.keeper;
    $('lessonText').innerHTML = `<b>${tr(say)}</b><span>${how}</span>`; talk = { t: 0, n: 0, end: Math.min(1.5, 0.4 + tr(say).length * 0.035) };
  }
  const hum = dt => { if (!talk) return; talk.t += dt; if (talk.t > talk.end) talk = null; else if (talk.t > talk.n * 0.15) { talk.n++; SOUND.play('talk'); } };
  function show() {
    const S = game.S, q = now(); if (!q) return hide(); card(q.say, q.how()); $('lessonBar').parentNode.hidden = !q.near && q.n < 2; $('lessonSkip').hidden = false;
    PARTS.forEach((k, i) => { $(k).classList.toggle('off', i >= q.show); $(k).classList.toggle('teach', q.mark === k); });
    const h = $('hand'), at = q.mark && $(q.mark); h.hidden = !at || !!S.teach.ok; if (at) { at.append(h); h.className = q.mark === 'tAxe' ? 'tap' : 'drag'; }
  }
  function hide() { talk = null; cardT = 0; for (const k of ['lesson', 'lessonSkip', 'hand']) $(k).hidden = true; for (const k of PARTS) $(k).classList.remove('teach', 'off'); }
  // ближайшая цель урока: на неё показывает стрелка у ног героя
  function goal() { const S = game.S, l = now()?.near?.(S.teach, S); let b = null, bd = 1e9; for (const o of l || []) { const v = Math.hypot(o.x - S.x, o.z - S.z); if (v < bd) { bd = v; b = o; } } return b; }
  // первый босс в жизни игрока: пока он идёт, Тихон говорит, как с ним драться. Возвращает, сколько секунд на это нужно
  function boss() {
    if (d.tips.includes('boss')) return 0; d.tips.push('boss'); save(); cardT = 5.5;
    card('А вот и покрупнее! Гляди под ноги', tr('Уходите с красного. После удара босс отдыхает: стреляйте')); $('lessonBar').parentNode.hidden = true; return cardT;
  }

  // ---------- подсказки по ходу игры ----------
  // when: когда показать. Каждая один раз, между ними не меньше 7 секунд
  const TIPS = {
    box: { icon: 'box', when: S => S.box?.land, text: () => tr('В ящике сильное оружие на {0} секунд. Подбегите к нему', C.airdrop.time) },
    bonus: { icon: 'bubble', when: S => S.bonus, text: () => tr('В пузыре бонус. Пробегите сквозь него, пока он не лопнул') },
    red: { icon: 'bolt', when: S => S.spits.length || S.marks.length || S.lanes.length, text: () => tr('Красное на земле: сюда придётся удар. Уходите оттуда') },
    heart: { icon: 'heart', when: S => S.hearts.length && S.hp < S.max, text: () => tr('Подберите сердечко: оно лечит {0} здоровья', C.heal.heart) },
    hurt: { icon: 'shield', when: S => S.hp < S.max && S.safe > 0, text: () => tr('После удара вы секунду неуязвимы. Бегите из толпы') },
    crowd: { icon: 'flag', when: S => S.foes.filter(f => Math.hypot(f.x - S.x, f.z - S.z) < 8).length >= 9, text: () => tr('Бегайте по кругу: зомби соберутся в кучу, и попадать станет легче') },
    reload: { icon: 'again', when: S => S.reload > 0 && S.wave > 1 && S.foes.length > 2, text: () => tr('Герой перезаряжает оружие сам. Удар вблизи в это время работает') },
  };
  function watch(dt) {
    hum(dt); if (cardT > 0 && (cardT -= dt) <= 0) hide();
    if (cardT > 0 || (wait -= dt) > 0) return; const S = game.S; if (S.dead) return;
    const k = Object.keys(TIPS).find(k => !d.tips.includes(k) && TIPS[k].when(S)); if (!k) { wait = 0.25; return; }
    d.tips.push(k); save(); wait = 7; QUESTS.say(`<span class="pic">${ico(TIPS[k].icon)}</span>`, tr('Подсказка'), TIPS[k].text(), 4500);
  }

  return {
    init(o) { game = o; $('lessonSkip').onclick = () => { if (game.S.teach) finish(); }; },
    get due() { return again || !d.done; }, repeat() { again = true; d.tips = []; save(); }, begin, step, watch, boss, hide, show, goal, get data() { return d; },
    get gun() { return now()?.gun; }, get hit() { return !!now()?.hit; }, get spot() { return game.S.teach?.spot; }, get free() { return !!game.S.teach?.free; }, get part() { return (game.S.teach.i + 1) / STEPS.length; },
  };
})();
