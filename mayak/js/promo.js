// Промокоды. Самих кодов в игре нет: файлы игры может открыть любой, поэтому в promos (config.js) лежат только отпечатки.
// Отпечаток нарочно считается медленно, чтобы коды нельзя было быстро подобрать. Новый код: node tools/promo.js
const PROMO = {
  rounds: 300000,
  // регистр, пробелы и дефисы не важны; русские буквы, похожие на латинские, считаются теми же, Я это YA
  norm: s => s.normalize('NFKC').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/Я/g, 'YA').replace(/[АВЕКМНОРСТУХ]/g, c => 'ABEKMHOPCTYX'['АВЕКМНОРСТУХ'.indexOf(c)]),
  async hash(s) {
    const b = t => new TextEncoder().encode(t), key = await crypto.subtle.importKey('raw', b(PROMO.norm(s)), 'PBKDF2', false, ['deriveBits']);
    const h = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b('mayak-promo'), iterations: PROMO.rounds }, key, 128);
    return [...new Uint8Array(h)].map(v => v.toString(16).padStart(2, '0')).join('');
  },
};
