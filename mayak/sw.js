// Создан tools/build-web.js. Хранит игру на устройстве: запуск быстрый и без интернета
const NAME = 'mayak-b516971b9d', FILES = ["./","icons/icon-180.png?v=6339699709","icons/icon-192.png?v=a83e713039","icons/icon-512.png?v=6259921ddf","manifest.webmanifest?v=8cd001ba91","css/fonts.css?v=0e45237c30","css/fonts-lang.css?v=43a7d996e1","css/ui.css?v=0e8d36eb02","css/menu.css?v=a7ab3aed1e","css/crew.css?v=1f5930ed59","css/quests.css?v=4bc9469a0f","css/lessons.css?v=f0bfb97686","css/over.css?v=103f65c3be","css/leaders.css?v=7ca2df61ea","css/lang.css?v=a8424549eb","css/intro.css?v=4bcae3781e","js/three.min.js?v=170c6789f4","js/config.js?v=e1a781b6c6","js/words.js?v=5b4d3847bc","js/lang.js?v=e5b0f5653d","js/models.js?v=4d43bf906d","js/zombies.js?v=a21c7e8267","js/guns.js?v=b4c70e11e3","js/heroes.js?v=faf4092106","js/bosses.js?v=27be35a3fa","js/maps.js?v=0311bae197","js/map-pics.js?v=7fa4ce6573","js/synth.js?v=1e65d9dc4c","js/sfx.js?v=3e0f65b2d6","js/music.js?v=d1e08537bb","js/sound.js?v=b215c7e879","js/icon-pics.js?v=ddbe45dc03","js/icons.js?v=bd220e43d4","js/ammo.js?v=0d24a493bc","js/settings.js?v=418006cebf","js/hero-pics.js?v=224310df85","js/crew.js?v=f8041943eb","js/quests.js?v=9586152514","js/leaders.js?v=b2164d3210","js/lessons.js?v=d6564de671","js/fx.js?v=96bcfad290","js/decor.js?v=d1b950ab17","js/intro.js?v=0cfac12564","js/game.js?v=bdd0f641a4"];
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
