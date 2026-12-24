// Герои: кто куплен, кто выбран, экран выбора. Числа лежат в heroes (config.js), модели в heroes.js.
// Хранится в браузере: mayak-heroes (купленные), mayak-hero (выбранный).
const CREW = (() => {
  const C = CONFIG.heroes, IDS = Object.keys(C), $ = id => document.getElementById(id);
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const owned = new Set([IDS[0], ...(read('mayak-heroes') || '').split(',').filter(k => Object.hasOwn(C, k))]); let id = read('mayak-hero'); if (!owned.has(id)) id = IDS[0];
  let game, seen = id;
  const save = () => { write('mayak-heroes', [...owned].join(',')); write('mayak-hero', id); };
  const top = f => Math.max(...IDS.map(k => f(C[k])));
  // полоски: у кого показатель лучше всех, у того полоска полная
  const BARS = [['Здоровье', h => h.hp, h => h.hp], ['Бег', h => h.speed - 4], ['Стрельба', h => h.fire * 0.8 + 0.2 / h.reload - 0.5], ['Удар вблизи', h => h.melee / h.swing]];
  const next = () => IDS.find(k => !owned.has(k)); // следующий по цене
  function open() { const n = next(); seen = n && game.bank >= C[n].price ? n : id; draw(); }
  function show(k) { seen = k; draw(); const i = $('star').querySelector('img'); i.classList.remove('in'); void i.offsetWidth; i.classList.add('in'); }
  function draw() {
    $('purse3').innerHTML = game.coin(game.bank);
    if (!$('mates').children.length) for (const k of IDS) { const e = document.createElement('button'); e.dataset.id = k; e.innerHTML = `<img alt="" src="${HERO_PICS[k]}"><b>${C[k].short}</b><span class="tag"></span>`; e.onclick = () => { SOUND.play('click'); show(k); }; $('mates').append(e); }
    for (const e of $('mates').children) { const k = e.dataset.id, has = owned.has(k), on = k === id;
      e.className = 'mate' + (on ? ' has on' : has ? ' has' : game.bank >= C[k].price ? ' can' : '') + (k === seen ? ' sel' : ''); e.setAttribute('aria-pressed', k === seen); e.lastElementChild.innerHTML = on ? tr('В игре') : has ? tr(/^(swift|bee)$/.test(k) ? 'Куплена' : 'Куплен') : game.coin(C[k].price); }
    const h = C[seen], me = C[id], s = $('star'), has = owned.has(seen), on = seen === id, poor = !has && game.bank < h.price, b = $('hire'), q = f => v => Math.round(Math.max(0.06, f(v) / top(f)) * 100);
    s.querySelector('img').src = HERO_PICS[seen]; s.querySelector('h3').textContent = h.name; s.querySelector('p').textContent = h.about; s.querySelector('.plus').textContent = h.plus; s.querySelector('.minus').textContent = h.minus;
    s.querySelector('dl').innerHTML = BARS.map(([n, f]) => { const a = q(f)(me), z = q(f)(h); return `<dt>${tr(n)}</dt><dd><i style="width:${Math.min(a, z)}%"></i><i class="${z > a ? 'up' : 'down'}" style="width:${Math.abs(z - a)}%"></i></dd>`; }).join(''); // сравнение с тем, кто сейчас в игре
    b.className = 'f ' + (on ? 'held' : has ? '' : poor ? 'poor' : 'gold'); b.innerHTML = on ? tr('В игре') : has ? tr('Выбрать') : poor ? tr('Не хватает {0}', game.coin(h.price - game.bank)) : tr('Купить {0}', game.coin(h.price)); b.setAttribute('aria-disabled', on || poor);
  }
  function take(k) { // купить, а если уже куплен, выбрать
    if (!Object.hasOwn(C, k)) return false; if (k === id) return true;
    if (!owned.has(k)) { if (game.bank < C[k].price) { SOUND.play('deny'); return false; } game.pay(C[k].price); owned.add(k); SOUND.play('buy'); } else SOUND.play('ready');
    id = seen = k; save(); game.changed(); draw(); return true;
  }
  function label() { // кнопка в главном меню
    const n = next(), can = n && game.bank >= C[n].price; $('who').innerHTML = `<img alt="" src="${HERO_PICS[id]}"><span>${C[id].short}<small>${tr(can ? 'Есть новый герой' : 'Сменить героя')}</small></span>${can ? '<span class="new">!</span>' : ''}`;
  }
  $('hire').onclick = () => { const had = owned.has(seen); if (take(seen) && !had) { const e = $('mates').querySelector('.sel'); e.classList.add('bought'); } };
  $('dismiss').onclick = () => game.leave();
  LANG.onChange(() => $('mates').replaceChildren());
  return { init(g) { game = g; }, get id() { return id; }, owned, save, open, take, label };
})();
