// Испытание дня: каждый день другой бой с особым условием. Условия, волны и награды лежат в trials (config.js), сам бой ведёт game.js.
// Условие одно на всех игроков и зависит только от даты на устройстве: список идёт по кругу, начиная с дня first. Карта берётся из тех, где игрок уже бывал.
// Попыток сколько угодно, награда один раз в день. Хранится в браузере: mayak-trial.
const TRIAL = (() => {
  const C = CONFIG.trials, IDS = Object.keys(C.list), KEY = 'mayak-trial', $ = id => document.getElementById(id), box = $('trial'), DAY = 864e5;
  let game = { maps: () => ['island'], step: () => 0, gems: () => 0, pics: {}, purse: () => '', go() {}, leave() {}, pay() {} }, last = null; // даёт game.js в init; last: чем кончился бой, который сыграли только что
  // won: день последней победы, wins: сколько побед всего, day и map: какая карта выпала на этот день
  let d = { won: '', wins: 0, day: '', map: '' };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o === 'object') d = { won: /^\d{4}-\d\d-\d\d$/.test(o.won) ? o.won : '', wins: Number.isFinite(o.wins) && o.wins > 0 ? Math.floor(o.wins) : 0, day: String(o.day || ''), map: String(o.map || '') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const today = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
  const num = s => Math.round(Date.parse(s) / DAY), index = day => num(day) - num(C.first);
  // часы перевели назад на день-два: награда за этот день уже была
  const done = (day = today()) => !!d.won && day <= d.won && num(d.won) - num(day) <= 2;

  function now() { // испытание на сегодня: { day, id, map, ...условия из config.js }
    const day = today(), n = index(day), id = IDS[((n % IDS.length) + IDS.length) % IDS.length], q = C.list[id], open = game.maps().filter(m => !(q.calm && CONFIG.maps[m].rocks));
    if (d.day !== day || !open.includes(d.map)) { d.day = day; d.map = open[Math.abs(n * 7 + 3) % open.length]; save(); }
    return { ...q, id, day, map: d.map };
  }
  const prize = () => ({ coins: C.coins[game.step()], gems: Math.min(C.gems, game.gems()), chest: C.chest[game.step()] });
  const pips = () => d.wins % C.week; // сколько побед набрано до сундука

  // Победа: сначала отметка, потом награда, поэтому дважды за день не заплатит
  function win(t) {
    if (done(t.day)) { last = { won: true, coins: 0, gems: 0, chest: 0 }; return last; }
    const p = prize(); d.won = t.day; d.wins++; save(); const chest = pips() ? 0 : p.chest; last = { won: true, coins: p.coins, gems: p.gems, chest }; game.pay(p.coins + chest, p.gems); return last;
  }
  function lose(wave, tip) { last = { won: false, wave, tip }; }

  // ---------- экран ----------
  const ico = k => `<span class="ico">${ICON[k]}</span>`, fmt = n => LANG.fill('{0}', [n]);
  const left = () => { const t = new Date(), m = 1440 - t.getHours() * 60 - t.getMinutes(), h = Math.floor(m / 60); return [h ? tr('{0} ч', h) : '', m % 60 ? tr('{0} мин', m % 60) : ''].filter(Boolean).join(' '); };
  function draw() {
    if (box.hidden) return; const t = now(), ok = done(), p = prize(), full = ok && d.wins && !pips() ? C.week : pips(), W = CONFIG.weapons[t.gun], B = CONFIG.blades[t.blade], fresh = last?.won && last.coins, lost = last && !last.won;
    $('trialPurse').innerHTML = game.purse(); box.classList.toggle('done', ok);
    $('trialPic').innerHTML = ico('trial-' + t.id) + (ok ? `<i>${ico('check')}</i>` : '');
    $('trialName').textContent = t.name; $('trialRule').textContent = t.text;
    const fact = (pic, name, note) => `<li>${pic}<span>${name}<small>${note}</small></span></li>`, img = k => `<img alt="" src="${game.pics[k]}">`;
    $('trialFacts').innerHTML = (W ? fact(img(t.gun), W.name, tr('дадут на бой')) : fact(`<s>${ico('ammo')}</s>`, tr('Без патронов'), tr('стрелять нельзя'))) + fact(img(t.blade), B.name, tr('дадут на бой')) + fact(`<img class="map" alt="" src="${MAP_PICS[t.map]}">`, CONFIG.maps[t.map].name, tr('{0|волна|волн|волны}', t.waves.length));
    $('trialSay').className = fresh ? 'win' : lost ? 'lose' : ''; $('trialSay').innerHTML = fresh ? `<b>${tr('Испытание пройдено!')}</b><span class="sum">${ico('coin')}+${fmt(last.coins)}${last.gems ? ` ${ico('gem')}+${last.gems}` : ''}</span>${last.chest ? `<small>${tr('И ещё {0} за семь побед', fmt(last.chest))}</small>` : ''}`
      : ok ? `<b>${tr('Сегодня пройдено')}</b><small>${tr('Новое испытание через {0}', left())}</small>`
      : lost ? `<b>${tr('Не вышло: волна {0} из {1}', last.wave, t.waves.length)}</b><small>${last.tip || tr('Попыток сколько угодно')}</small>`
      : `<b>${tr('Награда')}</b><span class="sum">${ico('coin')}${fmt(p.coins)}${p.gems ? ` ${ico('gem')}${p.gems}` : ''}</span>`;
    $('trialWeek').innerHTML = `<div class="track" aria-hidden="true">${Array.from({ length: C.week }, (_, i) => `<i class="${i < full ? 'on' : ''}">${i === C.week - 1 ? ico('gift') : i < full ? ico('check') : ''}</i>`).join('')}</div><small>${full === C.week ? tr('Семь побед! Сундук получен') : tr('Побед: {0} из {1}. За седьмую ещё {2}', full, C.week, `<span class="ico">${ICON.coin}</span>${fmt(p.chest)}`)}</small>`;
    const b = $('trialGo'); b.className = 'f go mid ' + (ok ? 'held' : 'gold'); b.textContent = tr(ok ? 'До завтра' : lost ? 'Ещё раз' : 'В бой'); b.setAttribute('aria-disabled', ok);
  }
  function open() { box.hidden = false; draw(); }
  function forget() { last = null; }
  // кнопка в главном меню
  function button() { const t = now(), ok = done(), p = prize(); return `<button class="f bid daily${ok ? ' done' : ''}" id="openTrial">${ico('trial-' + t.id)}<span>${tr('Испытание')}<small>${ok ? tr('Пройдено') : `${ico('coin')}${fmt(p.coins)}`}</small></span>${ok ? '' : '<span class="new">!</span>'}</button>`; }

  $('trialGo').onclick = () => { if (!done()) game.go(); else SOUND.play('deny'); };
  box.querySelector('.closeBtn').onclick = () => game.leave();
  LANG.onChange(draw);
  return { init(o) { game = { ...game, ...o }; }, now, done, win, lose, open, forget, button, draw, get data() { return d; } };
})();
