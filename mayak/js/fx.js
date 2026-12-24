// Свет и эффекты: сияние, тени облаков, вода, взрывы, дым, вспышки, искры.
// Игра только говорит, что случилось (FX.boom, FX.shot, FX.dust…), а как это выглядит, решается здесь.
const FX = (() => {
  const T = THREE, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  // Общие для всех материалов числа; меняются раз в кадр или при смене карты
  const u = { uTime: { value: 0 }, uNoise: { value: null }, uCloud: { value: 0.3 }, uLift: { value: 1 }, uRim: { value: new T.Color('#ffffff') }, uCool: { value: new T.Color('#8090b0') }, uTile: { value: null }, uTileK: { value: new T.Vector2(0.07, 0) }, uTileGlow: { value: new T.Color(0, 0, 0) } };
  let renderer, scene, camera, low = false, on = false, ground = () => 0;

  // Плавный шум, который повторяется без швов: из него тени облаков, пятна на земле и рябь
  function noise(n = 128) {
    let seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, sum = new Float32Array(n * n);
    for (const [cells, k] of [[4, 0.5], [8, 0.27], [16, 0.15], [32, 0.08]]) { const g = Float32Array.from({ length: cells * cells }, r), s = n / cells;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x / s, b = y / s, i = Math.floor(a), j = Math.floor(b), q = t => t * t * (3 - 2 * t), fx = q(a - i), fy = q(b - j), at = (p, o) => g[(p % cells) + (o % cells) * cells]; sum[x + y * n] += k * ((at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy); } }
    const d = new Uint8Array(n * n * 4); sum.forEach((v, i) => { const c = Math.max(0, Math.min(255, (v - 0.5) * 420 + 128)); d.set([c, c, c, 255], i * 4); });
    const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  u.uNoise.value = noise();

  // ---------- материалы ----------
  // Обычный матовый материал с добавками. kind: model (светлый край и тень у ног), ground (пятна и мокрый берег), grass (качается на ветру)
  // bend: руки и ноги гнутся в суставе прямо на видеокарте, лишних деталей для этого не нужно.
  // У толпы угол и высота сустава лежат в атрибуте aBend, у героя в числе bend
  const BEND = one => `${one ? 'uniform' : 'attribute'} vec2 aBend; mat2 fold(float y) { float a = aBend.x * smoothstep(aBend.y + .1, aBend.y - .1, y), c = cos(a), s = sin(a); return mat2(c, s, -s, c); }`;
  const FOLD = 'vec2 fq = fold(position.y) * vec2(transformed.y - aBend.y, transformed.z); transformed.y = fq.x + aBend.y; transformed.z = fq.y;';
  function shadowBend(bend) { const one = bend !== true, m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = s => { if (one) s.uniforms.aBend = bend; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND(one)).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FOLD); }; m.customProgramCacheKey = () => 'bend' + one; return m; }
  function lit(m, kind = 'model', bend = null) {
    const one = bend && bend !== true;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); if (one) s.uniforms.aBend = bend;
      if (bend) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND(one)).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal.yz = fold(position.y) * objectNormal.yz;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FOLD);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform float uTime;')
        .replace('#include <project_vertex>', (kind === 'grass' ? `
          vec4 root = instanceMatrix * vec4(0., 0., 0., 1.); float bend = max(0., position.y); transformed.xz += bend * vec2(sin(uTime * 1.7 + root.x * .35 + root.z * .2), cos(uTime * 1.3 + root.z * .4)) * .22;` : '') + `
          vec4 wp0 = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            wp0 = instanceMatrix * wp0;
          #endif
          vWp = (modelMatrix * wp0).xyz;
          #include <project_vertex>`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nuniform float uTime, uCloud; uniform sampler2D uNoise; uniform vec3 uRim, uCool;' + (kind === 'ground' ? ' uniform sampler2D uTile; uniform vec2 uTileK; uniform vec3 uTileGlow;' : ''))
        .replace('#include <opaque_fragment>', `
          float cloud = smoothstep(.46, .66, texture2D(uNoise, vWp.xz * .011 + uTime * vec2(.0042, .0022)).r) * uCloud;
          outgoingLight = mix(outgoingLight, outgoingLight * uCool, cloud);
          ` + (kind === 'model' ? `
          float feet = smoothstep(-.15, 1.15, vWp.y); outgoingLight *= mix(uCool * .8, vec3(1.), feet);
          float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6); outgoingLight += rim * uRim * (diffuseColor.rgb * .75 + .06) * (.35 + .65 * feet);
          ` : kind === 'ground' ? `
          float spot = texture2D(uNoise, vWp.xz * .043).r, fine = texture2D(uNoise, vWp.zx * .19).r;
          outgoingLight *= .86 + .2 * spot + .1 * fine; outgoingLight *= mix(vec3(.52, .6, .66), vec3(1.), smoothstep(-.62, -.06, vWp.y));
          vec4 tile = texture2D(uTile, vWp.xz * uTileK.x); outgoingLight *= tile.rgb * 2.; float hot = tile.a * (.75 + .25 * sin(uTime * 1.3 + spot * 14.));
          if (uTileK.y > 0.) hot = texture2D(uTile, vWp.xz * uTileK.x + .09 * vec2(texture2D(uNoise, vWp.xz * .035 + uTime * .013).r, texture2D(uNoise, vWp.zx * .035 - uTime * .011).r)).a * (.35 + .9 * spot);
          outgoingLight += hot * uTileGlow * smoothstep(-.4, .0, vWp.y);
          ` : kind === 'decor' ? `
          outgoingLight *= .8 + .3 * smoothstep(0., .45, vWp.y);
          ` : `
          outgoingLight *= .62 + .55 * smoothstep(0., .5, vWp.y);
          `) + '#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'fx-' + kind + (bend ? one ? '-one' : '-bend' : ''); return m;
  }

  // Вода: сетка из неровных треугольников, волны поднимают вершины, цвет зависит от расстояния до берега
  const shoreTex = new T.DataTexture(new Uint16Array(512 * 4), 512, 1, T.RGBAFormat, T.HalfFloatType); shoreTex.wrapS = T.RepeatWrapping; shoreTex.magFilter = shoreTex.minFilter = T.LinearFilter;
  const w = { uShore: { value: shoreTex }, uFoam: { value: new T.Color() }, uShallow: { value: new T.Color() }, uDeep: { value: new T.Color() }, uHot: { value: 0 }, uEdge: { value: 0.98 } };
  function waterGeo() {
    const pos = [], n = 84, rad = [0]; for (let r = 9; r < 160; r *= r < 52 ? 1.055 : 1.16) rad.push(r); let q = 5; const r01 = () => (q = q * 16807 % 2147483647) / 2147483647 - 0.5;
    const v = rad.map((r, k) => Array.from({ length: n }, (_, i) => { const a = (i + (k % 2) * 0.5 + r01() * 0.55) / n * Math.PI * 2, d = r * (1 + (k ? r01() * 0.035 : 0)); return [Math.cos(a) * d, 0, Math.sin(a) * d]; }));
    for (let k = 1; k < rad.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [v[k][i], v[k][j], v[k + 1][i], v[k + 1][j]]; if (k % 2) pos.push(...a, ...b, ...c, ...b, ...d, ...c); else pos.push(...a, ...d, ...c, ...a, ...b, ...d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
  }
  function water() {
    const m = new T.MeshLambertMaterial({ flatShading: true, side: T.DoubleSide });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, w);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uTime;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += .11 * sin(position.x * .62 + uTime * 1.1) + .09 * sin(position.z * .8 - uTime * .9 + position.x * .25) + .05 * sin(position.x * 1.9 + position.z * 1.4 + uTime * 1.9); vWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uTime, uCloud, uHot, uEdge; uniform sampler2D uNoise, uShore; uniform vec3 uFoam, uShallow, uDeep, uCool;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float ang = atan(vWp.z, vWp.x) / 6.2831853; float off = length(vWp.xz) - texture2D(uShore, vec2(ang, .5)).r * uEdge;
          float nz = texture2D(uNoise, vWp.xz * .06 + uTime * .012).r;
          diffuseColor.rgb = mix(uShallow, uDeep, smoothstep(0., 9., off + (nz - .5) * 5.));`)
        .replace('#include <opaque_fragment>', `
          float glint = pow(clamp(dot(normal, normalize(normalize(vViewPosition) + (viewMatrix * vec4(.45, .84, .3, 0.)).xyz)), 0., 1.), 90.);
          outgoingLight += glint * .35 * (1. - uHot) * uFoam;
          float edge = texture2D(uNoise, vWp.xz * .17 - uTime * .02).r, run = fract(off * .28 + (nz - .5) * 1.6 + uTime * .13);
          float lace = texture2D(uNoise, vWp.zx * .33 + uTime * .03).r, swell = .28 + .16 * sin(uTime * 1.3 + ang * 40.);
          float foam = smoothstep(.06, .0, off + (edge - .5) * .8 - swell) + smoothstep(.0, .03, run - .84 - edge * .16) * smoothstep(.45, .5, lace) * (1. - smoothstep(1.2, 4., off)) * .55 * step(.3, off);
          outgoingLight = mix(outgoingLight, uFoam * mix(.95, 1.5, uHot), clamp(foam, 0., 1.) * .8);
          outgoingLight += uHot * diffuseColor.rgb * (.55 + .8 * smoothstep(.45, .8, nz));
          float tilt = dot(normal, normalize((viewMatrix * vec4(.55, .5, .35, 0.)).xyz)); outgoingLight *= .86 + .24 * smoothstep(.5, .95, tilt);
          float cloud = smoothstep(.46, .66, texture2D(uNoise, vWp.xz * .011 + uTime * vec2(.0042, .0022)).r) * uCloud; outgoingLight = mix(outgoingLight, outgoingLight * uCool, cloud);
          #include <opaque_fragment>`);
    };
    const o = new T.Mesh(waterGeo(), m); o.position.y = -0.62; o.receiveShadow = false; return o;
  }

  // ---------- частицы ----------
  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), C = new T.Color();
  function pool(geo, mat, cap) {
    const o = new T.InstancedMesh(geo, mat, cap); o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.count = 0; scene.add(o); return o;
  }
  const add = (o, c) => { if (o.count < o.instanceMatrix.count) { o.setMatrixAt(o.count, M); o.setColorAt(o.count++, c); } };
  const done = o => { o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; o.visible = o.count > 0; };
  // Мягкое пятно света или тени. flat: лежит на земле, иначе всегда повёрнуто к камере
  const spotMat = (flat, dark, shape) => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: true, blending: dark ? T.NormalBlending : T.AdditiveBlending, polygonOffset: flat, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `varying vec2 vU; varying vec3 vC; void main() { vU = position.xy; vC = instanceColor;
      ${flat ? 'gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position.x, 0., -position.y, 1.);' : `
      vec4 c = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy * length(instanceMatrix[0].xyz); c.xyz += normalize(-c.xyz) * (.5 + .8 * length(instanceMatrix[0].xyz)); gl_Position = projectionMatrix * c;`} }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main() { float d = length(vU), a = max(0., 1. - d);
      ${shape || 'a = a * a;'} gl_FragColor = ${dark ? 'vec4(.02, .03, .06, a * vC.r)' : 'vec4(vC * a, 1.)'};
      ${dark ? '#include <tonemapping_fragment>' : ''}
      #include <colorspace_fragment>
    }` });
  let glows, floors, shades, scars, rings, stars, fire, smoke, sparks, halos, props;
  const parts = [], bits = [], flashes = [], marks = [], waves = [];
  function init(r, s, c, g) {
    renderer = r; scene = s; camera = c; ground = g; const quad = new T.PlaneGeometry(2, 2);
    shades = pool(quad, spotMat(true, true, 'a = smoothstep(0., .75, a);'), 420); shades.renderOrder = 1;
    scars = pool(quad, spotMat(true, true, 'float an = atan(vU.y, vU.x); a = smoothstep(.0, .5, a - .1 * abs(sin(an * 4.5)) - .07 * abs(sin(an * 11.)));'), 40); scars.renderOrder = 1;
    floors = pool(quad, spotMat(true, false), 90); glows = pool(quad, spotMat(false, false), 260); floors.renderOrder = 2; glows.renderOrder = 6;
    stars = pool(quad, spotMat(false, false, 'float an = atan(vU.y, vU.x); a = pow(max(0., 1. - d * (1.05 + .9 * abs(sin(an * 3.)))), 1.5) * 2.;'), 12); stars.renderOrder = 6;
    rings = pool(quad, spotMat(true, false, 'a = smoothstep(.74, .93, d) * (1. - smoothstep(.95, 1., d));'), 24); rings.renderOrder = 3;
    const puff = new T.IcosahedronGeometry(1, 0), shaded = new T.IcosahedronGeometry(1, 0); // у огня грани разной яркости: верх светлее, низ гуще
    { const p = shaded.attributes.position, a = []; for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, k = 0.86 + y * 0.5 + 0.22 * Math.sin(i * 1.7); for (let j = 0; j < 3; j++) a.push(k, k * (0.8 + k * 0.2), k * k); } shaded.setAttribute('color', new T.Float32BufferAttribute(a, 3)); }
    fire = pool(shaded, new T.MeshBasicMaterial({ toneMapped: false, vertexColors: true }), 260); smoke = pool(puff, lit(new T.MeshLambertMaterial({ flatShading: true }), 'smoke'), 220); smoke.castShadow = false;
    sparks = pool(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ toneMapped: false }), 200);
  }
  // Клуб дыма или огня: гранёный комок, который растёт, светлеет или темнеет и тает
  function puff(x, y, z, o) { if (parts.length < (low ? 90 : 360)) parts.push({ x, y, z, vx: 0, vy: 1, vz: 0, life: 0.6, t: 0, r: rnd(6), s0: 0.3, s1: 0.9, drag: 3, ...o }); }
  const few = n => low ? Math.ceil(n * 0.4) : n;
  const GLOW = { fire: [1.7, 0.62, 0.14], cold: [0.16, 0.95, 1.2], gun: [2.6, 1.6, 0.55], zap: [0.7, 1.7, 2.8] };
  function flashAt(x, y, z, r, k, life = 0.14) { flashes.push({ x, y, z, r, c: typeof k === 'string' ? GLOW[k] || new T.Color(k).toArray().map(v => v * 2) : k, t: 0, life }); }
  function boom(x, z, r, cold, delay = 0) {
    const g = ground(x, z), kind = cold ? 'cold' : 'fire';
    if (delay > 0) { parts.push({ wait: delay, run: () => boom(x, z, r, cold) }); return; }
    flashAt(x, g + 0.9, z, r * 1.5, kind, 0.2); flashes.push({ x, y: g, z, r: r * 2.1, c: GLOW[kind].map(v => v * 0.45), t: 0, life: 0.42, flat: true });
    waves.push({ x, z, r: r * 1.12, t: 0, c: GLOW[kind] });
    if (!cold) { marks.push({ x, z, r: r * 0.85, a: rnd(6), t: 0 }); if (marks.length > 36) marks.shift(); }
    for (let i = 0, n = few(12 + r * 7); i < n; i++) { const a = rnd(6.283), d = Math.sqrt(rnd()) * r * 0.55, v = rnd(0.5, 1.6) * r; puff(x + Math.cos(a) * d * 0.6, g + rnd(0.3, 0.9), z + Math.sin(a) * d * 0.6, { fire: true, cold, vx: Math.cos(a) * v * 1.7, vy: rnd(1.2, 3.8), vz: Math.sin(a) * v * 1.7, life: rnd(0.26, 0.5), s0: r * 0.1, s1: r * rnd(0.12, 0.31), drag: 5 }); }
    for (let i = 0, n = few(7 + r * 3); i < n; i++) { const a = rnd(6.283), v = rnd(0.3, 1.3) * r; puff(x, g + 0.7, z, { wait: rnd(0.05, 0.16), vx: Math.cos(a) * v * 1.6, vy: rnd(1.6, 3.4), vz: Math.sin(a) * v * 1.6, life: rnd(0.6, 1.15), s0: r * 0.12, s1: r * rnd(0.12, 0.25), drag: 3.2, c: cold ? '#bfeaf4' : ['#4b4550', '#6a6068', '#3a3540'][i % 3] }); }
    spark(x, g + 0.8, z, cold ? '#aef6ff' : '#ffc860', few(10 + r * 3), 6 + r * 2.4);
  }
  function spark(x, y, z, color, n, power, dx = 0, dz = 0) { const c = new T.Color(color).multiplyScalar(on ? 2.6 : 1.2); for (let i = 0; i < n && bits.length < 190; i++) { const a = rnd(6.283), p = rnd(0.35, 1) * power; bits.push({ x, y, z, vx: Math.cos(a) * p + dx * power, vy: rnd(0.15, 1) * power * 0.8, vz: Math.sin(a) * p + dz * power, t: 0, life: rnd(0.18, 0.45), c }); } }
  // Выстрел: звезда у ствола, отсвет на земле и дымок
  function shot(x, z, yaw, k = 1, hue = 'gun') { const dx = Math.sin(yaw), dz = Math.cos(yaw);
    if (hue === 'air') { puff(x, 1.15, z, { vx: dx * 3, vy: 0.5, vz: dz * 3, life: 0.22, s0: 0.06, s1: 0.16 * k, c: '#eef2f2' }); return; } // без пороха: только воздух
    flashes.push({ x, y: 1.18, z, r: rnd(0.75, 1.1) * k, c: GLOW[hue] || GLOW.gun, t: 0, life: 0.055, star: true }); flashAt(x, 1.18, z, 1.25 * k, (GLOW[hue] || GLOW.gun).map(v => v * 0.45), 0.07); flashes.push({ x: x + dx, y: 0, z: z + dz, r: 2.7 * k, c: (GLOW[hue] || GLOW.gun).map(v => v * 0.16), t: 0, life: 0.07, flat: true });
    if (hue === 'gun' && rnd() < (low ? 0.2 : 0.6)) puff(x, 1.2, z, { vx: dx * 2 + rnd(-0.4, 0.4), vy: rnd(0.6, 1.2), vz: dz * 2 + rnd(-0.4, 0.4), life: rnd(0.25, 0.45), s0: 0.07, s1: rnd(0.12, 0.2) * k, c: '#cfc8c2' }); }
  function mist(x, y, z, color, n, k) { for (let i = 0, m = few(n); i < m; i++) { const a = rnd(6.283), v = rnd(0.5, 2) * k; puff(x, y, z, { vx: Math.cos(a) * v, vy: rnd(0.4, 1.8) * k, vz: Math.sin(a) * v, life: rnd(0.22, 0.42), s0: 0.1 * k, s1: rnd(0.17, 0.32) * k, drag: 5, c: color }); } }
  const pales = {}, pale = c => pales[c] ||= '#' + new T.Color(c).lerp(new T.Color('#fff0dc'), 0.22).getHexString();
  function dust(x, z, color, n = 1, k = 1) { const y = ground(x, z); if (y < -0.4) { splash(x, z); return; } for (let i = 0, m = few(n); i < m; i++) { const a = rnd(6.283); puff(x + Math.cos(a) * 0.2 * k, y + 0.12, z + Math.sin(a) * 0.2 * k, { vx: Math.cos(a) * rnd(0.4, 1.6) * k, vy: rnd(0.4, 1.1), vz: Math.sin(a) * rnd(0.4, 1.6) * k, life: rnd(0.3, 0.65), s0: 0.05 * k, s1: rnd(0.09, 0.19) * k, c: pale(color) }); } }
  function splash(x, z) { waves.push({ x, z, r: 1.3, t: 0, c: [0.35, 0.42, 0.45], y: -0.5 }); }
  function zap(x, z, r = 1.6) { flashAt(x, 1, z, r, 'zap', 0.16); spark(x, 1, z, '#9fe8ff', few(6), 7); }

  // Шар света, который надо рисовать каждый кадр (пламя, шары боссов, пули)
  const glow = (x, y, z, r, c, k = 1) => { M.compose(P.set(x, y, z), Q.identity(), S.setScalar(r)); add(glows, C.set(c).multiplyScalar(k)); };
  const floor = (x, z, r, c, k = 1) => { M.compose(P.set(x, ground(x, z) + 0.05, z), Q.identity(), S.setScalar(r)); add(floors, C.set(c).multiplyScalar(k)); };
  const shade = (x, z, r, k = 0.5) => { M.compose(P.set(x, ground(x, z) + 0.03, z), Q.identity(), S.setScalar(r)); add(shades, C.setScalar(k)); };
  function begin(dt) { u.uTime.value += dt; for (const o of [glows, floors, shades, stars, rings, scars, fire, smoke, sparks]) o.count = 0; }
  const HOT = [[0, new T.Color(2.6, 1.9, 0.8)], [0.14, new T.Color(2.3, 1.05, 0.16)], [0.45, new T.Color(1.35, 0.3, 0.04)], [0.75, new T.Color(0.4, 0.07, 0.04)], [1, new T.Color(0.09, 0.06, 0.07)]], ICE = [[0, new T.Color(1.6, 2.3, 2.5)], [0.35, new T.Color(0.25, 1.2, 1.6)], [1, new T.Color(0.12, 0.5, 0.8)]];
  const ramp = (r, k) => { for (let i = 1; i < r.length; i++) if (k <= r[i][0]) return C.copy(r[i - 1][1]).lerp(r[i][1], (k - r[i - 1][0]) / (r[i][0] - r[i - 1][0])); return C.copy(r[r.length - 1][1]); };
  const keep = (list, f) => { let n = 0; for (let i = 0; i < list.length; i++) if (f(list[i])) list[n++] = list[i]; list.length = n; };
  function end(dt) {
    const dim = on ? 1 : 0.32; // без сияния яркость сразу упирается в белый, поэтому свечение слабее
    keep(parts, p => { if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0 && p.run) { p.run(); return false; } return true; } p.t += dt; const k = p.t / p.life; if (k >= 1) return false;
      const q = Math.exp(-dt * p.drag); p.vx *= q; p.vy *= q; p.vz *= q; p.x += p.vx * dt; p.y += (p.vy + (p.fire ? 1 : 0.6)) * dt; p.z += p.vz * dt; p.r += dt * 1.6;
      const s = (p.s0 + (p.s1 - p.s0) * (1 - (1 - k) ** 3)) * (k > 0.55 ? 1 - ((k - 0.55) / 0.45) ** 2 : 1); M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.r, p.r * 1.7, 0)), S.setScalar(Math.max(0.001, s)));
      if (p.fire) add(fire, ramp(p.cold ? ICE : HOT, k)); else add(smoke, C.set(p.c)); return true; });
    keep(bits, p => { p.t += dt; if (p.t >= p.life) return false; p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const l = Math.hypot(p.vx, p.vy, p.vz) || 1, k = 1 - p.t / p.life; Q.setFromUnitVectors(S.set(0, 0, 1), P.set(p.vx / l, p.vy / l, p.vz / l)); M.compose(P.set(p.x, p.y, p.z), Q, S.set(0.055 * k + 0.015, 0.055 * k + 0.015, 0.12 + l * 0.035)); add(sparks, p.c); return true; });
    keep(flashes, p => { p.t += dt; const k = 1 - p.t / p.life; if (k <= 0) return false; M.compose(P.set(p.x, p.flat ? ground(p.x, p.z) + 0.06 : p.y, p.z), Q.setFromEuler(E.set(0, 0, 0)), S.setScalar(p.r * (1.15 - 0.15 * k))); C.setRGB(...p.c).multiplyScalar(k * k * dim); add(p.flat ? floors : p.star ? stars : glows, C); return true; });
    keep(waves, p => { p.t += dt * 2.8; if (p.t >= 1) return false; const s = p.r * (1 - (1 - p.t) ** 3); M.compose(P.set(p.x, (p.y ?? ground(p.x, p.z)) + 0.07, p.z), Q.identity(), S.setScalar(Math.max(0.01, s))); add(rings, C.setRGB(...p.c).multiplyScalar((1 - p.t) * 1.1 * dim)); return true; });
    keep(marks, p => { p.t += dt; if (p.t > 14) return false; M.compose(P.set(p.x, ground(p.x, p.z) + 0.02, p.z), Q.setFromEuler(E.set(0, p.a, 0)), S.setScalar(p.r)); add(scars, C.setScalar(0.62 * Math.min(1, p.t * 8, (14 - p.t) / 4))); return true; });
    for (const o of [glows, floors, shades, stars, rings, scars, fire, smoke, sparks]) done(o);
  }
  function clear() { parts.length = bits.length = flashes.length = marks.length = waves.length = 0; }

  // Постоянные огни карты: ореолы вокруг ламп, свет на земле, мягкая тень под предметами
  function lamps(list, world) {
    const make = (flat, items) => { if (!items.length) return; const o = pool(new T.PlaneGeometry(2, 2), flat === 'dark' ? shades.material : flat ? floors.material : glows.material, items.length); world.add(o); o.renderOrder = flat === 'dark' ? 1 : flat ? 2 : 6; for (const [x, y, z, r, c, k] of items) { M.compose(P.set(x, y, z), Q.identity(), S.setScalar(r)); add(o, C.set(c).multiplyScalar(k)); } done(o); o.userData.own = true; o.userData.keep = true; };
    make(false, list.halo); make(true, list.floor); make('dark', list.dark);
  }
  // рисунок земли: картинка, размер повтора, цвет светящихся мест, бегут ли блики (морское дно)
  function tile(tex, size, glow, flow) { u.uTile.value = tex; u.uTileK.value.set(1 / size, flow ? 1 : 0); u.uTileGlow.value.copy(glow); }
  function map(MAP, shore) {
    clear(); const d = shoreTex.image.data; for (let i = 0; i < 512; i++) d[i * 4] = T.DataUtils.toHalfFloat(shore((i + 0.5) / 512 * Math.PI * 2)); shoreTex.needsUpdate = true;
    const c = new T.Color(MAP.water); w.uDeep.value.copy(c).multiplyScalar(0.8); w.uShallow.value.copy(c).lerp(new T.Color(MAP.foam), MAP.lavaSea ? 0.25 : 0.3); w.uFoam.value.set(MAP.foam); w.uEdge.value = 0.93 + 0.62 / (MAP.steep || 13); w.uHot.value = MAP.lavaSea ? 1 : 0;
    u.uRim.value.set(MAP.hemi[0]).multiplyScalar(MAP.rim ?? 0.95); u.uCloud.value = MAP.clouds ?? (MAP.deep ? 0.45 : 0.75); u.uCool.value.set(MAP.hemi[0]).lerp(new T.Color('#5a6a90'), 0.5).multiplyScalar(MAP.night ? 1.05 : 0.95); u.uLift.value = MAP.night ? 1.28 : 1.06;
  }

  // ---------- сияние ----------
  // Сцена рисуется в промежуточную картинку, яркие места размываются и прибавляются обратно; потом цвет, контраст и тёмные углы
  let rt = null, chain = [], full, passes; const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc2 = new T.Scene();
  const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const pass = (frag, uniforms, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv; uniform sampler2D tex; uniform vec2 px;\n' + frag, uniforms: { tex: { value: null }, px: { value: new T.Vector2() }, ...uniforms }, depthTest: false, depthWrite: false, ...o });
  function build() {
    full = new T.Mesh(new T.PlaneGeometry(2, 2)); full.frustumCulled = false; sc2.add(full);
    const box4 = 'vec3 q(vec2 o) { return min(texture2D(tex, vUv + px * o).rgb, vec3(12.)); }';
    passes = {
      pick: pass(box4 + 'void main() { vec3 c = (q(vec2(-1., -1.)) + q(vec2(1., -1.)) + q(vec2(-1., 1.)) + q(vec2(1., 1.))) * .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(1.1, 2.6, l), 1.); }'),
      down: pass(box4 + 'void main() { gl_FragColor = vec4(q(vec2(0.)) * .5 + (q(vec2(-1., -1.)) + q(vec2(1., -1.)) + q(vec2(-1., 1.)) + q(vec2(1., 1.))) * .125, 1.); }'),
      up: pass(box4 + 'void main() { gl_FragColor = vec4((q(vec2(-1., 0.)) + q(vec2(1., 0.)) + q(vec2(0., 1.)) + q(vec2(0., -1.))) * .166 + (q(vec2(-.7, -.7)) + q(vec2(.7, -.7)) + q(vec2(-.7, .7)) + q(vec2(.7, .7))) * .084, 1.); }', {}, { blending: T.AdditiveBlending, transparent: true }),
      last: pass(`uniform sampler2D bloom; uniform float uLift; void main() { vec3 c = texture2D(tex, vUv).rgb * uLift + texture2D(bloom, vUv).rgb * .26;
        vec2 d = (vUv - .5) * vec2(1., .92); float v = 1. - dot(d, d) * .85; c *= v; float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.04);
        gl_FragColor = vec4(max(c, 0.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 s = gl_FragColor.rgb; s = mix(s, s * s * (3. - 2. * s), .22); s += vec3(-.006, .0, .014) * (1. - s); gl_FragColor.rgb = s; }`, { bloom: { value: null }, uLift: u.uLift }, { toneMapped: true }),
    };
  }
  function drop() { rt?.dispose(); chain.forEach(t => t.dispose()); rt = null; chain = []; }
  const can = () => { const g = renderer.getContext(); return renderer.capabilities.isWebGL2 && !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); };
  function setup(o) { low = o.low; const want = o.glow && can(); if (want !== on) { on = want; drop(); } }
  const sz = new T.Vector2();
  function fit() {
    renderer.getDrawingBufferSize(sz); if (rt && rt.width === sz.x && rt.height === sz.y) return; drop(); if (!full) build();
    rt = new T.WebGLRenderTarget(sz.x, sz.y, { type: T.HalfFloatType, samples: 4 }); let a = sz.x, b = sz.y;
    for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); chain.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); }
  }
  const run = (m, from, to, k = 0.5) => { full.material = m; m.uniforms.tex.value = from.texture; m.uniforms.px.value.set(k / from.width, k / from.height); renderer.setRenderTarget(to); renderer.render(sc2, cam2); };
  function render() {
    if (!on) { renderer.render(scene, camera); return; }
    fit(); renderer.setRenderTarget(rt); renderer.render(scene, camera); const auto = renderer.autoClear, sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    run(passes.pick, rt, chain[0], 1); for (let i = 1; i < chain.length; i++) run(passes.down, chain[i - 1], chain[i], 1);
    renderer.autoClear = false; for (let i = chain.length - 1; i > 0; i--) run(passes.up, chain[i], chain[i - 1], 1); renderer.autoClear = auto;
    passes.last.uniforms.bloom.value = chain[0].texture; run(passes.last, rt, null); renderer.shadowMap.autoUpdate = sh;
  }
  return { lit, tile, shadowBend, water, init, begin, end, clear, map, lamps, boom, shot, mist, spark, dust, splash, zap, flashAt, puff, glow, floor, shade, setup, render, get on() { return on; } };
})();
