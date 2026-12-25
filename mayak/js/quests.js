// Задания и достижения: что засчитано, что выдано, экран и сообщения в бою. Цели и награды лежат в quests (config.js).
// Игра сообщает о событиях: QUESTS.add('axe') прибавляет, QUESTS.best('wave', 7) запоминает лучший результат.
const QUESTS = (() => {
  const Q = CONFIG.quests, KEY = 'mayak-quests', KEYS = Object.keys(Q.tasks), P = CONFIG.party, def = k => Q.tasks[k] || P.tasks[k], $ = id => document.getElementById(id);
  let game = { pay() {}, open: () => true, pics: {}, purse: () => '', change() {}, fighting: () => false }; // даёт game.js в init
  // day: число, на которое выданы задания дня; daily и tasks: { k, n, have, coins, paid }; stats: счёт за всё время; paid: сколько медалей достижения уже оплачено; swap: день, когда меняли задание
  let d = { day: '', daily: [], bonus: 0, bonusPaid: false, tasks: [], stats: {}, paid: {}, swap: '', late: 0, lateGems: 0, gemDay: '', gemGot: 0, party: null }; // party: праздничные задания { id, list, bonus, bonusPaid }, см. js/party.js
  try { const o = JSON.parse(localStorage.getItem(KEY)) || {}, obj = v => v && typeof v === 'object' && !Array.isArray(v), num = v => { const r = {}; for (const k in v) if (Number.isFinite(v[k]) && v[k] >= 0) r[k] = v[k]; return r; };
    const list = (v, all = Q.tasks, most = 3) => (Array.isArray(v) ? v : []).filter(t => t && all[t.k] && t.n > 0 && t.have >= 0 && t.coins >= 0).slice(0, most), p = o.party;
    d = { ...d, day: /^\d{4}-\d\d-\d\d(\/\d+)?$/.test(o.day) ? o.day : '', daily: list(o.daily), bonus: +o.bonus || 0, bonusPaid: !!o.bonusPaid, tasks: list(o.tasks), stats: obj(o.stats) ? num(o.stats) : {}, paid: obj(o.paid) ? num(o.paid) : {}, swap: String(o.swap || ''), gemDay: String(o.gemDay || ''), gemGot: Math.max(0, +o.gemGot || 0), party: obj(p) && p.id === P.id ? { id: P.id, list: list(p.list, P.tasks, 5), bonus: Math.max(0, +p.bonus || 0), bonusPaid: !!p.bonusPaid } : null };
  } catch (e) {}
  let later = 0; // счёт записывается не реже раза в полторы секунды: если игру закроют или она вылетит посреди волны, он не пропадёт
  const save = () => { clearTimeout(later); later = 0; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

  // ---------- выдача ----------
  const today = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
  const slot = () => today() + '/' + Math.floor(new Date().getHours() / Q.hours); // срочные задания живут один такой отрезок дня
  const newer = (now, was) => now > was || Date.parse(was.slice(0, 10)) - Date.parse(now.slice(0, 10)) > 864e5 * 2; // часы могли перевести назад: в пределах двух дней это не новый день
  const gemsLeft = () => Math.max(0, Q.gemsDay - (!d.gemDay || newer(today(), d.gemDay) ? 0 : d.gemGot));
  function takeGems(n) { n = Math.min(n, gemsLeft()); if (n) { if (!d.gemDay || newer(today(), d.gemDay)) { d.gemDay = today(); d.gemGot = 0; } d.gemGot += n; } return n; }
  const step = () => Q.steps.filter(w => (d.stats.wave || 0) >= w).length, done = t => t.have >= t.n;
  const allDone = () => d.daily.length > 0 && d.daily.every(done), round = v => Math.max(1, v < 50 ? Math.round(v) : Math.round(v / 5) * 5);
  function deal(coins, avoid) { // новое задание: не такое, как уже выданные
    const ok = KEYS.filter(k => { const t = Q.tasks[k]; return !avoid.includes(k) && (d.stats.wave || 0) >= (t.from || 0) && (!t.map || game.open(t.map)); });
    const k = ok[Math.floor(Math.random() * ok.length)], t = Q.tasks[k]; return { k, n: t.goals[step()], have: 0, coins: round(coins[step()] * t.pay), paid: false };
  }
  // праздничные задания выдаются один раз за событие, все сразу. Когда праздник прошёл, незабранные награды зачисляются сами
  const partyDone = () => !!d.party && d.party.list.length > 0 && d.party.list.every(done);
  function partyTime() {
    if (PARTY.on && PARTY.due()) { if (d.party) return false; d.party = { id: P.id, list: Object.entries(P.tasks).map(([k, t]) => ({ k, n: t.goals[step()], have: 0, coins: round(Q.coins[step()] * t.pay), paid: false })), bonus: P.bonus[step()], bonusPaid: false }; return true; }
    if (!d.party || PARTY.due()) return false; const won = d.party.list.filter(t => done(t) && !t.paid), v = won.reduce((s, t) => s + t.coins, 0) + (partyDone() && !d.party.bonusPaid ? d.party.bonus : 0), g = takeGems(won.length * Q.gems); d.party = null; if (v) game.pay(v, g); return true;
  }
  const busy = () => [...d.daily, ...d.tasks].map(t => t.k);
  function fresh() { // новые шесть часов: новые срочные задания; незабранные награды за прошлые зачисляются сами
    const now = slot(); let changed = partyTime();
    if (!d.day || newer(now, d.day)) {
      const late = d.daily.filter(t => done(t) && !t.paid).reduce((s, t) => s + t.coins, 0) + (allDone() && !d.bonusPaid ? d.bonus : 0), lateGems = takeGems(d.daily.filter(t => done(t) && !t.paid).length * Q.gems), old = d.daily.map(t => t.k);
      d.day = now; d.daily = []; d.bonusPaid = false; d.bonus = Q.daily[step()]; d.late = late; d.lateGems = lateGems;
      while (d.daily.length < 3) d.daily.push(deal(Q.daily, [...busy(), ...(d.daily.length ? [] : old)])); if (late) game.pay(late, lateGems); changed = true;
    }
    while (d.tasks.length < 3) { d.tasks.push(deal(Q.coins, busy())); changed = true; }
    if (changed) save();
  }

  // ---------- счёт ----------
  const tier = k => { const a = Q.awards[k]; return a ? a.goals.filter(g => (d.stats[k] || 0) >= g).length : 0; };
  function count(k, v, one, quiet) {
    const was = tier(k), all = allDone(); d.stats[k] = one ? Math.max(d.stats[k] || 0, v) : (d.stats[k] || 0) + v; later = later || setTimeout(save, 1500); if (quiet) return;
    for (const t of [...d.daily, ...d.tasks, ...(d.party?.list || [])]) if (t.k === k && !done(t)) { t.have = Math.min(t.n, one ? Math.max(t.have, v) : t.have + v); if (CONFIG.enemies[k] || k === 'defuse' || k === 'nyToy' || k === 'nyTree') tally(t); if (done(t)) say(pic(def(k).pic), tr('Задание выполнено'), text(def(k).text, t.n)); }
    if (tier(k) > was) say(medal(Q.awards[k].icon, tier(k)), tr(['', 'Бронзовая медаль', 'Серебряная медаль', 'Золотая медаль'][tier(k)]), Q.awards[k].name);
    if (!all && allDone()) { count('days', 1); save(); }
  }
  const partyReady = () => d.party ? d.party.list.filter(t => done(t) && !t.paid).length + (partyDone() && !d.party.bonusPaid ? 1 : 0) : 0;
  const ready = () => partyReady() + [...d.daily, ...d.tasks].filter(t => done(t) && !t.paid).length + (allDone() && !d.bonusPaid ? 1 : 0) + Object.keys(Q.awards).reduce((s, k) => s + Math.max(0, tier(k) - (d.paid[k] || 0)), 0);

  // ---------- награды ----------
  // сначала отметка «оплачено», потом монеты: двойное нажатие не заплатит дважды
  function claim(what, k) {
    let v = 0, gems = 0;
    if (what === 'bonus') { if (allDone() && !d.bonusPaid) { d.bonusPaid = true; v = d.bonus; } }
    else if (what === 'partyBonus') { if (partyDone() && !d.party.bonusPaid) { d.party.bonusPaid = true; v = d.party.bonus; } }
    else if (what === 'award') { const p = d.paid[k] || 0; if (tier(k) > p) { d.paid[k] = p + 1; v = Q.medals[p]; } }
    else { const a = what === 'party' ? d.party?.list || [] : d[what], i = a.findIndex(t => t.k === k), t = a[i]; if (t && done(t) && !t.paid) { t.paid = true; v = t.coins; gems = takeGems(Q.gems); if (what === 'tasks') d.tasks[i] = { ...deal(Q.coins, busy()), isNew: true }; } }
    if (!v) return 0; save(); game.pay(v, gems); SOUND.play('prize'); draw(); badges(); game.change(); return v;
  }
  function swap(k) { const i = d.tasks.findIndex(t => t.k === k); if (i < 0 || d.swap === today() || done(d.tasks[i])) return false; d.swap = today(); d.tasks[i] = { ...deal(Q.coins, busy()), isNew: true }; save(); draw(); return true; }

  // ---------- вид ----------
  const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), ico = k => `<span class="ico">${ICON[k]}</span>`;
  const text = (s, n) => LANG.fill(s.replace(/\{n\}-й/, `<span style="white-space:nowrap">${fmt(n)}-й</span>`), { n });
  const pic = p => `<span class="pic">${p.startsWith('map:') ? `<img alt="" src="${MAP_PICS[p.slice(4)]}">` : game.pics[p] ? `<img alt="" src="${game.pics[p]}">` : ico(p)}</span>`;
  const METAL = [['#b7a680', '#a08e68', '#cbbb97'], ['#d98a4a', '#a85c28', '#f4b883'], ['#d3dde2', '#93a5ae', '#ffffff'], ['#ffd24a', '#e09a12', '#fff0a8']];
  const medal = (icon, t) => { const [a, b, c] = METAL[t]; return `<span class="medal${t ? '' : ' none'}"><svg viewBox="0 0 52 58" aria-hidden="true"><path d="M10 0h12l8 20H18z" fill="${t ? '#d8402f' : '#b7a680'}"/><path d="M42 0H30l-8 20h12z" fill="${t ? '#a82a1c' : '#a08e68'}"/><path d="M17 10h18l10 10v26L35 56H17L7 46V20z" fill="${b}"/><path d="M18 12h16l9 9v12H9V21z" fill="${a}"/><path d="M18 12h8L9 32V21z" fill="${c}"/><path d="M19 17h14l7 7v18l-7 7H19l-7-7V24z" fill="${t ? '#24596a' : '#8f7e5a'}"/></svg>${ico(icon)}</span>`; };
  const COIN = ico('coin'), GEM = ico('gem'), meter = (v, n) => `<div class="meter"><span><i style="width:${Math.min(100, v / n * 100)}%"></i></span>${fmt(Math.min(v, n))} / ${fmt(n)}</div>`;
  const pay = (v, can, paid, what, k, gems = 0) => paid ? `<span class="pay" aria-label="${tr('Получено')}">${ico('check')}</span>` : can ? `<button class="f gold pay" data-what="${what}" data-k="${k}" aria-label="${tr('Забрать монеты: {0}', v)}${gems ? ', ' + tr('алмазы: {0}', gems) : ''}"><span>${tr('Забрать')}</span><span>${COIN}${v}${gems ? GEM + gems : ''}</span></button>` : `<span class="pay">${COIN}${v}${gems ? GEM + gems : ''}</span>`;
  let tab = 0, closed;
  function note(t, what) {
    const c = def(t.k), ok = done(t), isNew = t.isNew; delete t.isNew;
    return `<div class="slip${t.paid ? ' paid' : ok ? ' ready' : ''}${isNew ? ' in' : ''}">${pic(c.pic)}<div><b>${text(c.text, t.n)}</b>${meter(t.have, t.n)}</div><div class="side">${what === 'tasks' && !ok && d.swap !== today() ? `<button class="swapQ" data-swap="${t.k}" aria-label="${tr('Заменить задание')}" title="${tr('Заменить задание')}">${ICON.again}</button>` : ''}${pay(t.coins, ok, t.paid, what, t.k, Math.min(Q.gems, gemsLeft()))}</div></div>`;
  }
  function draw() {
    if ($('quests').hidden) return; if (tab === 2 && !d.party) tab = 0; const top = $('board').scrollTop; $('qPurse').innerHTML = game.purse();
    $('qTabs').innerHTML = ['Задания', 'Достижения', ...(d.party ? ['Новый год'] : [])].map(n => tr(n)).map((n, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === tab}">${n}</button>`).join('');
    $('board').classList.toggle('party', tab === 2);
    if (tab === 2) {
      const p = d.party, a = p.list.map(t => note(t, 'party')); a.push(`<div class="slip${p.bonusPaid ? ' paid' : partyDone() ? ' ready' : ''}">${pic('snowman')}<div><b>${tr('Все праздничные задания')}</b>${meter(p.list.filter(done).length, p.list.length)}</div>${pay(p.bonus, partyDone(), p.bonusPaid, 'partyBonus', '')}</div>`);
      $('board').innerHTML = `<div class="garland"></div><div class="qHead"><h3>${tr('Праздничные задания')}</h3><small>${tr('до {0}', PARTY.until())}</small></div><div class="cols"><div class="col">${a.slice(0, 3).join('')}</div><div class="col">${a.slice(3).join('')}</div></div>`;
    } else if (!tab) {
      const c = new Date(), m = (Q.hours - c.getHours() % Q.hours) * 60 - c.getMinutes(), h = Math.floor(m / 60), left = [h ? tr('{0} ч', h) : '', m % 60 ? tr('{0} мин', m % 60) : ''].filter(Boolean).join(' '), got = Q.gemsDay - gemsLeft(), n = d.daily.filter(done).length;
      $('board').innerHTML = `<div class="gemDay"><span class="pips" aria-hidden="true">${Array.from({ length: Q.gemsDay }, (_, i) => `<i class="${i < got ? 'on' : ''}">${GEM}</i>`).join('')}</span>${got < Q.gemsDay ? tr('Алмазы сегодня: {0} из {1}', got, Q.gemsDay) : tr('Все алмазы на сегодня получены, завтра будут новые')}</div><div class="cols"><div class="col"><div class="qHead"><h3>${tr('Срочные')}</h3><small>${d.late ? tr('Прошлые награды:') + ' ' + COIN + d.late + (d.lateGems ? ' ' + GEM + d.lateGems : '') : tr('Новые через {0}', left)}</small></div>${d.daily.map(t => note(t, 'daily')).join('')}
        <div class="slip${d.bonusPaid ? ' paid' : allDone() ? ' ready' : ''}">${pic('trophy')}<div><b>${tr('Все три срочных задания')}</b>${meter(n, 3)}</div>${pay(d.bonus, allDone(), d.bonusPaid, 'bonus', '')}</div></div>
        <div class="col"><div class="qHead"><h3>${tr('Обычные')}</h3><small>${tr(d.swap === today() ? 'Замена на сегодня использована' : 'Одно можно заменить')}</small></div>${d.tasks.map(t => note(t, 'tasks')).join('')}</div></div>`;
    } else {
      const ks = Object.keys(Q.awards), wait = k => tier(k) > (d.paid[k] || 0); // сначала те, за которые ждёт награда
      $('board').innerHTML = `<div class="qHead" style="margin-bottom:8px"><h3>${tr('Медалей: {0} из {1}', ks.reduce((s, k) => s + tier(k), 0), ks.length * 3)}</h3></div><div class="medals">` + [...ks.filter(wait), ...ks.filter(k => !wait(k))].map(k => {
        const a = Q.awards[k], t = tier(k), p = d.paid[k] || 0, i = Math.min(2, wait(k) ? p : t), full = p > 2; // показывается ступень, за которую ждёт награда, или следующая цель
        return `<div class="slip${full ? ' paid' : wait(k) ? ' ready' : ''}">${medal(a.icon, wait(k) ? p + 1 : t)}<div><b>${a.name}</b><p>${text(a.text, a.goals[i])}</p>${meter(d.stats[k] || 0, a.goals[i])}</div>${pay(Q.medals[i], wait(k), full, 'award', k)}</div>`; }).join('') + '</div>';
    }
    $('board').scrollTop = top;
  }
  function badges() { const n = ready(); for (const b of document.querySelectorAll('.openQuests')) { b.querySelector('.new')?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<span class="new">${n}</span>`); b.setAttribute('aria-label', n ? tr('Задания, наград: {0}', n) : tr('Задания')); } }
  $('quests').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tab) { tab = +b.dataset.tab; $('board').scrollTop = 0; draw(); $('qTabs').children[tab].focus({ preventScroll: true }); } else if (b.dataset.swap) swap(b.dataset.swap); else if (b.dataset.what) claim(b.dataset.what, b.dataset.k); else if (b.matches('.closeBtn')) close(); });

  // сообщения показываются по одному
  const line = []; let busyT = 0;
  function say(html, small, big, ms = 2600) { line.push([html, small, big, ms]); if (!busyT) next(); }
  function next() { const m = line.shift(), e = $('toast'); if (!m) { busyT = 0; e.classList.remove('on'); return; } e.innerHTML = `${m[0]}<span><small>${m[1]}</small><b>${m[2]}</b></span>`; e.classList.toggle('tip', m[3] > 2600); e.classList.add('on'); SOUND.play('task'); badges(); busyT = setTimeout(() => { e.classList.remove('on'); busyT = setTimeout(next, 250); }, m[3]); }

  // в бою под патронами: счёт задания на вид зомби, которого только что победили
  let hide = 0;
  function tally(t) { const e = $('tally'); e.innerHTML = `${pic(def(t.k).pic)}<b>${t.have} / ${t.n}</b>`; e.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => e.classList.remove('on'), 2500); }

  function open(done, at) { if (!game.fighting()) fresh(); /* посреди боя срочные задания не меняются */ closed = done; const ks = Object.keys(Q.awards); tab = [...d.daily, ...d.tasks].some(t => t.have >= t.n && !t.paid) || (allDone() && !d.bonusPaid) || !ks.some(k => tier(k) > (d.paid[k] || 0)) ? 0 : 1; if (d.party && (at === 'party' || (partyReady() && partyReady() === ready()))) tab = 2; $('quests').hidden = false; $('board').scrollTop = 0; draw(); $('quests').querySelector('.closeBtn').focus({ preventScroll: true }); }
  function close() { if ($('quests').hidden) return; d.late = d.lateGems = 0; $('quests').hidden = true; badges(); closed?.(); }
  LANG.onChange(() => badges());
  return {
    init(o) { game = { ...game, ...o }; fresh(); badges(); }, add: (k, n = 1) => count(k, n), best: (k, v, quiet) => { if (quiet || v > 0) count(k, v, true, quiet); },
    save, say, fresh() { fresh(); badges(); }, open, close, claim, swap, get isOpen() { return !$('quests').hidden; }, get data() { return d; }, get ready() { return ready(); }, get partyReady() { return partyReady(); }, get step() { return step(); }, gemsLeft, takeGems(n) { n = takeGems(n); save(); return n; }, wants: k => !!d.party && d.party.list.some(t => t.k === k && !done(t)),
  };
})();
