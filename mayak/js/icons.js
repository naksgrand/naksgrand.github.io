// Значки интерфейса. В разметке: <i data-icon="gear"></i>, в коде: ICON.gear.
// Рисунки нарисовал ChatGPT в стиле моделей игры, они лежат в папке art и вшиты в js/icon-pics.js (tools/icons.js).
const ICON = (() => {
  const s = body => `<svg viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`, p = (pts, fill) => `<path d="${pts}" fill="${fill}"/>`;
  const css = document.createElement('style'); css.textContent = Object.entries(ICON_PICS).map(([k, v]) => `.ic-${k}{background-image:url(${v})}`).join('\n') + `\n#logo h1{background-image:url(${ART_PICS.sign})}\n.plaque{background-image:url(${ART_PICS.plaque})}\n#totalNote.rec{background-image:url(${ART_PICS.ribbon})}\n.garland,.party #logo::after{background-image:url(${ART_PICS.garland})}`; document.head.append(css);
  return {
    ...Object.fromEntries(Object.keys(ICON_PICS).map(k => [k, `<span class="ic ic-${k}" aria-hidden="true"></span>`])),
    phone: s(p('M2 9l2-2h24l2 2v14l-2 2H4l-2-2z', '#fff6dc') + p('M6 9.5h18v13H6z', '#2b6480')),
  };
})();
document.querySelectorAll('[data-icon]').forEach(e => { e.innerHTML = ICON[e.dataset.icon]; });
