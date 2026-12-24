// Звук игры: громкость, музыка, фон карты и проигрывание звуков. Сами звуки описаны в sfx.js, музыка лежит в music.js.
const SOUND = (() => {
  let ac, master, musicBus, fxBus, tone, level = { all: 1, music: 0.6, fx: 1 }, ear = { x: 0, z: 0 }, live = 0, asleep = false;
  const last = {}, bank = {}, left = {}, MAX = 26; // MAX: сколько звуков может звучать одновременно
  const GAIN = { music: 0.62, fx: 0.85 };

  // ---------- включение: браузер разрешает звук только после касания ----------
  function init() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch (e) { return; }
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.16;
      master = ac.createGain(); fxBus = ac.createGain(); musicBus = ac.createGain(); tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 18000; tone.Q.value = 0.3;
      musicBus.connect(tone); tone.connect(master); fxBus.connect(master); master.connect(comp); comp.connect(ac.destination); volume(); tune(); place();
    }
    if (ac.state !== 'running' && !asleep) ac.resume().catch(() => {});
  }
  for (const k of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, init, true);
  function sleep(v) { asleep = v; if (!ac) return; (v ? ac.suspend() : ac.resume()).catch(() => {}); } // свернули игру: тишина
  document.addEventListener('visibilitychange', () => sleep(document.hidden));
  function volume(all, music, fx) { if (all !== undefined) level = { all, music, fx }; if (!ac) return; const t = ac.currentTime; master.gain.setTargetAtTime(level.all, t, 0.02); musicBus.gain.setTargetAtTime(level.music * GAIN.music, t, 0.02); fxBus.gain.setTargetAtTime(level.fx * GAIN.fx, t, 0.02); if (level.all * level.music > 0) tune(); }

  // ---------- звуки ----------
  // Звук считается один раз и хранится в памяти. Заранее, понемногу, пока игрок смотрит в меню
  const wave = (k, i) => (bank[k] = bank[k] || [])[i] || (bank[k][i] = { pcm: SFX[k].f(i + 1).b });
  const ready = (k, i) => { const w = wave(k, i); if (!w.buf) { w.buf = ac.createBuffer(1, w.pcm.length, SYNTH.SR); w.buf.getChannelData(0).set(w.pcm); w.pcm = null; } return w.buf; };
  const queue = Object.keys(SFX).flatMap(k => Array.from({ length: SFX[k].n || 1 }, (_, i) => [k, i]));
  // самые долгие считаются первыми, пока экран только появляется: иначе картинка в меню на миг замирала бы
  const LONG = /^(over|unlock|win|record|roar-|broken|cleared|horn|prize|crate|buy)/, heavy = q => LONG.test(q[0]) ? 0 : 1; queue.sort((a, b) => heavy(a) - heavy(b));
  function warm() { const t = performance.now(); while (queue.length && (!heavy(queue[0]) || performance.now() - t < 3)) wave(...queue.shift()); if (queue.length) setTimeout(warm, 25); } setTimeout(warm, 60);
  // o.at: откуда звук (тише издалека, слышно сторону), o.v: громче или тише, o.rate: выше или ниже
  function play(k, o = {}) {
    const d = SFX[k]; if (!d || !ac || ac.state !== 'running' || !(level.all * level.fx)) return false; const t = ac.currentTime; if (last[k] !== undefined && t - last[k] < d.gap) return false; if (live >= MAX && !d.top) return false;
    let v = d.v * (o.v || 1), side = 0; if (o.at) { const dx = o.at.x - ear.x, far = Math.hypot(dx, o.at.z - ear.z); v *= 1 / (1 + (far / 11) ** 2); if (v < 0.04) return false; side = Math.max(-0.8, Math.min(0.8, dx / 16)); }
    last[k] = t; const n = d.n || 1; let i = Math.floor(Math.random() * n); if (n > 1 && i === left[k]) i = (i + 1) % n; left[k] = i;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = ready(k, i); s.playbackRate.value = (o.rate || 1) * (n > 1 ? 0.95 + Math.random() * 0.1 : 1); g.gain.value = v; s.connect(g);
    let end = g; if (side && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = side; g.connect(p); end = p; } end.connect(fxBus); live++; s.onended = () => { live--; end.disconnect(); }; s.start(); return true;
  }

  // ---------- музыка ----------
  let want = '', soft = 'full', now = null, songs = []; const decoding = {};
  const SOFT = { full: [1, 18000], rest: [0.8, 1500], pause: [0.45, 600] }; // громкость и глухота: бой, передышка между волнами, пауза
  function load(k) {
    const have = songs.find(q => q.k === k); if (have) { songs = [...songs.filter(q => q !== have), have]; return Promise.resolve(have.buf); } if (decoding[k]) return decoding[k];
    const s = atob(MUSIC[k].mp3), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return decoding[k] = new Promise((ok, no) => { const p = ac.decodeAudioData(b.buffer, ok, no); p?.catch?.(() => {}); }).then(buf => { delete decoding[k]; songs.push({ k, buf }); if (songs.length > 2) songs.shift(); return buf; }, e => { delete decoding[k]; throw e; }); // в памяти не больше двух дорожек
  }
  function fade(q, time) { const t = ac.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, time / 3); q.s.stop(t + time * 1.6); }
  function tune() {
    if (!ac || (now && now.k === want)) return; if (now) { fade(now, want ? 0.7 : 0.35); now = null; } if (!want || !(level.all * level.music)) return; const k = want;
    load(k).then(buf => { if (want !== k || now) return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime, L = MUSIC[k].len; s.buffer = buf; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + L; // запись замкнута в кольцо, поэтому стык не слышен
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 0.25); s.connect(g); g.connect(musicBus); s.start(t, 0.25); s.onended = () => g.disconnect(); now = { k, s, g }; mellow(); }).catch(() => {});
  }
  function mellow() { if (!ac) return; const [v, f] = SOFT[soft], t = ac.currentTime; tone.frequency.setTargetAtTime(f, t, 0.12); if (now) { now.g.gain.cancelScheduledValues(t); now.g.gain.setTargetAtTime(v, t, 0.15); } }
  function music(k, how = 'full') { if (k !== want) { want = k; if (k && ac) tune(); else if (now && !k) { fade(now, 0.5); now = null; } } if (how !== soft) { soft = how; mellow(); } }

  // ---------- фон карты: море, чайки, ветер, лава ----------
  let ground = 'island', bed = null, callT = 6;
  const BEDS = { island: { f: 420, v: 0.06, wave: 0.13, deep: 0.035 }, port: { f: 300, v: 0.055, wave: 0.17, deep: 0.03 }, ice: { f: 650, v: 0.05, wave: 0.09, deep: 0.035, type: 'bandpass', gust: 330 }, volcano: { f: 130, v: 0.16, wave: 0.31, deep: 0.05 },
    beach: { f: 520, v: 0.075, wave: 0.12, deep: 0.05 }, swamp: { f: 240, v: 0.07, wave: 0.11, deep: 0.03 }, park: { f: 360, v: 0.04, wave: 0.15, deep: 0.02 }, seabed: { f: 180, v: 0.13, wave: 0.08, deep: 0.06 }, cave: { f: 420, v: 0.06, wave: 0.07, deep: 0.04, type: 'bandpass', gust: 160 }, dark: { f: 1500, v: 0.07, wave: 0.1, deep: 0.03, type: 'bandpass', gust: 500 } };
  let hiss; function place() {
    if (!ac) return; const B = BEDS[ground] || BEDS.island, t = ac.currentTime; if (bed) { const o = bed; o.g.gain.setTargetAtTime(0, t, 0.2); o.l.stop(t + 1.5); o.s.stop(t + 1.5); o.s.onended = () => o.g.disconnect(); }
    if (!hiss) { hiss = ac.createBuffer(1, SYNTH.SR * 4, SYNTH.SR); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), a = ac.createGain(); s.buffer = hiss; s.loop = true; f.type = B.type || 'lowpass'; f.frequency.value = B.f; f.Q.value = B.type ? 2 : 0.5; g.gain.value = 0; g.gain.setTargetAtTime(B.v, t, 0.5); l.frequency.value = B.wave; a.gain.value = B.deep; l.connect(a); a.connect(g.gain);
    if (B.gust) { const w = ac.createGain(); w.gain.value = B.gust; l.connect(w); w.connect(f.frequency); } s.connect(f); f.connect(g); g.connect(fxBus); s.start(); l.start(); bed = { s, g, l };
  }
  const CALLS = { island: 'gull', port: 'creak', ice: 'gust', volcano: 'bubble', beach: 'gull', swamp: 'bubble', park: 'creak', seabed: 'bubble', cave: 'creak', dark: 'gust' };

  // ---------- что звучит в игре ----------
  const VOICED = ['walker', 'runner', 'bomber', 'piglet', 'brute', 'spitter', 'diver']; let moanT = 1, beatT = 0;
  return {
    init, volume, play, music, sleep, get ready() { return !queue.length; }, // ready: все звуки посчитаны
    map(id) { if (id === ground && bed) return; ground = id; place(); },
    // каждый кадр: где герой, кто рядом стонет, сердцебиение при малом здоровье, голоса фона
    tick(dt, S, playing) {
      ear.x = S.x; ear.z = S.z; if (!ac || ac.state !== 'running') return;
      if ((callT -= dt) < 0) { callT = 7 + Math.random() * 11; play(CALLS[ground], { at: { x: S.x + (Math.random() - 0.5) * 24, z: S.z - 6 } }); }
      if ((moanT -= dt) < 0) { const n = S.foes.length; moanT = (playing ? 0.35 + 1.5 / (1 + n * 0.12) : 3) * (0.6 + Math.random() * 0.8); const near = S.foes.filter(f => f.hp > 0 && VOICED.includes(f.type) && Math.hypot(f.x - S.x, f.z - S.z) < 15); if (near.length) { const f = near[Math.floor(Math.random() * near.length)]; play('moan-' + f.type, { at: f, v: playing ? 0.75 : 0.4, rate: 1.08 - (f.size - 1) * 0.5 }); } }
      if (playing && S.hp > 0 && S.hp <= 25) { if ((beatT -= dt) < 0) { beatT = 0.85; play('heartbeat'); } } else beatT = 0;
    },
    shot(gun) { play('shot-' + gun); },
    coin(k) { play('coin', { rate: 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, Math.floor((k - 1) / 2))] / 12) }); }, // k: сколько монет подряд, тон растёт
    reload(gun) { play(gun === 'water' || gun === 'flame' ? 'refill' : ['tesla', 'beam', 'storm'].includes(gun) ? 'charge' : 'reload'); },
    kill(f) { play('splash', { at: f }); play(f.c.boss ? 'roar-' + (f.c.voice || f.type) : 'die-' + f.type, { at: f, rate: f.c.boss ? 0.8 * (f.c.pitch || 1) : 1 }); },
    roar(f) { play(f.c.boss ? 'roar-' + (f.c.voice || f.type) : f.type === 'piglet' ? 'squeal' : 'bellow', { at: f.c.boss ? undefined : f, rate: (f.rage ? 1.12 : 1) * (f.c.pitch || 1) }); },
  };
})();
