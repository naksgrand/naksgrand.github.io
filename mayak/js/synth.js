// Синтезатор: считает звуки как массивы чисел, без записей и чужих файлов. Им пользуются js/sfx.js (звуки игры) и tools/music.js (музыка).
const SYNTH = (() => {
  const SR = 32000, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // свой генератор случайных чисел: одинаковое зерно даёт одинаковый звук
  function random(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // значение, меняющееся во времени: число, [от, до] (по экспоненте) или функция от доли 0..1
  const curve = v => typeof v === 'function' ? v : Array.isArray(v) ? (v[0] > 0 && v[1] > 0 ? k => v[0] * (v[1] / v[0]) ** k : k => v[0] + (v[1] - v[0]) * k) : () => v;
  const WAVES = { sine: p => Math.sin(p * TAU), tri: p => 1 - 4 * Math.abs(p - 0.5), saw: p => 2 * p - 1, square: p => p < 0.5 ? 0.8 : -0.8, pulse: p => p < 0.2 ? 1 : -0.25 };
  // громкость ноты: a: нарастание, hold: сколько держится, потом спад; pow: крутизна спада
  const env = (t, d, a, hold, pow) => t < a ? t / a : t < a + hold ? 1 : Math.max(0, 1 - (t - a - hold) / Math.max(1e-4, d - a - hold)) ** pow;

  class Sound {
    constructor(dur, seed = 1) { this.b = new Float32Array(Math.ceil(dur * SR)); this.r = random(seed); }
    // тон: f: частота, vib: [размах, частота] дрожания, fm: [отношение, глубина] для звона
    osc({ t = 0, d, f, type = 'sine', v = 1, a = 0.002, hold = 0, pow = 2, vib, fm }) {
      const b = this.b, s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), F = curve(f), w = WAVES[type], D = fm && curve(fm[1]); let p = 0, q = 0, fr = 0;
      for (let i = 0; i < n; i++) { const x = i / SR; if (!(i & 15)) { fr = F(i / n); if (vib) fr *= 1 + vib[0] * Math.sin(x * vib[1] * TAU); } p += fr / SR; p -= Math.floor(p); let y;
        if (fm) { q += fr * fm[0] / SR; y = Math.sin(TAU * p + D(i / n) * Math.sin(TAU * q)); } else y = w(p); b[s + i] += y * v * env(x, d, a, hold, pow); }
      return this;
    }
    // шум через фильтр: type: lp, bp, hp; f: частота среза, q: острота
    noise({ t = 0, d, f, type = 'lp', q = 0.7, v = 1, a = 0.001, hold = 0, pow = 2, trem }) {
      const b = this.b, s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), F = curve(f), k = 1 / q; let l = 0, h = 0, g = 0, z1 = 0, z2 = 0;
      for (let i = 0; i < n; i++) { if (!(i & 15)) { g = Math.tan(Math.PI * clamp(F(i / n), 20, SR * 0.45) / SR); l = 1 / (1 + g * (g + k)); }
        const x = this.r() * 2 - 1, v3 = x - z2, v1 = l * z1 + g * l * v3, v2 = z2 + g * v1; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; h = x - k * v1 - v2;
        let e = env(i / SR, d, a, hold, pow); if (trem) e *= 0.5 + 0.5 * Math.sin(i / SR * trem * TAU); b[s + i] += (type === 'lp' ? v2 : type === 'bp' ? v1 * k : h) * v * e; }
      return this;
    }
    // голос: дрожащий тон и дыхание через три форманты. vowel: список гласных, между ними плавный переход
    voice({ t = 0, d, f, vowel = 'uo', v = 1, a = 0.05, hold = 0, pow = 1.2, rough = 0.2, breath = 0.2, size = 1, gurgle = 0 }) {
      const V = { a: [750, 1200, 2500], o: [480, 850, 2400], u: [320, 650, 2200], e: [520, 1750, 2500], i: [300, 2200, 2950], y: [340, 1350, 2300] }, b = this.b, s = Math.round(t * SR), n = Math.min(Math.round(d * SR), b.length - s), F = curve(f), z = new Float64Array(6), G = [0, 0, 0], A = [0, 0, 0], K = [5, 8, 11], amp = [1, 0.65, 0.3];
      let p = 0, fr = 0, jit = 0, sub = 1, gur = 1;
      for (let i = 0; i < n; i++) { const k = i / n, x = i / SR;
        if (!(i & 31)) { jit += (this.r() * 2 - 1 - jit) * 0.12; fr = F(k) * (1 + jit * rough) / SR; const m = k * (vowel.length - 1), j = Math.min(vowel.length - 1, Math.floor(m)), q = m - j, A0 = V[vowel[j]], A1 = V[vowel[Math.min(vowel.length - 1, j + 1)]]; for (let c = 0; c < 3; c++) { G[c] = Math.tan(Math.PI * clamp((A0[c] + (A1[c] - A0[c]) * q) / size, 60, 13000) / SR); A[c] = 1 / (1 + G[c] * (G[c] + 1 / K[c])); } gur = gurgle ? 1 - gurgle * (0.5 + 0.5 * Math.sin(x * (19 + 7 * jit) * TAU + 3 * jit)) : 1; }
        p += fr; if (p >= 1) { p -= 1; sub = 1 - rough * 1.6 * this.r(); } // неровные толчки связок дают хрип
        const src = ((p < 0.55 ? Math.sin(p / 0.55 * Math.PI) ** 2 : 0) * 2 - 0.62) * sub + (this.r() * 2 - 1) * breath * (0.4 + p); let y = 0;
        for (let c = 0; c < 3; c++) { const v3 = src - z[c * 2 + 1], v1 = A[c] * z[c * 2] + G[c] * A[c] * v3, v2 = z[c * 2 + 1] + G[c] * v1; z[c * 2] = 2 * v1 - z[c * 2]; z[c * 2 + 1] = 2 * v2 - z[c * 2 + 1]; y += v1 / K[c] * amp[c] * 2.2; }
        b[s + i] += y * v * gur * env(x, d, a, hold, pow); }
      return this;
    }
    // звон металла или стекла: набор негармоничных частот, высокие затухают быстрее
    ring({ t = 0, d, f, parts = [1, 2.76, 5.4, 8.93], v = 1, soft = 1 }) { parts.forEach((m, i) => { if (f * m < SR * 0.45) this.osc({ t, d: d / (1 + i * 0.55 * soft), f: f * m, v: v / (1 + i * 0.8 * soft), pow: 3 }); }); return this; }
    // перегруз: k: сила, звук становится плотнее и злее
    drive(k) { const b = this.b, n = Math.tanh(k); let p = 1e-9; for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i])); for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] / p * k) / n; return this; }
    filter(type, f, q = 0.7) { const g = Math.tan(Math.PI * f / SR), k = 1 / q, l = 1 / (1 + g * (g + k)), b = this.b; let z1 = 0, z2 = 0; for (let i = 0; i < b.length; i++) { const x = b[i], v3 = x - z2, v1 = l * z1 + g * l * v3, v2 = z2 + g * v1; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; b[i] = type === 'lp' ? v2 : type === 'bp' ? v1 * k : x - k * v1 - v2; } return this; }
    // короткое эхо помещения
    room(mix = 0.2, size = 1, fade = 0.7) { const b = this.b, w = new Float32Array(b.length); for (const ms of [29.7, 37.1, 41.1, 43.7]) { const n = Math.round(ms * size * SR / 1000), c = new Float32Array(n); let j = 0, lp = 0; for (let i = 0; i < b.length; i++) { const y = c[j]; lp += (y - lp) * 0.5; c[j] = b[i] + lp * fade; w[i] += y; if (++j === n) j = 0; } } for (let i = 0; i < b.length; i++) b[i] += w[i] * mix * 0.4; return this; }
    // уравнивает громкость: самый громкий отрезок в 40 мс получает уровень level, пики не выше peak
    level(level = 0.2, peak = 0.95) {
      const b = this.b, n = Math.round(SR * 0.04); let m = 1e-9, p = 1e-9, s = 0; for (let i = 0; i < b.length; i++) { s += b[i] * b[i]; if (i >= n) s -= b[i - n] * b[i - n]; if (s > m) m = s; const a = Math.abs(b[i]); if (a > p) p = a; }
      const k = Math.min(level / Math.sqrt(m / n), peak * 1.6 / p); for (let i = 0; i < b.length; i++) { const x = b[i] * k; b[i] = Math.abs(x) < 0.6 ? x : Math.sign(x) * (0.6 + (peak - 0.6) * Math.tanh((Math.abs(x) - 0.6) / (peak - 0.6))); }
      const e = Math.min(160, b.length); for (let i = 0; i < e; i++) b[b.length - 1 - i] *= i / e; return this;
    }
  }
  const note = s => { const m = /^([a-g])(#|b)?(-?\d)$/i.exec(s); return 440 * 2 ** (({ c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + (+m[3] - 4) * 12 - 9) / 12); };
  return { SR, Sound, note, random, make: (dur, seed) => new Sound(dur, seed) };
})();
if (typeof module !== 'undefined') module.exports = SYNTH;
