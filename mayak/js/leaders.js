// Рекорды: лучшие бои игрока и общая таблица игроков.
// Бои всегда хранятся в браузере (mayak-leaders). Если страница открыта по ссылке claude.ai и там включено хранилище, они ещё сводятся
// в одну запись scores/<id игрока>: так телефон и компьютер одного человека видят общие рекорды, а другие игроки видят друг друга.
const LEADERS = (() => {
  const KEY = 'mayak-leaders', C = CONFIG, $ = id => document.getElementById(id), TOP = 20, NICK = 14;
  const phone = matchMedia('(pointer: coarse)').matches, uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  let game = { best() {} }; // даёт game.js в init

  // ---------- данные ----------
  // бой: id, s очки, w волна, k врагов, m карта, g оружие, t когда (мс), d телефон или компьютер; old: рекорд, поставленный до появления таблицы
  const int = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  const cleanNick = v => String(v ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NICK).trim();
  const cleanRun = r => r && typeof r === 'object' && typeof r.id === 'string' && int(r.s) ? { id: r.id.slice(0, 40), s: int(r.s), w: int(r.w), k: int(r.k), m: Object.hasOwn(C.maps, r.m) ? r.m : '', g: Object.hasOwn(C.weapons, r.g) ? r.g : '', t: Math.min(int(r.t), 8e15), d: r.d === 'phone' ? 'phone' : 'pc', old: !!r.old } : null;
  // остаются лучшие бои и лучший бой на каждой карте
  function trim(list) {
    const seen = new Set(), maps = new Set(), all = (Array.isArray(list) ? list : []).map(cleanRun).filter(r => r && !seen.has(r.id) && seen.add(r.id)).sort((a, b) => b.s - a.s || a.t - b.t);
    return all.filter((r, i) => { const first = r.m && !maps.has(r.m); maps.add(r.m); return i < TOP || first; });
  }
  const cleanCard = o => ({ nick: cleanNick(o?.nick), nickAt: int(o?.nickAt), runs: trim(o?.runs) });
  let me = cleanCard(), last = '', stored = false;
  try { const raw = localStorage.getItem(KEY); if (raw) { me = cleanCard(JSON.parse(raw)); stored = true; } } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} };
  const join = (a, b) => ({ ...(b.nickAt > a.nickAt ? { nick: b.nick, nickAt: b.nickAt } : { nick: a.nick, nickAt: a.nickAt }), runs: trim([...a.runs, ...b.runs]) });

  // ---------- общая таблица ----------
  // link: wait ещё подключаемся, on работает, read можно только смотреть, off недоступна
  let link = 'wait', db = null, id = null, others = [], live = false, queue = Promise.resolve();
  async function connect() {
    if (!window.claude?.use) { link = 'off'; return; }
    const slow = setTimeout(() => { if (link === 'wait') { link = 'off'; draw(); } }, 10000);
    try { const [store, user] = await Promise.all([claude.use('db'), claude.use('user')]); db = store; id = await user?.id() ?? null; } catch (e) { db = null; }
    clearTimeout(slow); link = !db ? 'off' : id ? 'on' : 'read';
    if (db) { sync(); if (!$('leaders').hidden) listen(); } draw();
  }
  // чтение, слияние, запись; по одному разу за раз. Без удачного чтения ничего не пишем, чтобы не затереть бои с другого устройства
  function sync() {
    if (!db || !id) return queue;
    return queue = queue.then(async () => {
      let snap; const ref = db.doc('scores/' + id);
      try { snap = await ref.get(); if (snap.metadata?.fromCache) return; } catch (e) { return; }
      const there = snap.exists ? cleanCard(snap.data()) : cleanCard(); me = join(me, there); save(); if (me.runs[0]) game.best(me.runs[0].s); draw();
      if (JSON.stringify(me) === JSON.stringify(there)) return;
      try { await ref.set({ ...me, best: me.runs[0]?.s || 0 }); if (link !== 'on') { link = 'on'; draw(); } } catch (e) { if (e?.code === 'invalid_argument') { link = 'read'; draw(); } }
    });
  }
  function listen() {
    if (live || !db) return; live = true;
    db.collection('scores').orderBy('best', 'desc').limit(100).onSnapshot(s => { others = s.docs.filter(d => d.id !== id).map(d => ({ id: d.id, ...cleanCard(d.data()) })).filter(p => p.runs.length); draw(); }, () => { live = false; link = 'off'; draw(); });
  }

  // ---------- вид ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'), ico = k => `<span class="ico">${ICON[k]}</span>`;
  const when = r => r.old ? tr('до появления таблицы') : new Date(r.t).toLocaleDateString(LANG.id, { day: 'numeric', month: 'short' });
  const mapName = r => r.m ? C.maps[r.m].name : tr('Прежний рекорд');
  let tab = 0, map = '', closed;
  const TABS = ['Игроки', 'Мои бои'];
  function rows() { // строки таблицы: кто, его бой, моя ли строка
    const fit = r => !map || r.m === map;
    if (tab) return me.runs.filter(fit).slice(0, TOP).map(r => ({ name: mapName(r), run: r, mine: r.id === last, note: [r.w && tr('волна {0}', r.w), r.g && C.weapons[r.g].name, when(r), !r.old && (tr(r.d === 'phone' ? 'телефон' : 'компьютер'))] }));
    return [{ id, ...me, mine: true }, ...others].map(p => ({ name: p.nick || (tr(p.mine ? 'Вы' : 'Без имени')), run: p.runs.find(fit), mine: p.mine })).filter(p => p.run)
      .sort((a, b) => b.run.s - a.run.s || a.run.t - b.run.t).map(p => ({ ...p, note: [p.run.w && tr('волна {0}', p.run.w), mapName(p.run)] }));
  }
  const maps = () => ['', ...Object.keys(C.maps).filter(m => [me, ...(tab ? [] : others)].some(p => p.runs.some(r => r.m === m)))];
  const pic = r => r?.m ? `<img alt="" src="${MAP_PICS[r.m]}">` : ico('trophy');
  const stand = (r, n) => `<div class="stand p${n}${r?.mine && !tab ? ' mine' : ''}${r ? '' : ' free'}"><span class="face">${r ? pic(r.run) : ''}</span><b>${r ? esc(r.name) : tr('Свободно')}</b><em>${r ? num(r.run.s) : ''}</em><i>${n}</i></div>`;
  function status() {
    if (tab) return me.runs.length ? '' : 'Сыграйте бой, и он появится здесь.';
    if (link === 'wait') return 'Подключаемся к общей таблице…';
    if (link === 'off') return 'Общая таблица сейчас недоступна. Ваши рекорды сохранены на этом устройстве.';
    if (link === 'read') return 'Здесь видно других игроков. Ваши рекорды хранятся только на этом устройстве.';
    return others.length ? '' : 'Других игроков здесь пока нет.';
  }
  function draw() {
    if ($('leaders').hidden) return;
    const all = maps(); if (!all.includes(map)) map = ''; const list = rows(), top = $('lList').scrollTop, say = tr(status());
    [...$('lTabs').children].forEach((b, i) => b.setAttribute('aria-selected', i === tab));
    $('lMap').hidden = all.length < 3; $('lMapName').textContent = map ? C.maps[map].name : tr('Все карты');
    $('lPodium').innerHTML = [2, 1, 3].map(n => stand(list[n - 1], n)).join('');
    $('lNick').hidden = !!tab; if (document.activeElement !== $('nick')) $('nick').value = me.nick;
    $('lNote').textContent = say; $('lNote').hidden = !say;
    $('lRows').innerHTML = list.map((r, i) => `<li class="${r.mine ? 'mine' : ''}"><span class="n n${i + 1}">${i + 1}</span><span class="who"><b>${esc(r.name)}${r.mine && (tab || me.nick) ? `<u>${tr(tab ? 'последний бой' : 'вы')}</u>` : ''}</b><small>${r.note.filter(Boolean).map(esc).join(' · ')}</small></span><span class="pts">${num(r.run.s)}</span></li>`).join('');
    $('lList').scrollTop = top;
  }
  function turn(step) { const all = maps(); map = all[(all.indexOf(map) + step + all.length) % all.length]; $('lList').scrollTop = 0; draw(); }
  function rename() { const v = cleanNick($('nick').value); if (v !== me.nick) { me.nick = v; me.nickAt = Date.now(); save(); sync(); } $('nick').value = me.nick; draw(); }

  const drawTabs = () => { $('lTabs').innerHTML = TABS.map((n, i) => `<button role="tab" data-tab="${i}">${tr(n)}</button>`).join(''); }; drawTabs(); LANG.onChange(drawTabs);
  $('lTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = +b.dataset.tab; $('lList').scrollTop = 0; draw(); } });
  $('lPrev').onclick = () => turn(-1); $('lNext').onclick = () => turn(1);
  $('nick').maxLength = NICK; $('nick').addEventListener('blur', () => { rename(); scrollTo(0, 0); }); // экранная клавиатура iPhone сдвигает страницу
  $('lNick').addEventListener('submit', e => { e.preventDefault(); $('nick').blur(); });
  $('leaders').querySelector('.closeBtn').onclick = () => close();

  function open(done, mine) { closed = done; tab = mine ? 1 : 0; map = ''; $('leaders').hidden = false; $('lList').scrollTop = 0; draw(); listen(); $('leaders').querySelector('.closeBtn').focus({ preventScroll: true }); }
  function close() { if ($('leaders').hidden) return; document.activeElement?.blur(); $('leaders').hidden = true; closed?.(); }
  return {
    // best: рекорд, который игрок поставил ещё без таблицы
    init(o, best) { game = { ...game, ...o }; if (!stored) { if (best > 0) me.runs = trim([{ id: 'old-' + uid(), s: best, d: phone ? 'phone' : 'pc', old: true }]); save(); } connect(); },
    // записывает бой и возвращает его место среди своих боёв (0, если в список не попал)
    add(run) { const r = cleanRun({ ...run, id: uid(), t: Date.now(), d: phone ? 'phone' : 'pc' }); if (!r) return 0; last = r.id; me.runs = trim([...me.runs, r]); save(); sync(); return me.runs.findIndex(x => x.id === r.id) + 1; },
    open, close, get isOpen() { return !$('leaders').hidden; }, get data() { return me; }, get link() { return link; },
  };
})();
