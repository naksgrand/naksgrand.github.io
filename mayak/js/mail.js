// Почта: письма об обновлениях и редкие подарки алмазами. Сами письма лежат в letters (config.js), новые сверху.
// Письма приходят всем игрокам вместе с обновлением игры. Хранится в браузере: mayak-mail (что прочитано и какие подарки забраны).
const MAIL = (() => {
  const L = CONFIG.letters, KEY = 'mayak-mail', $ = id => document.getElementById(id), box = $('mail');
  let game = { pay() {}, purse: () => '' }, now = null, closed, d; // даёт game.js в init; now: открытое письмо
  const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)), ids = v => (Array.isArray(v) ? v : []).filter(k => typeof k === 'string'); return o && typeof o === 'object' ? { seen: ids(o.seen), got: ids(o.got) } : null; } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const day = () => { const t = new Date(); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
  const late = l => !!l.until && day() > l.until, gift = l => l.gems > 0 && !late(l) && !d.got.includes(l.id); // подарок ждёт, пока его не забрали и срок не вышел
  const fresh = l => !d.seen.includes(l.id) || gift(l), count = () => L.filter(fresh).length;
  // новичку старые новости не нужны: они лежат в почте уже прочитанными, новым считается только письмо с подарком
  function first(newcomer) { d = read(); if (d) return; d = { seen: newcomer ? L.map(l => l.id) : [], got: [] }; save(); }

  // отметка «забрано» ставится до выдачи и сверяется с памятью браузера: ни двойное нажатие, ни вторая вкладка не заплатят дважды
  function claim(id) {
    const l = L.find(l => l.id === id); d.got = [...new Set([...d.got, ...(read()?.got || [])])]; if (!l || !gift(l)) { draw(); return 0; }
    d.got.push(id); save(); game.pay(l.gems); SOUND.play('prize'); draw(); badge(); return l.gems;
  }

  const ico = k => `<span class="ico">${ICON[k]}</span>`, date = s => new Date(s + 'T12:00').toLocaleDateString(LANG.id === 'zh' ? 'zh-CN' : LANG.id, { day: 'numeric', month: 'long' });
  const list = (name, a) => a?.length ? `<h4>${name}</h4><ul>${a.map(s => `<li>${s}</li>`).join('')}</ul>` : '';
  function present(l) {
    if (!l.gems) return ''; const got = d.got.includes(l.id), gone = !got && late(l);
    return `<div class="gift${got || gone ? ' off' : ''}">${ico('gift')}<div><b>${tr('Подарок')}</b><span>${ico('gem')}${l.gems}</span></div>${got ? `<em>${ico('check')}${tr('Получено')}</em>` : gone ? `<em>${tr('Срок вышел')}</em>` : `<button class="f gold pay" data-gift="${l.id}">${tr('Забрать')}</button>`}</div>`;
  }
  function draw() {
    if (box.hidden) return; const l = L.find(l => l.id === now), at = $('mailList').scrollTop; $('mailPurse').innerHTML = game.purse();
    $('mailList').innerHTML = L.map(l => `<button data-id="${l.id}" class="envl${fresh(l) ? ' fresh' : ''}" aria-pressed="${l.id === now}">${ico(d.seen.includes(l.id) ? 'mailOpen' : 'mail')}<span><b>${l.title}</b><small>${date(l.date)}</small></span>${gift(l) ? ico('gift') : ''}</button>`).join('');
    $('mailList').scrollTop = at;
    $('letter').innerHTML = l ? `<header><img alt="" src="${HERO_PICS.keeper}"><div><h3>${l.title}</h3><small>${date(l.date)}</small></div></header>${l.text ? `<p>${l.text}</p>` : ''}${present(l)}${list(tr('Что нового'), l.news)}${list(tr('Что исправили'), l.fixed)}<p class="sign">${tr('Ваш смотритель Тихон')}</p>` : `<p>${tr('Писем пока нет')}</p>`;
  }
  function show(id) { now = id; if (id && !d.seen.includes(id)) { d.seen.push(id); save(); } draw(); $('letter').scrollTop = 0; badge(); }
  function badge() { const b = $('openMail'), n = count(); b.querySelector('.new')?.remove(); if (n) b.insertAdjacentHTML('beforeend', `<span class="new">${n}</span>`); b.setAttribute('aria-label', n ? tr('Почта, новых писем: {0}', n) : tr('Почта')); }
  function open(done) { closed = done; box.hidden = false; $('mailList').scrollTop = 0; show((L.find(fresh) || L[0])?.id); box.querySelector('.closeBtn').focus({ preventScroll: true }); }
  function close() { if (box.hidden) return; box.hidden = true; badge(); closed?.(); }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gift) claim(b.dataset.gift); else if (b.dataset.id) { show(b.dataset.id); $('mailList').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } else if (b.matches('.closeBtn')) close(); });
  LANG.onChange(() => { badge(); draw(); });
  return { init(o, newcomer) { game = { ...game, ...o }; first(newcomer); badge(); }, open, close, claim, get isOpen() { return !box.hidden; }, get count() { return count(); } };
})();
