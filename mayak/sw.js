// Создан tools/build-web.js. Хранит игру на устройстве: запуск быстрый и без интернета
const NAME = 'mayak-0cb9a7caab', FILES = ["./","icons/icon-180.png?v=6339699709","icons/icon-192.png?v=a83e713039","icons/icon-512.png?v=6259921ddf","manifest.webmanifest?v=8cd001ba91","css/fonts.css?v=0e45237c30","css/fonts-lang.css?v=ef5b1cb3bb","css/ui.css?v=d049ce7c1a","css/menu.css?v=b86448edd7","css/crew.css?v=1f5930ed59","css/quests.css?v=997f8bae53","css/mail.css?v=e29b6c655e","css/party.css?v=6b010d0246","css/lessons.css?v=3a3f727223","css/over.css?v=103f65c3be","css/leaders.css?v=7ca2df61ea","css/lang.css?v=19a89fff10","css/intro.css?v=916c732f97","js/three.min.js?v=170c6789f4","js/config.js?v=8f1b769d12","js/party.js?v=6ba2483e95","js/words.js?v=a57beb8430","js/lang.js?v=e5b0f5653d","js/models.js?v=4d43bf906d","js/zombies.js?v=8e40fa1d23","js/guns.js?v=a11776b5f6","js/heroes.js?v=faf4092106","js/bosses.js?v=27be35a3fa","js/maps.js?v=0311bae197","js/map-pics.js?v=81268e54b3","js/synth.js?v=1e65d9dc4c","js/sfx.js?v=c2e981f2e9","js/music.js?v=d1e08537bb","js/sound.js?v=b215c7e879","js/icon-pics.js?v=57796bee9e","js/icons.js?v=4cbfe90372","js/ammo.js?v=0d24a493bc","js/settings.js?v=d2a115e0a3","js/hero-pics.js?v=224310df85","js/pack-pics.js?v=bd1caa28bb","js/crew.js?v=f8041943eb","js/quests.js?v=d582d8abff","js/promo.js?v=4d717fecee","js/mail.js?v=0e5a42da4b","js/leaders.js?v=b2164d3210","js/lessons.js?v=2e7f9706f3","js/fx.js?v=96bcfad290","js/decor.js?v=ef41433634","js/intro.js?v=9a891d303a","js/tales.js?v=a536ae3d4f","js/game.js?v=112f08d575"];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: f === './' ? 'reload' : 'default' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mayak-') && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  // страница: сначала свежая из интернета, через 3 секунды или без связи сохранённая
  if (e.request.mode === 'navigate') {
    const saved = () => caches.match('./'), net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r; return r; });
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 3000))]).catch(() => {}).then(r => r || saved()).then(r => r || net)); return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
