// Звуки игры. Каждый описан слоями: шум, тон, голос, звон (js/synth.js). Меняйте числа смело.
// n: сколько вариантов (чтобы не надоедало), gap: не чаще, чем раз в столько секунд, v: громкость, top: важный звук, звучит всегда
const SFX = (() => {
  const make = SYNTH.make, note = SYNTH.note;
  // выстрел из огнестрельного оружия: щелчок, хлопок, низкий толчок и эхо
  const bang = (s, { d = 0.25, f = 4000, body = 150, low = 1, crack = 1, k = 2.5, tail = 0.25, lv = 0.24 }) => make(d + tail * 0.8, s)
    .noise({ d: 0.012, f: 9000, type: 'hp', v: 0.8 * crack }).noise({ d, f: [f, 180], v: 1.5, pow: 3 }).osc({ d: d * 0.75, f: [body * 2.4, body * 0.42], v: low, pow: 2.2 }).drive(k).room(tail, 1.2, 0.72).level(lv);
  const tune = (notes, o = {}) => { const { step = 0.12, last = 0.6, type = 'tri', v = 0.5, lv = 0.16, fm } = o; const b = make(notes.length * step + last, 1); notes.forEach((q, i) => (Array.isArray(q) ? q : [q]).forEach(x => x && b.osc({ t: i * step, d: i === notes.length - 1 ? last : step * 1.9, f: note(x), type, v, a: 0.004, pow: 1.8, fm }))); return b.room(0.35, 1.3, 0.75).level(lv); };

  const shots = { // звук выстрела у каждого оружия свой
    water: s => make(0.2, s).noise({ d: 0.15, f: [900, 3600], type: 'bp', q: 3, v: 1 }).osc({ d: 0.1, f: [900, 420], v: 0.5 }).osc({ t: 0.05, d: 0.09, f: [500, 1100], v: 0.3 }).level(0.12),
    dart: s => make(0.2, s).osc({ d: 0.09, f: [520, 130], v: 1, pow: 1.5 }).noise({ d: 0.03, f: 2500, v: 0.7 }).osc({ t: 0.05, d: 0.1, f: [260, 700], v: 0.25 }).level(0.16),
    ball: s => make(0.28, s).osc({ d: 0.2, f: [330, 95], v: 1, pow: 1.6 }).osc({ d: 0.05, f: [900, 300], v: 0.5 }).noise({ d: 0.05, f: 1200, v: 0.6 }).room(0.2).level(0.18),
    nail: s => make(0.14, s).noise({ d: 0.03, f: [8000, 2500], v: 1 }).osc({ d: 0.03, f: [1400, 500], type: 'square', v: 0.5 }).ring({ t: 0.008, d: 0.12, f: 2300, v: 0.35 }).noise({ t: 0.03, d: 0.07, f: 5000, type: 'hp', v: 0.25 }).level(0.13),
    flare: s => make(0.6, s).osc({ d: 0.12, f: [300, 90], v: 1 }).noise({ d: 0.05, f: 3000, v: 0.9 }).noise({ t: 0.03, d: 0.5, f: [1400, 4200], type: 'bp', q: 2.5, v: 0.6, pow: 1.4 }).level(0.18),
    pistol: s => bang(s, { d: 0.14, f: 5200, body: 190, tail: 0.18, lv: 0.2 }),
    revolver: s => bang(s, { d: 0.26, f: 4200, body: 130, low: 1.4, tail: 0.4, k: 3.2, lv: 0.27 }),
    minismg: s => bang(s, { d: 0.075, f: 6500, body: 260, low: 0.7, tail: 0.06, lv: 0.15 }),
    smg: s => bang(s, { d: 0.09, f: 4600, body: 210, low: 0.9, tail: 0.08, lv: 0.165 }),
    drumsmg: s => bang(s, { d: 0.1, f: 3400, body: 165, low: 1.2, tail: 0.08, crack: 0.7, lv: 0.175 }),
    rifle: s => bang(s, { d: 0.12, f: 5600, body: 150, low: 1.1, tail: 0.16, k: 3, lv: 0.19 }),
    sawn: s => bang(s, { d: 0.32, f: 3300, body: 105, low: 1.5, tail: 0.35, k: 3.6, lv: 0.28 }),
    shotgun: s => { const b = bang(s, { d: 0.28, f: 4000, body: 115, low: 1.3, tail: 0.3, k: 3, lv: 0.27 }), p = make(0.42, s + 9).noise({ t: 0.24, d: 0.05, f: 2600, type: 'bp', q: 2, v: 1 }).noise({ t: 0.33, d: 0.05, f: 3600, type: 'bp', q: 2, v: 1 }).level(0.06); for (let i = 0; i < Math.min(b.b.length, p.b.length); i++) b.b[i] += p.b[i]; return b; },
    sniper: s => bang(s, { d: 0.2, f: 7500, body: 110, low: 1.2, crack: 2, tail: 0.6, k: 3.5, lv: 0.27 }),
    harpoon: s => make(0.4, s).noise({ d: 0.05, f: 2600, v: 1 }).osc({ d: 0.3, f: [190, 120], type: 'saw', v: 0.6, vib: [0.05, 38], pow: 2 }).ring({ d: 0.35, f: 620, v: 0.35 }).noise({ d: 0.25, f: [900, 3800], type: 'bp', q: 2, v: 0.6 }).level(0.21),
    heavy: s => bang(s, { d: 0.15, f: 3000, body: 105, low: 1.6, tail: 0.14, k: 3.6, lv: 0.21 }),
    autoshot: s => bang(s, { d: 0.2, f: 3600, body: 125, low: 1.2, tail: 0.12, k: 3.4, lv: 0.23 }),
    grenade: s => make(0.32, s).osc({ d: 0.22, f: [240, 62], v: 1.2, pow: 1.5 }).noise({ d: 0.09, f: [1500, 300], v: 0.9 }).ring({ d: 0.18, f: 410, v: 0.2 }).drive(1.6).room(0.2).level(0.24),
    minigun: s => bang(s, { d: 0.065, f: 4200, body: 175, low: 1, tail: 0.05, k: 3, lv: 0.15 }),
    flame: s => make(0.26, s).noise({ d: 0.25, f: [1500, 420], q: 0.6, v: 1, a: 0.04, pow: 1.3 }).noise({ d: 0.22, f: 260, v: 1.4, a: 0.03, pow: 1.3 }).level(0.1),
    rocket: s => make(0.7, s).noise({ d: 0.05, f: 3500, v: 1.2 }).osc({ d: 0.2, f: [170, 48], v: 1 }).noise({ d: 0.65, f: [500, 2900], type: 'bp', q: 0.9, v: 1, a: 0.02, pow: 1.5 }).drive(1.8).level(0.24),
    tesla: s => { const b = make(0.24, s); for (let i = 0; i < 7; i++) b.noise({ t: b.r() * 0.13, d: 0.03, f: [9000, 2500], type: 'bp', q: 1.2, v: 0.5 + b.r() }); return b.osc({ d: 0.2, f: [1900, 180], type: 'saw', v: 0.4, vib: [0.4, 95] }).osc({ d: 0.15, f: 100, type: 'square', v: 0.4 }).level(0.16); },
    beam: s => make(0.17, s).osc({ d: 0.16, f: [1380, 980], type: 'saw', v: 0.4, pow: 1.2, a: 0.006 }).osc({ d: 0.16, f: [694, 494], type: 'saw', v: 0.5, pow: 1.2, a: 0.006 }).osc({ d: 0.16, f: [2070, 1490], v: 0.5, pow: 1.2, a: 0.006 }).filter('lp', 4200).level(0.11),
    cannon: s => make(0.95, s).noise({ d: 0.03, f: 5000, v: 1 }).noise({ d: 0.7, f: [2200, 70], v: 2.2, pow: 2.6 }).osc({ d: 0.55, f: [150, 30], v: 1.8, pow: 1.6 }).drive(2.8).room(0.35, 1.7, 0.75).level(0.32),
    frost: s => make(0.2, s).noise({ d: 0.19, f: [7500, 3200], type: 'hp', v: 0.5, a: 0.02 }).ring({ d: 0.12, f: 3300, v: 0.12 }).level(0.07),
    boomer: s => make(0.45, s).noise({ d: 0.42, f: k => 500 + 900 * Math.sin(k * 18) ** 2, type: 'bp', q: 1.8, v: 1, a: 0.05 }).osc({ d: 0.08, f: [260, 110], v: 0.7 }).level(0.15),
    hive: s => make(0.3, s).osc({ d: 0.28, f: [230, 310], type: 'saw', v: 0.5, a: 0.03, vib: [0.12, 38] }).osc({ d: 0.26, f: [247, 290], type: 'saw', v: 0.4, a: 0.03 }).level(0.1),
    vortex: s => make(0.7, s).osc({ d: 0.6, f: [90, 420], v: 1, a: 0.05, vib: [0.2, 14] }).noise({ d: 0.55, f: [300, 2600], type: 'bp', q: 1.5, v: 0.8, a: 0.1 }).level(0.2),
    horn: s => make(1, s).osc({ d: 0.85, f: [98, 92], type: 'saw', v: 1, a: 0.04, pow: 0.7 }).osc({ d: 0.85, f: [147, 138], type: 'saw', v: 0.6, a: 0.04, pow: 0.7 }).osc({ d: 0.8, f: [49, 46], v: 1.1, a: 0.03, pow: 0.7 }).drive(1.6).room(0.3, 1.6, 0.6).level(0.26),
    storm: s => { const b = make(0.5, s).osc({ d: 0.16, f: [160, 1500], type: 'saw', v: 0.35, pow: 0.8 }).osc({ t: 0.05, d: 0.35, f: [180, 42], v: 1.2 }).noise({ t: 0.04, d: 0.35, f: [7000, 600], type: 'bp', q: 0.8, v: 1 }); for (let i = 0; i < 6; i++) b.noise({ t: 0.08 + b.r() * 0.25, d: 0.025, f: 6000, type: 'bp', q: 1.5, v: 0.9 }); return b.drive(1.7).room(0.25).level(0.24); },
  };

  // голоса зомби: стон (бродит), смерть. size: рост, чем больше, тем ниже и глуше
  const say = (d, s, o, lv, after) => { const b = make(d, s); o.d = o.d || d * 0.95; b.voice(o); if (after) after(b); return b.level(lv); };
  const voices = {
    walker: { n: 4, moan: s => { const q = 78 + s % 4 * 9; return say(1.1, s, { f: k => q * (1 + 0.28 * Math.sin(k * 3.1) - 0.2 * k), vowel: ['uoau', 'uou', 'oau', 'yuo'][s % 4], rough: 0.32, breath: 0.35, size: 1.12, a: 0.15 }, 0.13); },
      die: s => say(0.5, s, { f: [165 + s % 4 * 18, 70], vowel: ['ao', 'eo', 'ou', 'au'][s % 4], rough: 0.4, breath: 0.5, a: 0.01, size: 1.05 }, 0.15) },
    runner: { n: 3, moan: s => say(0.45, s, { f: k => (330 + s % 3 * 45) * (1 + 0.5 * Math.sin(k * 9) * (1 - k)), vowel: ['iei', 'eie', 'iai'][s % 3], rough: 0.45, breath: 0.6, a: 0.02, size: 0.85 }, 0.12),
      die: s => say(0.36, s, { f: [620 + s % 3 * 70, 190], vowel: ['ie', 'ia', 'ea'][s % 3], rough: 0.4, breath: 0.5, a: 0.006, size: 0.8 }, 0.13) },
    bomber: { n: 3, moan: s => { const b = make(0.6, s); for (let i = 0; i < 5; i++) b.voice({ t: i * 0.105, d: 0.1, f: [420 + i * 25 + s % 3 * 30, 300], vowel: 'ea', rough: 0.2, breath: 0.4, a: 0.01, size: 0.8 }); return b.level(0.12); }, // хихикает
      die: s => say(0.25, s, { f: [700, 320], vowel: 'ia', rough: 0.3, breath: 0.5, a: 0.005, size: 0.75 }, 0.12) },
    piglet: { n: 3, moan: s => { const b = make(0.5, s); for (let i = 0; i < 2 + s % 2; i++) b.voice({ t: i * 0.15, d: 0.13, f: [260, 180 + s % 3 * 25], vowel: 'eo', rough: 0.9, breath: 1.1, a: 0.01, size: 0.9, gurgle: 0.6 }); return b.level(0.13); }, // хрюкает
      die: s => say(0.6, s, { f: k => 760 + s % 3 * 60 + 330 * Math.sin(k * 5) - 380 * k, vowel: 'iei', rough: 0.35, breath: 0.4, a: 0.01, size: 0.85 }, 0.15) },
    brute: { n: 3, moan: s => { const b = make(0.8, s); for (let i = 0; i < 2; i++) b.voice({ t: i * 0.34, d: 0.32, f: [105, 62 + s % 3 * 6], vowel: 'uo', rough: 0.9, breath: 0.9, a: 0.02, size: 1.45, gurgle: 0.7 }); return b.level(0.17); },
      die: s => say(1.1, s, { f: k => (260 - 175 * k) * (1 + 0.12 * Math.sin(k * 20)), vowel: 'aeou', rough: 0.5, breath: 0.6, a: 0.02, size: 1.35 }, 0.23, b => b.osc({ t: 0.55, d: 0.4, f: [95, 34], v: 0.7 }).noise({ t: 0.55, d: 0.25, f: 400, v: 0.6 })) },
    spitter: { n: 3, moan: s => say(0.8, s, { f: [120, 95 + s % 3 * 14], vowel: 'yuy', rough: 0.4, breath: 0.6, gurgle: 0.95, a: 0.06 }, 0.12, b => { for (let i = 0; i < 6; i++) b.osc({ t: b.r() * 0.65, d: 0.07, f: [280 + b.r() * 250, 800], v: 0.12 }); }), // булькает
      die: s => say(0.5, s, { f: [210, 80], vowel: 'you', rough: 0.4, breath: 0.6, gurgle: 0.9, a: 0.01 }, 0.15, b => b.noise({ t: 0.08, d: 0.3, f: [1800, 300], v: 0.25 })) },
    diver: { n: 3, moan: s => { const b = say(1.2, s, { d: 0.75, f: [92, 74 + s % 3 * 6], vowel: 'uou', rough: 0.2, breath: 0.3, a: 0.08, size: 1.2 }, 0.14); b.filter('lp', 520).filter('bp', 330, 1.2); for (let i = 0; i < 7; i++) b.osc({ t: 0.5 + b.r() * 0.55, d: 0.08, f: [240 + b.r() * 200, 760], v: 0.035 }); return b.room(0.5, 0.6, 0.6).level(0.14); }, // стонет в шлеме и пускает пузыри
      die: s => say(0.7, s, { d: 0.5, f: [150, 60], vowel: 'ou', rough: 0.3, breath: 0.4, a: 0.01, size: 1.2 }, 0.17, b => b.filter('lp', 900).ring({ t: 0.02, d: 0.6, f: 330, v: 0.12 })) },
  };
  const bosses = { // рёв при появлении и в ярости, стон при гибели
    crab: s => { const b = make(1.6, s).voice({ d: 1.4, f: k => 150 - 75 * k + 20 * Math.sin(k * 40), vowel: 'aeo', rough: 0.8, breath: 1, size: 1.6, a: 0.05 }); b.drive(2); for (let i = 0; i < 9; i++) b.noise({ t: 0.05 + i * 0.12, d: 0.03, f: 2600, type: 'bp', q: 4, v: 1.6 }); return b.room(0.35, 1.8).level(0.27); }, // щёлкает клешнями
    bosun: s => make(1.8, s).voice({ d: 1.5, f: k => 72 + 34 * Math.sin(k * 3), vowel: 'uoao', rough: 0.45, breath: 0.4, size: 1.35, a: 0.08 }).drive(2).ring({ t: 0.05, d: 1.6, f: 196, parts: [1, 2, 2.4, 3, 4.5], v: 0.35 }).room(0.4, 1.8).level(0.27), // с колоколом
    jelly: s => make(1.8, s).voice({ d: 1.6, f: k => 300 + 260 * Math.sin(k * 3) + 30 * Math.sin(k * 60), vowel: 'iuiu', rough: 0.15, breath: 0.3, a: 0.15 }).osc({ d: 1.6, f: k => 610 + 500 * Math.sin(k * 3), v: 0.25, a: 0.2, vib: [0.03, 7] }).noise({ d: 1.4, f: [300, 5000], type: 'bp', q: 1.5, v: 0.25, a: 0.5, trem: 22 }).room(0.6, 2, 0.8).level(0.24), // поёт и трещит током
    captain: s => make(2, s).voice({ d: 1.8, f: k => 58 + 26 * Math.sin(k * 3) , vowel: 'uaouo', rough: 0.6, breath: 0.6, size: 1.6, a: 0.1, gurgle: 0.45 }).voice({ d: 1.6, f: k => 117 + 45 * Math.sin(k * 3), vowel: 'aou', rough: 0.5, breath: 0.4, size: 1.3, v: 0.5, a: 0.1 }).drive(2.2).room(0.4, 1.9).level(0.29),
    // общие голоса: у каждого босса в config.js записано, чей голос (voice) и насколько выше (pitch)
    beast: s => make(1.7, s).voice({ d: 1.5, f: k => 120 - 55 * k + 26 * Math.sin(k * 9), vowel: 'aoua', rough: 0.95, breath: 0.9, size: 1.5, a: 0.05, gurgle: 0.35 }).drive(2.4).room(0.35, 1.7).level(0.28),
    bird: s => { const b = make(1.5, s); for (let i = 0; i < 3; i++) b.voice({ t: i * 0.34, d: 0.32 + i * 0.12, f: k => 720 + 260 * Math.sin(k * 3) - 200 * k, vowel: 'eai', rough: 0.75, breath: 0.6, size: 0.9, a: 0.01 }); return b.drive(1.8).room(0.35, 1.7).level(0.23); }, // клёкот
    witch: s => { const b = make(1.7, s); for (let i = 0; i < 6; i++) b.voice({ t: i * 0.2, d: 0.18, f: [430 + (i % 3) * 60 - i * 22, 300], vowel: 'aia', rough: 0.35, breath: 0.6, size: 1, a: 0.01 }); return b.room(0.5, 1.9, 0.7).level(0.24); }, // хохот
    stone: s => { const b = make(1.9, s).noise({ d: 1.7, f: [420, 70], v: 1.8, a: 0.1, trem: 13 }).voice({ d: 1.6, f: k => 64 + 18 * Math.sin(k * 5), vowel: 'uou', rough: 0.9, breath: 1, size: 1.9, a: 0.08 }); for (let i = 0; i < 6; i++) b.noise({ t: 0.1 + i * 0.22, d: 0.07, f: [1500, 300], v: 1.1 }); return b.drive(2.2).room(0.4, 1.8).level(0.28); }, // скрежет
  };

  const list = {
    boom: { n: 3, gap: 0.06, v: 1, top: true, f: s => make(1, s).noise({ d: 0.02, f: 6000, v: 1 }).noise({ d: 0.8, f: [1700, 55], v: 2.4, pow: 2.4 }).osc({ d: 0.6, f: [120, 27], v: 1.7, pow: 1.6 }).drive(2.4).room(0.3, 1.6).level(0.3) },
    fall: { n: 2, gap: 0.2, v: 0.8, f: s => make(1.2, s).noise({ d: 1.1, f: [300, 90], v: 1, a: 0.2, trem: 17 }).osc({ d: 1.1, f: [62, 40], v: 0.8, a: 0.15, vib: [0.1, 9] }).drive(2).level(0.24) }, // гора гудит перед камнепадом
    hit: { n: 5, gap: 0.045, v: 0.5, f: s => make(0.09, s).noise({ d: 0.07, f: [2400 + s * 150, 500], v: 1 }).osc({ d: 0.06, f: [230, 90], v: 0.6 }).level(0.12) },
    splash: { n: 5, gap: 0.045, v: 0.75, f: s => make(0.3, s).noise({ d: 0.2, f: [1700 + s * 120, 260], v: 1.2 }).osc({ d: 0.13, f: [210 + s * 14, 55], v: 0.9 }).noise({ t: 0.04, d: 0.2, f: [700, 1900], type: 'bp', q: 3, v: 0.5 }).level(0.17) }, // зомби разлетается
    swing: { n: 3, gap: 0.1, v: 0.8, f: s => make(0.26, s).noise({ d: 0.24, f: k => 500 + 2700 * Math.sin(k * 3) ** 2, type: 'bp', q: 1.6, v: 1, a: 0.08, pow: 1.4 }).level(0.12) },
    chop: { n: 3, gap: 0.05, v: 1, f: s => make(0.34, s).noise({ d: 0.03, f: 4500, v: 1 }).osc({ d: 0.2, f: [180, 46], v: 1.3 }).noise({ d: 0.18, f: [1300, 160], v: 1.4 }).ring({ d: 0.3, f: 1050, v: 0.12 }).drive(1.8).level(0.25) },
    hurt: { n: 3, gap: 0.1, v: 1, top: true, f: s => make(0.5, s).voice({ d: 0.3, f: [215 - s % 3 * 14, 120], vowel: ['ao', 'eo', 'oa'][s % 3], rough: 0.15, breath: 0.3, a: 0.01 }).osc({ d: 0.18, f: [150, 45], v: 0.6 }).noise({ d: 0.08, f: 1200, v: 0.4 }).level(0.24) },
    fallen: { gap: 1, v: 1, top: true, f: s => make(1.3, s).voice({ d: 0.9, f: k => 235 - 140 * k, vowel: 'aouo', rough: 0.2, breath: 0.35, a: 0.02, pow: 1 }).osc({ t: 0.75, d: 0.3, f: [120, 38], v: 0.9 }).room(0.4, 1.6).level(0.24) },
    heartbeat: { gap: 0.4, v: 0.8, f: s => make(0.42, s).osc({ d: 0.13, f: [95, 42], v: 1, a: 0.008 }).osc({ t: 0.19, d: 0.16, f: [82, 38], v: 0.75, a: 0.008 }).drive(1.5).level(0.22) },
    reload: { gap: 0.1, v: 0.7, f: s => make(0.34, s).noise({ d: 0.03, f: 3000, type: 'bp', q: 3, v: 1 }).ring({ d: 0.06, f: 1700, v: 0.3 }).noise({ t: 0.18, d: 0.09, f: [900, 2600], type: 'bp', q: 2, v: 0.6 }).noise({ t: 0.27, d: 0.03, f: 2200, type: 'bp', q: 3, v: 1.1 }).level(0.11) },
    ready: { gap: 0.1, v: 0.7, f: s => make(0.16, s).noise({ d: 0.03, f: 3800, type: 'bp', q: 3, v: 1 }).noise({ t: 0.055, d: 0.035, f: 2300, type: 'bp', q: 3, v: 1.3 }).ring({ t: 0.055, d: 0.09, f: 1300, v: 0.35 }).level(0.14) },
    refill: { gap: 0.1, v: 0.6, f: s => { const b = make(0.42, s); for (let i = 0; i < 6; i++) b.osc({ t: i * 0.055 + b.r() * 0.02, d: 0.07, f: [300 + i * 60, 650 + i * 90], v: 0.6 }); return b.level(0.11); } }, // вода наливается
    charge: { gap: 0.1, v: 0.6, f: s => make(0.4, s).osc({ d: 0.38, f: [180, 1500], type: 'saw', v: 0.4, a: 0.05, hold: 0.25, vib: [0.03, 40] }).filter('lp', 2600).level(0.1) }, // электричество копится
    empty: { gap: 0.1, v: 0.7, f: s => make(0.08, s).noise({ d: 0.02, f: 3200, type: 'bp', q: 4, v: 1 }).ring({ d: 0.05, f: 2100, v: 0.3 }).level(0.09) },
    coin: { gap: 0.035, v: 0.75, f: s => make(0.42, s).ring({ d: 0.12, f: note('b5'), parts: [1, 2.01, 3.4], v: 0.7 }).ring({ t: 0.05, d: 0.36, f: note('e6'), parts: [1, 2.01, 3.4], v: 1 }).level(0.11) },
    heart: { gap: 0.1, v: 0.9, f: () => tune(['f5', 'a5', 'c6'], { step: 0.07, last: 0.4, lv: 0.13 }) },
    crate: { gap: 0.5, v: 1, top: true, f: s => { const b = make(1.7, s); for (const t of [0, 0.42, 0.84]) b.osc({ t, d: 0.2, f: note('a4'), type: 'square', v: 0.3, hold: 0.12, pow: 1 }).osc({ t: t + 0.21, d: 0.2, f: note('d5'), type: 'square', v: 0.3, hold: 0.12, pow: 1 }); return b.noise({ d: 1.6, f: [300, 900], type: 'bp', q: 1, v: 0.5, a: 0.4, trem: 13 }).filter('lp', 2800).room(0.3, 1.5).level(0.15); } }, // сигнал: летит ящик
    land: { gap: 0.2, v: 1, f: s => make(0.5, s).osc({ d: 0.25, f: [130, 38], v: 1.4 }).noise({ d: 0.2, f: [1500, 200], v: 1.3 }).noise({ t: 0.03, d: 0.04, f: 1900, type: 'bp', q: 4, v: 1.2 }).noise({ t: 0.11, d: 0.04, f: 1500, type: 'bp', q: 4, v: 0.9 }).drive(1.6).level(0.26) },
    gift: { gap: 0.2, v: 1, top: true, f: () => tune(['d5', 'f#5', 'a5', ['d6', 'a5', 'f#5']], { step: 0.075, last: 0.6, type: 'pulse', v: 0.25, lv: 0.17 }) },
    timeout: { gap: 0.2, v: 0.9, f: () => tune(['a5', 'f5', 'd5'], { step: 0.1, last: 0.3, lv: 0.13 }) },
    fuse: { gap: 0.05, v: 0.8, f: s => make(0.1, s).osc({ d: 0.07, f: 1560, type: 'square', v: 0.6, hold: 0.03 }).noise({ d: 0.09, f: 6000, type: 'hp', v: 0.4 }).level(0.12) },
    spit: { n: 2, gap: 0.08, v: 0.9, f: s => make(0.32, s).voice({ d: 0.16, f: [130, 260], vowel: 'uo', rough: 0.7, breath: 1.2, a: 0.02, gurgle: 0.6 }).noise({ t: 0.1, d: 0.15, f: [600, 2600], type: 'bp', q: 2, v: 0.8 }).level(0.18) },
    splat: { n: 3, gap: 0.06, v: 0.9, f: s => make(0.4, s).noise({ d: 0.25, f: [2100, 220], v: 1.2 }).osc({ d: 0.13, f: [280, 65], v: 0.9 }).noise({ t: 0.07, d: 0.28, f: [900, 2700], type: 'bp', q: 5, v: 0.6, trem: 31 }).level(0.18) },
    clang: { n: 3, gap: 0.05, v: 0.6, f: s => make(0.28, s).ring({ d: 0.26, f: 780 + s * 60, parts: [1, 1.51, 2.6, 4.1], v: 1 }).noise({ d: 0.015, f: 5000, v: 0.8 }).level(0.11) },
    broken: { gap: 0.1, v: 1, f: s => make(1, s).ring({ d: 0.9, f: 410, parts: [1, 1.48, 2.31, 3.7, 5.6], v: 1 }).noise({ d: 0.06, f: 4000, v: 1.2 }).ring({ t: 0.22, d: 0.5, f: 560, parts: [1, 1.48, 2.31], v: 0.5 }).ring({ t: 0.36, d: 0.4, f: 610, parts: [1, 1.48, 2.31], v: 0.3 }).level(0.2) },
    zap: { n: 2, gap: 0.05, v: 1, f: s => { const b = make(0.7, s).noise({ d: 0.06, f: 9000, v: 1.6 }).osc({ d: 0.2, f: [1700, 70], type: 'saw', v: 0.6, vib: [0.4, 80] }).noise({ d: 0.55, f: [3000, 110], v: 1.4, pow: 2.5 }); for (let i = 0; i < 8; i++) b.noise({ t: b.r() * 0.2, d: 0.02, f: 7000, type: 'bp', q: 1, v: 1.2 }); return b.drive(1.8).level(0.24); } },
    whoosh: { gap: 0.34, v: 0.9, f: s => make(0.4, s).noise({ d: 0.38, f: k => 180 + 900 * Math.sin(k * 3) ** 2, type: 'bp', q: 1.3, v: 1, a: 0.12, pow: 1.4 }).level(0.18) }, // якорь летит по кругу
    squeal: { n: 2, gap: 0.2, v: 1, f: s => make(0.55, s).voice({ d: 0.5, f: k => 420 + 480 * Math.sin(k * 2.6), vowel: 'iei', rough: 0.4, breath: 0.4, a: 0.03, size: 0.85 }).level(0.18) },
    bellow: { n: 2, gap: 0.3, v: 1, top: true, f: s => make(0.95, s).voice({ d: 0.85, f: k => 85 + 60 * Math.sin(k * 3), vowel: 'uao', rough: 0.7, breath: 0.7, a: 0.06, size: 1.5 }).drive(1.8).room(0.25, 1.4).level(0.25) },
    horn: { gap: 0.5, v: 0.9, top: true, f: s => make(2.1, s).osc({ d: 1.8, f: k => 97 * (1 + 0.03 * Math.min(1, k * 8)), type: 'saw', v: 0.5, a: 0.12, hold: 1, pow: 1.5 }).osc({ d: 1.8, f: k => 146 * (1 + 0.03 * Math.min(1, k * 8)), type: 'saw', v: 0.4, a: 0.12, hold: 1, pow: 1.5 }).osc({ d: 1.8, f: 49, v: 0.5, a: 0.1, hold: 1 }).filter('lp', 900).room(0.5, 2, 0.8).level(0.2) }, // туманный горн маяка: новая волна
    cleared: { gap: 0.5, v: 1, top: true, f: () => tune(['d5', 'a5', ['f5', 'd6']], { step: 0.13, last: 0.9, lv: 0.14, fm: [2, [1.5, 0.1]] }) },
    win: { gap: 0.5, v: 1, top: true, f: () => tune(['d4', 'd4', 'd4', ['d4', 'f#4', 'a4'], 0, ['g4', 'b4', 'd5'], 0, ['a4', 'd5', 'f#5'], 0, 0, ['d5', 'f#5', 'a5', 'd6']].map(q => q || []), { step: 0.13, last: 1.4, type: 'pulse', v: 0.3, lv: 0.2 }) },
    over: { gap: 0.5, v: 1, top: true, f: () => tune([['d5', 'f4'], 0, ['c5', 'eb4'], 0, ['bb4', 'd4'], 0, 0, ['a4', 'c#4', 'a3'], 0, 0, 0, ['d4', 'a3', 'f3', 'd3']].map(q => q || []), { step: 0.17, last: 2, lv: 0.17, fm: [1, [2, 0.3]] }) },
    record: { gap: 0.5, v: 1, top: true, f: () => tune(['a5', 'c#6', 'e6', ['a6', 'e6', 'c#6']], { step: 0.09, last: 1, lv: 0.14, fm: [3, [1, 0.05]] }) },
    task: { gap: 0.3, v: 0.9, top: true, f: () => tune(['e5', 'a5', ['c#6', 'e6']], { step: 0.08, last: 0.5, lv: 0.13 }) },
    prize: { gap: 0.08, v: 1, top: true, f: s => { const b = make(1.1, s); ['b5', 'd6', 'f#6', 'b6', 'd7'].forEach((n, i) => b.ring({ t: i * 0.065, d: 0.4, f: note(n), parts: [1, 2.01, 3.4], v: 0.6 })); return b.level(0.14); } },
    unlock: { gap: 0.5, v: 1, top: true, f: () => tune(['g5', 'b5', 'd6', 'g6', ['b6', 'g6', 'd6']], { step: 0.1, last: 1.1, lv: 0.14, fm: [3.5, [1.5, 0.05]] }) },
    gull: { n: 3, gap: 1, v: 0.35, f: s => { const b = make(1.3, s); for (let i = 0; i < 2 + s % 3; i++) b.voice({ t: i * 0.3, d: 0.27, f: k => 900 + s * 40 + 420 * Math.sin(k * 2.7) - 130 * k, vowel: 'ia', rough: 0.25, breath: 0.2, size: 0.62, a: 0.03 }); return b.filter('hp', 600).room(0.5, 2, 0.75).level(0.09); } }, // чайка
    creak: { n: 3, gap: 1, v: 0.4, f: s => make(1.5, s).osc({ d: 1.2, f: k => 95 + s * 14 + 45 * Math.sin(k * 5), type: 'saw', v: 0.5, a: 0.3, vib: [0.12, 23] }).ring({ t: 0.7, d: 0.8, f: 260 + s * 40, parts: [1, 1.48, 2.31], v: 0.35 }).filter('bp', 700, 1).room(0.5, 2, 0.75).level(0.09) }, // скрипит кран
    gust: { n: 2, gap: 1, v: 0.5, f: s => make(2.6, s).noise({ d: 2.5, f: k => 420 + 520 * Math.sin(k * 3) ** 2, type: 'bp', q: 7, v: 1, a: 0.9, pow: 1.3 }).level(0.09) }, // порыв ветра
    bubble: { n: 3, gap: 1, v: 0.55, f: s => { const b = make(1.2, s).noise({ d: 1.1, f: 190, v: 1, a: 0.3 }); for (let i = 0; i < 5; i++) b.osc({ t: b.r() * 0.9, d: 0.16, f: [75 + b.r() * 60, 260], v: 0.8, a: 0.02 }); return b.level(0.12); } }, // булькает лава
    // вступительная сценка
    talk: { n: 6, gap: 0.08, v: 0.8, f: s => make(0.17, s).voice({ d: 0.15, f: [150 + s * 37 % 60, 118 + s * 23 % 40], vowel: ['ao', 'ue', 'oa', 'ei', 'uo', 'ea'][s % 6], rough: 0.14, breath: 0.2, a: 0.015, size: 1.12 }).level(0.13) }, // Тихон бормочет
    pour: { gap: 0.5, v: 0.8, f: s => { const b = make(1.5, s).noise({ d: 1.35, f: [900, 1900], type: 'bp', q: 3, v: 0.6, a: 0.05, pow: 0.6 }); for (let i = 0; i < 26; i++) b.osc({ t: i * 0.05 + b.r() * 0.03, d: 0.06, f: [420 + i * 22 + b.r() * 120, 700 + i * 30], v: 0.5 }); return b.level(0.1); } },
    thunder: { n: 2, gap: 0.5, v: 0.9, f: s => make(2.4, s).noise({ d: 0.5, f: [2600, 200], v: 1, pow: 2 }).noise({ t: 0.1, d: 2.2, f: [320, 60], v: 1.6, a: 0.05, trem: 7 }).osc({ d: 1.6, f: [70, 32], v: 0.7, a: 0.1 }).room(0.4, 1.8).level(0.22) },
    steal: { gap: 0.5, v: 1, top: true, f: s => make(1.3, s).noise({ d: 0.05, f: 6000, v: 1 }).ring({ d: 0.7, f: 1700, v: 0.5 }).ring({ t: 0.05, d: 0.6, f: 2350, v: 0.4 }).osc({ t: 0.08, d: 1.1, f: [620, 45], type: 'saw', v: 0.6, a: 0.02, pow: 1 }).noise({ t: 0.05, d: 0.8, f: [2400, 200], v: 0.6 }).level(0.22) }, // стекло и гаснущая лампа
    crack: { gap: 0.3, v: 1, top: true, f: s => { const b = make(1.3, s).noise({ d: 0.5, f: [2400, 120], v: 2, pow: 2.4 }).osc({ d: 0.35, f: [170, 38], v: 1.5 }); for (let i = 0; i < 9; i++) b.noise({ t: b.r() * 0.35, d: 0.05, f: 900 + b.r() * 1800, type: 'bp', q: 4, v: 1.6 }); return b.noise({ t: 0.15, d: 1.1, f: [3200, 500], v: 0.6, a: 0.1 }).drive(1.8).level(0.3); } }, // лодка в щепки
    hammer: { n: 3, gap: 0.1, v: 0.9, top: true, f: s => make(0.3, s).osc({ d: 0.09, f: [240 + s * 15, 120], v: 1.3 }).noise({ d: 0.03, f: 3200, v: 0.9 }).ring({ d: 0.14, f: 1500 + s * 90, v: 0.25 }).level(0.2) }, // молоток по лодке
    bonk: { gap: 0.2, v: 1, top: true, f: s => make(0.4, s).osc({ d: 0.22, f: [520, 300], v: 1.2, pow: 2 }).osc({ d: 0.3, f: [270, 210], v: 0.7 }).noise({ d: 0.02, f: 2500, v: 0.7 }).level(0.2) },
    // расходники: пузырь появился или лопнул, бонус взят, щит отбил удар
    blub: { n: 2, gap: 0.1, v: 1, f: s => make(0.4, s).osc({ d: 0.12, f: [260 + s * 40, 900], v: 0.8, a: 0.01 }).osc({ t: 0.1, d: 0.14, f: [380 + s * 40, 1300], v: 0.8, a: 0.01 }).noise({ t: 0.22, d: 0.03, f: 5000, type: 'hp', v: 0.4 }).level(0.13) },
    bonus: { gap: 0.1, v: 1, top: true, f: () => tune(['g5', 'c6', ['e6', 'g6']], { step: 0.06, last: 0.5, lv: 0.14, fm: [2, [1, 0.05]] }) },
    guard: { gap: 0.1, v: 1, top: true, f: s => make(0.8, s).ring({ d: 0.7, f: 920, parts: [1, 1.5, 2.3, 3.6], v: 1 }).osc({ d: 0.2, f: [500, 120], v: 0.8 }).noise({ d: 0.12, f: [7000, 2000], v: 0.8 }).level(0.18) },
    click: { gap: 0.03, v: 0.8, f: s => make(0.07, s).osc({ d: 0.045, f: [620, 330], v: 1 }).noise({ d: 0.012, f: 2600, v: 0.5 }).level(0.1) },
    back: { gap: 0.03, v: 0.8, f: s => make(0.08, s).osc({ d: 0.06, f: [420, 220], v: 1 }).noise({ d: 0.012, f: 1800, v: 0.5 }).level(0.1) },
    go: { gap: 0.2, v: 1, top: true, f: () => tune(['a4', ['d5', 'f#5', 'a5']], { step: 0.08, last: 0.5, type: 'pulse', v: 0.25, lv: 0.16 }) },
    deny: { gap: 0.12, v: 0.9, f: s => make(0.26, s).osc({ d: 0.1, f: 165, type: 'square', v: 0.6, hold: 0.06 }).osc({ t: 0.12, d: 0.12, f: 131, type: 'square', v: 0.6, hold: 0.06 }).filter('lp', 1500).level(0.13) },
    buy: { gap: 0.05, v: 1, top: true, f: s => { const b = make(1.1, s).noise({ d: 0.05, f: 2400, type: 'bp', q: 2, v: 1 }).noise({ t: 0.09, d: 0.06, f: 1500, type: 'bp', q: 2, v: 1 }).ring({ t: 0.16, d: 0.9, f: note('e6'), parts: [1, 2.01, 2.76, 4.1], v: 0.9 }); for (let i = 0; i < 6; i++) b.ring({ t: 0.24 + i * 0.055 + b.r() * 0.03, d: 0.15, f: 2100 + b.r() * 1500, parts: [1, 2.3], v: 0.3 }); return b.level(0.16); } }, // касса
  };
  for (const k in shots) list['shot-' + k] = { n: ['minismg', 'smg', 'drumsmg', 'rifle', 'heavy', 'minigun', 'flame', 'water', 'nail', 'tesla', 'frost'].includes(k) ? 3 : 2, gap: 0.03, v: 0.8, top: true, f: shots[k] };
  for (const k in voices) { list['moan-' + k] = { n: voices[k].n, gap: 0.25, v: 0.8, f: voices[k].moan }; list['die-' + k] = { n: voices[k].n, gap: 0.07, v: 0.8, f: voices[k].die }; }
  for (const k in bosses) list['roar-' + k] = { gap: 0.5, v: 1, top: true, f: bosses[k] };
  return list;
})();
if (typeof module !== 'undefined') module.exports = SFX;
