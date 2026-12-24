// Язык игры. Все надписи в коде написаны по-русски, перевод ищется по русской надписи в js/words.js.
// tr('Волна {0}', 7) переводит и подставляет числа; {0|волна|волн|волны} это число со словом (для 1, для 5 и для 2).
// Новая надпись: оберните её в tr(...) и добавьте строку в words.js; проверка: node tools/lang.js.
// Хранится в браузере: mayak-lang (код языка, пусто = как на устройстве).
const LANG = (() => {
  const KEY = 'mayak-lang', $ = id => document.getElementById(id);
  const NAMES = { ru: 'Русский', en: 'English', es: 'Español', pt: 'Português', de: 'Deutsch', fr: 'Français', tr: 'Türkçe', zh: '简体中文', ja: '日本語', ko: '한국어' }, IDS = Object.keys(NAMES);
  const dict = Object.fromEntries(IDS.slice(1).map(k => [k, new Map()]));
  for (const line of WORDS.split('\n')) { const w = line.split('¦').map(s => s.trim()); if (w.length > 1) IDS.slice(1).forEach((k, i) => { if (w[i + 1]) dict[k].set(w[0], w[i + 1]); }); }
  // язык устройства: первый знакомый из списка браузера, а если такого нет, английский
  const device = () => { for (const l of navigator.languages?.length ? navigator.languages : [navigator.language || '']) { const k = l.toLowerCase().split('-')[0]; if (NAMES[k]) return k; } return 'en'; };
  let pick = ''; try { pick = localStorage.getItem(KEY) || ''; } catch (e) {} if (!NAMES[pick]) pick = '';
  let id = pick || device(), closed; const subs = [];
  const fmt = n => typeof n === 'number' ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') : n;
  // слово к числу n: в русском три формы, в остальных одна или две
  function form(n, one, many, few = many) {
    if (id !== 'ru') return (id === 'fr' ? n < 2 : n === 1) ? one : many;
    const u = n % 10, teen = n % 100 > 10 && n % 100 < 20; return teen || !u || u > 4 ? many : u === 1 ? one : few;
  }
  const fill = (s, v) => s.replace(/\{(\w+)(?:\|([^|}]+)\|([^|}]+)(?:\|([^}]+))?)?\}/g, (all, k, one, many, few) => k in v ? fmt(v[k]) + (one ? '\u00a0' + form(v[k], one, many, few) : '') : all);
  const look = s => id === 'ru' ? s.split('##')[0] : dict[id].get(s) ?? dict.en.get(s) ?? s;
  const T = (s, ...v) => v.length ? fill(look(s), v) : look(s);

  // названия и описания из config.js и надписи из index.html переводятся на месте, русский вариант запоминается
  const spots = [], RU = /[А-Яа-яЁё]/;
  (function walk(o) { for (const k in o) if (typeof o[k] === 'string') { if (RU.test(o[k])) spots.push([o, k, o[k]]); } else if (o[k] && typeof o[k] === 'object') walk(o[k]); })(CONFIG);
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (nodes.nextNode()) { const n = nodes.currentNode; if (n.parentNode.tagName !== 'SCRIPT' && RU.test(n.data)) spots.push([n, 'data', n.data.trim()]); }
  for (const e of document.body.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) if (RU.test(e.getAttribute(a))) spots.push([e, '@' + a, e.getAttribute(a)]);
  function apply() {
    document.documentElement.lang = id === 'zh' ? 'zh-Hans' : id; document.title = T('Последний маяк');
    for (const [o, k, s] of spots) if (k[0] === '@') o.setAttribute(k.slice(1), T(s)); else o[k] = T(s);
    const big = Math.max(...[...document.querySelectorAll('#logo h1 *')].map((e, i) => e.textContent.length * (i ? 1.95 : 1) * (/[\u3000-\uffff]/.test(e.textContent) ? 1.45 : 1))); // длинное название уменьшается, чтобы не вылезти за вывеску
    $('logo').style.setProperty('--fit', Math.min(1, 9.9 / big));
  }
  function set(k) { pick = NAMES[k] ? k : ''; try { if (pick) localStorage.setItem(KEY, pick); else localStorage.removeItem(KEY); } catch (e) {} id = pick || device(); apply(); subs.forEach(f => f()); draw(); }

  // ---------- окно выбора ----------
  function draw() {
    const now = document.activeElement?.dataset?.lang; if ($('langs').hidden) return;
    $('langList').replaceChildren(...['', ...IDS].map(k => {
      const b = document.createElement('button'), n = document.createElement('b'); b.dataset.lang = k; b.className = 'tongue' + (k ? '' : ' auto'); b.setAttribute('aria-pressed', k === pick);
      n.textContent = k ? NAMES[k] : T('Как на устройстве'); if (k) n.lang = k === 'zh' ? 'zh-Hans' : k; b.append(n); if (!k) { const s = document.createElement('small'); s.textContent = NAMES[device()]; s.lang = device(); b.append(s); }
      b.onclick = () => set(k); return b;
    }));
    if (now !== undefined) $('langList').querySelector(`[data-lang="${now}"]`)?.focus({ preventScroll: true });
  }
  function open(done) { closed = done; $('langs').hidden = false; draw(); $('langs').querySelector('.closeBtn').focus({ preventScroll: true }); }
  function close() { if ($('langs').hidden) return false; $('langs').hidden = true; closed?.(); return true; }
  $('langs').querySelector('.closeBtn').onclick = close;
  apply();
  return { T, fill, set, open, close, onChange(f) { subs.push(f); }, get id() { return id; }, get pick() { return pick; }, get isOpen() { return !$('langs').hidden; }, NAMES };
})(), tr = LANG.T;
