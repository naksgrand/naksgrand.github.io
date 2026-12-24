// Настройки игрока: хранение, готовые наборы графики и экран настроек.
// Применяет их game.js: он подписан через SETTINGS.onChange.
const SETTINGS = (() => {
  const KEY = 'mayak-settings', touch = matchMedia('(pointer: coarse)').matches;
  const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  // Что включает каждый уровень качества
  const PRESETS = {
    low:  { shadows: 'blob', res: 'low',  grass: 'none', fx: 'low', glow: false },
    mid:  { shadows: 'mid',  res: 'mid',  grass: 'few',  fx: 'high', glow: true },
    high: { shadows: 'high', res: 'high', grass: 'full', fx: 'high', glow: true },
  };
  const BASE = { ...PRESETS[touch ? 'mid' : 'high'], fps: '60', adapt: true, showFps: false, shake: true, volume: 100, music: 60, sfx: 100, vibro: true,
    auto: load('mayak-auto') === null ? touch : load('mayak-auto') === '1', stick: 'float', swap: false, tsize: 'm', allMaps: false };
  let v = { ...BASE }; try { const old = JSON.parse(load(KEY) || '{}'); for (const k in BASE) if (typeof old[k] === typeof BASE[k]) v[k] = old[k]; if (old.res && old.glow === undefined) v.glow = old.res !== 'low'; /* настройки, сохранённые до появления сияния */ } catch (e) {}
  const subs = [];
  const quality = () => Object.keys(PRESETS).find(q => Object.keys(PRESETS[q]).every(k => PRESETS[q][k] === v[k])) || '';
  function set(patch) { Object.assign(v, patch); save(KEY, JSON.stringify(v)); subs.forEach(f => f(v, patch)); draw(); }

  // Описание экрана: вкладки и строки
  const TABS = [
    { name: 'Графика', rows: [
      { title: 'Качество', key: 'quality', opts: [['low', 'Низкое'], ['mid', 'Среднее'], ['high', 'Высокое']], note: () => quality() ? '' : 'Сейчас свой набор' },
      { title: 'Кадров в секунду', key: 'fps', opts: [['30', '30'], ['60', '60'], ['120', '120'], ['max', 'Макс.']], note: () => ({ 30: 'Бережёт батарею', 60: 'Плавно', 120: 'Для экранов 120 Гц', max: 'Сколько потянет экран' })[v.fps] },
      { title: 'Тени', key: 'shadows', opts: [['none', 'Нет'], ['blob', 'Простые'], ['mid', 'Обычные'], ['high', 'Чёткие']] },
      { title: 'Чёткость картинки', key: 'res', opts: [['low', 'Низкая'], ['mid', 'Средняя'], ['high', 'Полная']] },
      { title: 'Трава', key: 'grass', opts: [['none', 'Нет'], ['few', 'Немного'], ['full', 'Вся']] },
      { title: 'Брызги и осколки', key: 'fx', opts: [['low', 'Меньше'], ['high', 'Все']] },
      { title: 'Сияние и мягкий свет', key: 'glow', note: () => 'Светятся огонь, лампы и выстрелы' },
      { title: 'Упрощать картинку, если тормозит', key: 'adapt' },
      { title: 'Показывать счётчик кадров', key: 'showFps' },
    ] },
    { name: 'Управление', rows: [
      { title: 'Обучение', act: 'Пройти', note: () => 'Тихон покажет всё за минуту', need: () => !document.getElementById('menu').hidden, run: () => learn() },
      { title: 'Автоприцел', key: 'auto', note: () => 'Герой сам стреляет в ближайшего врага' },
      { title: 'Стики на экране', key: 'stick', touch: true, opts: [['float', 'Под пальцем'], ['fixed', 'На месте']] },
      { title: 'Размер кнопок', key: 'tsize', touch: true, opts: [['s', 'Меньше##размер'], ['m', 'Обычный'], ['l', 'Крупнее']] },
      { title: 'Поменять стороны', key: 'swap', touch: true, note: () => 'Бег справа, стрельба слева' },
      { keys: true },
    ] },
    { name: 'Звук', rows: [
      { title: 'Общая громкость', key: 'volume', range: true },
      { title: 'Музыка', key: 'music', range: true },
      { title: 'Звуки', key: 'sfx', range: true, note: () => 'Выстрелы, зомби, кнопки' },
      { title: 'Вибрация', key: 'vibro', touch: true, need: () => !!navigator.vibrate },
      { title: 'Тряска экрана', key: 'shake' },
    ] },
    { name: 'История', need: () => !document.getElementById('menu').hidden, get rows() { // сценки, которые игрок уже видел
      const row = (id, title, note, lock) => { const ok = v.allMaps || INTRO.saw(id); return { title: ok || id === 'end' ? title : '???', act: 'Смотреть', shut: !ok, note: () => ok ? note : lock, run: () => story(id) }; };
      return [row('start', 'Как погас маяк', 'Начало истории', 'Покажут перед первым боем'), ...Object.keys(CONFIG.maps).slice(1).map(id => row(id, CONFIG.maps[id].name, 'Тихон плывёт дальше', 'Покажут, когда вы доберётесь до новой карты')), row('end', 'Огонь возвращается', 'Конец истории', 'Победите Капитана Спрута у Чёрного маяка')];
    } },
    { name: 'Проверка', rows: [ // только на время разработки, перед выпуском игры убрать
      { title: 'Открыть все карты', key: 'allMaps', note: () => 'Чтобы посмотреть их сразу' },
    ] },
  ];
  const KEYS = [['WASD или стрелки', 'бежать'], ['Левая кнопка мыши', 'стрелять'], ['Правая кнопка или пробел', 'удар холодным оружием'], ['R', 'перезарядка'], ['Q', 'автоприцел'], ['Esc', 'пауза']];
  let tab = 0, root, onClose, learn = () => {}, story = () => {};
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = tr(text); return e; };
  const val = k => k === 'quality' ? quality() : v[k];
  function draw() {
    if (!root || root.hidden) return;
    const tabs = root.querySelector('.tabs'), body = root.querySelector('.rows'), focus = document.activeElement?.dataset?.f, hid = t => t.need && !t.need(), top = body.scrollTop, isTouch = document.body.classList.contains('touch');
    if (hid(TABS[tab])) tab = 0;
    tabs.replaceChildren(...TABS.map((t, i) => { if (hid(t)) return ''; const b = el('button', 'tab', t.name); b.dataset.f = 't' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === tab); b.onclick = () => { tab = i; body.scrollTop = 0; draw(); }; return b; }));
    body.replaceChildren(...TABS[tab].rows.filter(r => (!r.touch || isTouch) && (!r.need || r.need()) && !(r.keys && isTouch)).map(r => {
      if (r.keys) { const d = el('dl', 'keys'); KEYS.forEach(([a, b]) => d.append(el('dt', '', a), el('dd', '', b))); return d; }
      const row = el('div', 'opt'), name = el('div', 'optName', r.title), note = r.note && r.note(); if (note) name.append(el('small', '', note)); row.append(name);
      if (r.opts) { const g = el('div', 'seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', tr(r.title));
        r.opts.forEach(([k, label]) => { const b = el('button', '', label); b.dataset.f = r.key + k; b.setAttribute('aria-pressed', val(r.key) === k); b.onclick = () => set(r.key === 'quality' ? PRESETS[k] : { [r.key]: k }); g.append(b); }); row.append(g); }
      else if (r.act) { const b = el('button', 'f setAct', r.act); b.dataset.f = 'act' + r.title; b.disabled = !!r.shut; b.setAttribute('aria-label', tr(r.title) + ': ' + tr(r.act)); b.onclick = r.run; row.append(b); }
      else if (r.range) { const w = el('div', 'range'), i = el('input'), o = el('output', '', v[r.key] + '%'); Object.assign(i, { type: 'range', min: 0, max: 100, step: 5, value: v[r.key] }); i.dataset.f = r.key; i.setAttribute('aria-label', tr(r.title)); i.style.setProperty('--v', v[r.key] + '%');
        i.oninput = () => { v[r.key] = +i.value; o.textContent = i.value + '%'; i.style.setProperty('--v', i.value + '%'); subs.forEach(f => f(v, { [r.key]: v[r.key] })); }; i.onchange = () => { save(KEY, JSON.stringify(v)); if (r.key !== 'music') SOUND.play('click'); }; w.append(i, o); row.append(w); }
      else { const b = el('button', 'toggle'); b.dataset.f = r.key; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', v[r.key]); b.setAttribute('aria-label', tr(r.title)); b.append(el('i')); b.onclick = () => set({ [r.key]: !v[r.key] }); row.append(b); }
      return row;
    }));
    body.scrollTop = top; if (focus) root.querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
  }
  return {
    get v() { return v; }, touch, set, quality, onChange(f) { subs.push(f); }, onLearn(f) { learn = f; }, onStory(f) { story = f; },
    open(done) { root = document.getElementById('settings'); onClose = done; root.hidden = false; root.querySelector('.closeBtn').onclick = this.close; root.querySelector('.resetBtn').onclick = () => set({ ...BASE, auto: touch }); draw(); },
    close() { if (!root || root.hidden) return false; root.hidden = true; onClose?.(); return true; },
    get isOpen() { return !!root && !root.hidden; },
  };
})();
