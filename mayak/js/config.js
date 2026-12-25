// Все числа баланса лежат здесь. Меняйте смело: логику трогать не нужно.
const CONFIG = {
  arena: { spawnMin: 19, spawnMax: 24 }, // враги появляются на таком расстоянии от героя: у берега из воды, на суше из-под земли
  hero: { radius: 0.5, safeTime: 1 }, // safeTime: сколько секунд после удара герой неуязвим
  // Герои, по возрастанию цены. С первого начинают, остальных покупают за монеты навсегда. Модели в heroes.js, экран выбора в crew.js, портреты в art/heroes
  // hp: здоровье; speed: скорость бега; fire: во сколько раз чаще стреляет; reload: во сколько раз дольше перезаряжает; melee, reach, swing: во сколько раз сильнее и дальше бьёт вблизи и сколько времени между ударами; cure: во сколько раз больше лечат сердечки и отбитая волна
  // plus и minus: сильная и слабая сторона, size: рост, color: цвет осколков
  heroes: {
    keeper: { name: 'Смотритель Тихон', short: 'Тихон', about: 'Хозяин маяка. Знает здесь каждый камень.', plus: 'Без слабых мест', minus: 'Ни в чём не лучший', price: 0, hp: 90, speed: 6.2, fire: 1, reload: 1, melee: 1, reach: 1, swing: 1, cure: 1, color: '#f6b81c' },
    cook:   { name: 'Кок Савелий', short: 'Савелий', about: 'Кормил весь флот. Сдвинуть его с места непросто.', plus: 'Много здоровья, сердечки лечат сильнее', minus: 'Медленно бегает', price: 5000, hp: 140, speed: 5.5, fire: 1, reload: 1, melee: 1.1, reach: 1, swing: 1, cure: 1.4, color: '#f4efe6', size: 1.04 },
    swift:  { name: 'Спасательница Майя', short: 'Майя', about: 'Обгонит любую волну, даже волну зомби.', plus: 'Бегает и перезаряжает быстрее всех', minus: 'Мало здоровья', price: 12000, hp: 75, speed: 7.8, fire: 1.1, reload: 0.65, melee: 1, reach: 1, swing: 0.9, cure: 1, color: '#ee4a35', size: 0.97 },
    bee:    { name: 'Пчеловодка Злата', short: 'Злата', about: 'Механик и пчеловод. Её оружие жужжит без остановки.', plus: 'Стреляет чаще всех', minus: 'Мало здоровья', price: 22000, hp: 92, speed: 6.4, fire: 1.5, reload: 0.8, melee: 1, reach: 1, swing: 1, cure: 1, color: '#f0a21a' },
    lumber: { name: 'Лесоруб Потап', short: 'Потап', about: 'Валит дубы. Зомби для него просто кусты.', plus: 'Страшный удар вблизи и крепкое здоровье', minus: 'Стреляет реже других', price: 38000, hp: 130, speed: 6.1, fire: 0.85, reload: 1.1, melee: 1.7, reach: 1.15, swing: 0.9, cure: 1, color: '#c93a2b', size: 1.05 },
    robot:  { name: 'Робот Фонарь', short: 'Фонарь', about: 'Собран из старого маяка. Светит, стреляет, не спит.', plus: 'Больше всех здоровья и частая стрельба', minus: 'Медленный, и сердечки лечат вдвое слабее', price: 60000, hp: 160, speed: 5.7, fire: 1.45, reload: 0.7, melee: 1.3, reach: 1, swing: 1, cure: 0.5, color: '#2f8a8c', size: 1.05 },
  },
  heal: { heart: 25, wave: 20 }, // сколько здоровья даёт сердечко и отбитая волна
  // Карты открываются по цепочке. need: сколько волн надо отбить за один бой на предыдущей карте (сами карты тоже всё труднее, см. rise); radius: размер; mix: во сколько раз больше или меньше таких врагов в волне; hint: подсказка в первой волне
  // on: название после слов «волн» (на острове, в порту...). Вид и расстановка каждой карты записаны в maps.js
  // bosses: кто приходит на 5-й, 10-й, 15-й и 20-й волне
  // rocks: удары по отмеченным местам (kind: rock камни с горы, geyser гейзеры, sky молнии), ранят и героя, и врагов; в бою с боссом их нет
  maps: {
    island:  { name: 'Остров маяка', on: 'на Острове маяка', about: 'Осенний остров с маяком', radius: 37.5, mix: {}, hint: '', bosses: ['crab', 'pumpkin', 'stump', 'fakelight'] },
    port:    { name: 'Старый порт', on: 'в Старом порту', about: 'Красные бочки взрываются', need: 7, radius: 37, mix: { piglet: 1.3, diver: 1.5, spitter: 0.7 }, hint: 'Стреляйте в красные бочки, когда рядом зомби',
               bosses: ['rat', 'bosun', 'crane', 'dread'], barrel: { damage: 8, blast: 3.8 } }, // бочки ранят только врагов и возвращаются с новой волной
    ice:     { name: 'Ледяная бухта', on: 'в Ледяной бухте', about: 'На льду вас заносит', need: 8, radius: 39, mix: { runner: 1.35, brute: 1.3, walker: 0.9 }, hint: 'Осторожно: на голубом льду скользко',
               bosses: ['penguin', 'walrus', 'blizzard', 'mammoth'], grip: 3.2 }, // сцепление на льду, на земле оно 13
    volcano: { name: 'Огненная гора', on: 'на Огненной горе', about: 'С горы летят горящие камни', need: 9, radius: 40, mix: { bomber: 1.5, spitter: 1.4, walker: 0.9 }, hint: 'Уходите из красных кругов, лаву обходите', bosses: ['lizard', 'smith', 'firecock', 'golem'],
               rocks: { kind: 'rock', every: [6, 10], count: 4, damage: 20, foeDamage: 8, radius: 2, flight: 1.7 } },
    beach:   { name: 'Пляж сокровищ', on: 'на Пляже сокровищ', about: 'Старые пушки стреляют за вас', need: 10, radius: 39, mix: { runner: 1.3, piglet: 1.4, diver: 0.7 }, hint: 'Подбегите к пушке, и она выстрелит по зомби', bosses: ['turtle', 'gorilla', 'skeleton', 'idol'],
               cannon: { near: 2.6, reach: 18, damage: 10, blast: 3.4, every: 9 } }, // near: с какого расстояния срабатывает, every: перезарядка, сек
    swamp:   { name: 'Туманная топь', on: 'в Туманной топи', about: 'В грязи вязнут все', need: 11, radius: 39, mix: { spitter: 1.6, diver: 1.3, runner: 0.8 }, hint: 'Обходите грязь или заманивайте в неё зомби', bosses: ['toad', 'mosquito', 'kikimora', 'croc'],
               mud: 0.55 }, // во сколько раз медленнее в грязи; боссам она не мешает
    park:    { name: 'Луна-парк', on: 'в Луна-парке', about: 'Синие круги разгоняют вас', need: 11, radius: 38, mix: { runner: 1.6, bomber: 1.4, walker: 0.85 }, hint: 'Пробегите по синему кругу, чтобы ускориться', bosses: ['clown', 'strongman', 'carousel', 'ringmaster'],
               boost: { speed: 1.65, time: 1.8 } },
    seabed:  { name: 'Морское дно', on: 'на Морском дне', about: 'Из расщелин бьют гейзеры', need: 11, radius: 39, mix: { diver: 1.8, spitter: 1.3, brute: 1.2 }, hint: 'Заманивайте зомби к гейзерам', bosses: ['angler', 'shark', 'jelly', 'seaking'],
               rocks: { kind: 'geyser', every: [4, 7], count: 4, damage: 20, foeDamage: 12, radius: 2.5, flight: 1.5 } },
    cave:    { name: 'Кристальная пещера', on: 'в Кристальной пещере', about: 'Жёлтые кристаллы бьют током', need: 11, radius: 39, mix: { brute: 1.6, piglet: 1.5 }, hint: 'Стреляйте в жёлтые кристаллы, когда рядом зомби', bosses: ['bat', 'spider', 'mole', 'dragon'],
               barrel: { damage: 5, blast: 3, zap: 9 } }, // zap: на скольких зомби перескакивает молния
    dark:    { name: 'Чёрный маяк', on: 'у Чёрного маяка', about: 'Гроза, а на 10-й волне сам Капитан Спрут', need: 12, radius: 40, mix: { bomber: 1.4, spitter: 1.4, brute: 1.4, diver: 1.3 }, hint: 'Не стойте в красных кругах: туда ударит молния',
               bosses: ['lamplighter', 'captain', 'raven', 'darkkeeper'], bossHp: { captain: 0.4 }, // свой порядок боссов: Спрут приходит на 10-й волне (победа над ним ведёт к финалу истории), и здоровья у него тут меньше, чем на 20-й
               rocks: { kind: 'sky', every: [4, 7], count: 5, damage: 25, foeDamage: 10, radius: 1.9, flight: 1.3 } },
  },
  // Оружие. Общие значения лежат в gun, у каждого оружия записаны только отличия.
  // pellets: пуль за выстрел, pierce: сколько врагов пуля пробивает насквозь, blast: радиус взрыва, chain: на скольких соседей перескакивает молния,
  // fat: толщина пули, beam: выстрел виден как луч этого цвета, slow: скорость героя с этим оружием, shot: модель снаряда (guns.js), sound: 'laser' у светового луча; звук выстрела каждого оружия записан в sfx.js
  // power: сила для полоски в магазине. Это урон в секунду, замеренный на толпе из 40 врагов; после смены урона, темпа или взрыва поправьте и её
  // price: цена в монетах (0 = есть с начала). donate: за монеты не продаётся, лежит в отделе «Специальное предложение»; gems: цена в алмазах
  // cold: сколько холода даёт попадание (на 1 зомби замерзает), back: снаряд возвращается, seek: как быстро снаряд поворачивает к врагу, pull: радиус воронки, wave: радиус звуковой волны вокруг героя
  // shelf: полка в магазине. Порядок в списке = порядок по силе.
  // boss: во сколько раз больше урон по боссу, и пулей, и взрывом; нужно оружию, которое сильно против толпы, но слабо против одного
  gun: { boss: 1, rate: 10, damage: 1, speed: 48, range: 19, magazine: 45, reload: 1.15, spread: 0.045, pellets: 1, pierce: 0, blast: 0, chain: 0, fat: 0.12, push: 4.2, slow: 1, kick: 0.09, assistDeg: 8, autoRange: 13 },
  shelves: ['Игрушки и самоделки', 'Пистолеты и ПП', 'Боевое оружие', 'Тяжёлое оружие', 'Легенды маяка', 'Диковины'],
  weapons: {
    water:    { shelf: 0, name: 'Водяной пистолет', about: 'Детская игрушка. Зато бесплатно.', power: 3.4, price: 0, shot: 'water', rate: 4, damage: 1.1, speed: 26, range: 12, magazine: 16, reload: 0.9, spread: 0.05, push: 5, kick: 0.04, autoRange: 10 },
    dart:     { shelf: 0, name: 'Присосочник', about: 'Лепит присоски зомби прямо в лоб.', power: 3.9, price: 25, shot: 'dart', rate: 3.6, damage: 1.5, speed: 30, range: 13, magazine: 12, reload: 0.9, spread: 0.04, push: 5, kick: 0.05, autoRange: 11 },
    ball:     { shelf: 0, name: 'Мячемёт', about: 'Мяч сбивает одного и летит в следующего.', power: 5, price: 60, boss: 1.4, shot: 'ball', rate: 2.2, damage: 1.5, pierce: 1, fat: 0.25, speed: 28, range: 14, magazine: 10, reload: 0.9, spread: 0.03, push: 9, kick: 0.08, autoRange: 11 },
    nail:     { shelf: 0, name: 'Гвоздомёт', about: 'Строительный инструмент. Сыплет гвоздями.', power: 6, price: 110, shot: 'nail', rate: 8, damage: 0.9, speed: 42, range: 13, magazine: 32, reload: 1, spread: 0.07, push: 3, kick: 0.05, autoRange: 11 },
    flare:    { shelf: 0, name: 'Сигналка', about: 'Огонёк с маленьким взрывом.', power: 6.6, price: 180, boss: 2.5, shot: 'flare', rate: 1.9, damage: 3.1, blast: 1.9, speed: 26, range: 16, magazine: 6, reload: 1, spread: 0.02, push: 6, kick: 0.12, autoRange: 12 },
    pistol:   { shelf: 1, name: 'Пистолет', about: 'Первое настоящее оружие.', power: 7.2, price: 280, rate: 5, damage: 2.1, range: 17, magazine: 16, reload: 0.8, spread: 0.03, kick: 0.1 },
    revolver: { shelf: 1, name: 'Револьвер', about: 'Тяжёлая пуля пробивает двоих.', power: 8.3, price: 420, boss: 1.2, rate: 2.4, damage: 4, pierce: 1, speed: 54, range: 19, magazine: 6, reload: 1, spread: 0.015, push: 7, kick: 0.18 },
    minismg:  { shelf: 1, name: 'Мини-ПП', about: 'Маленький и очень быстрый.', power: 9, price: 600, rate: 15, damage: 1, range: 14, magazine: 36, reload: 0.9, spread: 0.1, push: 3, kick: 0.08, autoRange: 11 },
    smg:      { shelf: 1, name: 'ПП', about: 'Ровная очередь на среднюю дальность.', power: 10.5, price: 850, rate: 13, damage: 1.25, range: 16, magazine: 45, reload: 0.95, spread: 0.06, push: 3.5, autoRange: 12 },
    drumsmg:  { shelf: 1, name: 'Дисковый ПП', about: 'Большой диск: реже перезарядка.', power: 12, price: 1150, rate: 14, damage: 1.5, range: 17, magazine: 80, reload: 1.2, spread: 0.065, push: 3.6 },
    rifle:    { shelf: 2, name: 'Автомат', about: 'Надёжный и точный, бьёт далеко.', power: 12.6, price: 1500, rate: 10, damage: 2.5, range: 20, reload: 1.05 },
    sawn:     { shelf: 2, name: 'Обрез', about: 'Два ствола. Вблизи сметает всех.', power: 15.5, price: 2000, rate: 3, damage: 1.75, pellets: 9, spread: 0.36, range: 9.5, magazine: 4, reload: 0.9, push: 9, kick: 0.3, autoRange: 7.5 },
    shotgun:  { shelf: 2, name: 'Дробовик', about: 'Сносит толпу вблизи, издалека слаб.', power: 16.5, price: 2600, rate: 2.3, damage: 1.7, pellets: 9, spread: 0.28, range: 12, magazine: 8, reload: 1, push: 9, kick: 0.3, autoRange: 9.5 },
    sniper:   { shelf: 2, name: 'Снайперка', about: 'Достаёт любого и пробивает строй.', power: 18.5, price: 3400, beam: '#fff3c0', boss: 1.3, rate: 2.4, damage: 10, pierce: 5, speed: 1500, range: 30, magazine: 8, reload: 1.1, spread: 0.004, push: 8, kick: 0.26, autoRange: 18 },
    harpoon:  { shelf: 2, name: 'Гарпун', about: 'Прошивает насквозь целый ряд врагов.', power: 21.5, price: 4300, boss: 1.3, shot: 'harpoon', rate: 2.5, damage: 10, pierce: 6, fat: 0.25, speed: 58, range: 25, magazine: 10, reload: 1, spread: 0.01, push: 6, kick: 0.22, autoRange: 16 },
    frost:    { shelf: 5, name: 'Морозильник', about: 'Замораживает толпу: лёд держит зомби, а боссов замедляет.', power: 25, donate: true, gems: 60, boss: 1.6, shot: 'frost', rate: 14, damage: 1.6, cold: 0.3, pierce: 99, fat: 0.45, speed: 18, range: 9.5, magazine: 70, reload: 1.3, spread: 0.16, push: 0.6, kick: 0.04, autoRange: 8.5 },
    heavy:    { shelf: 3, name: 'Тяжёлый автомат', about: 'Крупный калибр: пули бьют насквозь.', power: 24, price: 5500, rate: 10, damage: 3.4, pierce: 1, speed: 54, range: 21, magazine: 50, reload: 1.15, spread: 0.04, push: 5, kick: 0.13, autoRange: 14 },
    boomer:   { shelf: 5, name: 'Бумеранг', about: 'Летит насквозь и возвращается: бьёт дважды.', power: 27, donate: true, gems: 120, shot: 'boomer', back: true, rate: 2.6, damage: 7.5, pierce: 99, fat: 0.5, speed: 24, range: 11, magazine: 6, reload: 0.9, spread: 0.02, push: 5, kick: 0.1, autoRange: 11 },
    autoshot: { shelf: 3, name: 'Автодробовик', about: 'Дробь очередями, не отпуская курок.', power: 28.5, price: 7000, rate: 4, damage: 1.75, pellets: 9, spread: 0.3, range: 12, magazine: 20, reload: 1.3, push: 6, kick: 0.24, autoRange: 9.5 },
    grenade:  { shelf: 3, name: 'Гранатомёт', about: 'Граната разносит целую кучу.', power: 30, price: 8800, boss: 2.5, shot: 'grenade', rate: 2.6, damage: 12, blast: 3, speed: 28, range: 17, magazine: 8, reload: 1.3, spread: 0.02, push: 11, kick: 0.25, autoRange: 13 },
    hive:     { shelf: 5, name: 'Улей', about: 'Сердитые пчёлы сами находят зомби.', power: 31, donate: true, gems: 220, boss: 0.67, shot: 'bee', seek: 9, rate: 5, damage: 3.9, pellets: 3, spread: 0.5, fat: 0.25, speed: 17, range: 24, magazine: 24, reload: 1.2, push: 2, kick: 0.05, autoRange: 15 },
    minigun:  { shelf: 3, name: 'Пулемёт', about: 'Ливень пуль, но с ним бегают медленнее.', power: 33, price: 11000, rate: 24, damage: 2.1, pierce: 1, spread: 0.08, range: 20, magazine: 180, reload: 2, slow: 0.86, push: 3.4, kick: 0.12 },
    vortex:   { shelf: 5, name: 'Воронка', about: 'Стягивает толпу в одну точку и взрывается.', power: 35, donate: true, gems: 350, boss: 4, shot: 'vortex', pull: 6.5, rate: 0.9, damage: 14, fat: 0.3, speed: 20, range: 13, magazine: 4, reload: 1.4, spread: 0.01, push: 8, kick: 0.22, autoRange: 13 },
    flame:    { shelf: 3, name: 'Огнемёт', about: 'Струя огня жжёт всех, кого заденет.', power: 38, price: 14000, boss: 1.4, shot: 'flame', rate: 20, damage: 2.3, pierce: 99, fat: 0.4, speed: 17, range: 9.5, magazine: 120, reload: 1.6, spread: 0.14, push: 1.2, kick: 0.05, autoRange: 8.5 },
    horn:     { shelf: 5, name: 'Ревун', about: 'Гудок маяка отбрасывает всех вокруг и сбивает плевки.', power: 40, donate: true, gems: 500, boss: 5, shot: 'horn', wave: 8, rate: 1.5, damage: 8, range: 8, magazine: 10, reload: 1.3, push: 20, kick: 0.3, autoRange: 7.5 },
    rocket:   { shelf: 4, name: 'Ракетница', about: 'Взрыв накрывает всех вокруг цели.', power: 40.5, donate: true, gems: 800, boss: 1.4, shot: 'rocket', rate: 3.5, damage: 17, blast: 4.5, speed: 30, range: 21, magazine: 8, reload: 1.4, spread: 0.01, push: 12, kick: 0.3, autoRange: 15 },
    tesla:    { shelf: 4, name: 'Молниемёт', about: 'Молния перескакивает с врага на врага.', power: 45, donate: true, gems: 1100, shot: 'bolt', rate: 7, damage: 9, chain: 5, speed: 90, range: 17, magazine: 40, reload: 1.3, spread: 0.02, push: 3, kick: 0.12, autoRange: 13 },
    beam:     { shelf: 4, name: 'Луч маяка', about: 'Свет маяка прожигает всех до берега.', power: 50, donate: true, gems: 1500, sound: 'laser', beam: '#ffe27a', rate: 16, damage: 4.2, pierce: 99, fat: 0.4, speed: 1500, range: 26, magazine: 100, reload: 1.4, spread: 0.004, push: 2, kick: 0.07, autoRange: 17 },
    cannon:   { shelf: 4, name: 'Корабельная пушка', about: 'Ядро с огромным взрывом.', power: 55, donate: true, gems: 2000, shot: 'cannon', rate: 3.2, damage: 26, blast: 6.2, fat: 0.4, speed: 34, range: 22, magazine: 8, reload: 1.5, slow: 0.9, spread: 0.01, push: 16, kick: 0.45, autoRange: 15 },
    storm:    { shelf: 4, name: 'Штормовая пушка', about: 'Шаровая молния: и взрыв, и разряды.', power: 68, donate: true, gems: 3000, boss: 0.6, shot: 'storm', rate: 6.5, damage: 24, blast: 5, chain: 7, fat: 0.35, speed: 32, range: 23, magazine: 20, reload: 1.3, spread: 0.01, push: 10, kick: 0.25, autoRange: 16 },
  },
  frozen: 1.7, vortexTime: 1.3, // сколько секунд держится лёд и тянет воронка
  // Остальные товары отдела «Специальное предложение». Картинки: MODELS.wares в guns.js
  wares: {
    magnet: { name: 'Магнит для монет', about: 'Монеты сами летят к герою, бегать за ними не нужно.' },
  },
  // Наборы алмазов за настоящие деньги: отдел «Алмазы» в магазине. Цены и оплата появятся вместе с версией для магазинов приложений. Картинки: art/packs
  packs: {
    handful: { gems: 60, name: 'Горсть', about: 'Хватит на Морозильник.' },
    pouch:   { gems: 120, name: 'Мешочек', about: 'Хватит на Бумеранг.' },
    bucket:  { gems: 240, name: 'Ведро', about: 'Хватит на Улей, и ещё немного останется.' },
    chest:   { gems: 520, name: 'Сундук', about: 'Хватит на Ревун.' },
    hoard:   { gems: 1100, name: 'Большой клад', about: 'Хватит на Молниемёт.' },
    boat:    { gems: 3000, name: 'Полная лодка', about: 'Хватит на Штормовую пушку, самое сильное оружие.' },
  },
  // Сколько монет падает в среднем: 0.15 значит одна монета примерно с каждого седьмого врага. pick: на каком расстоянии герой подбирает монету. magnet: с какого расстояния монеты сами летят к герою (0 = притягивания нет, его будут продавать в магазине)
  coins: { walker: 0.15, runner: 0.25, bomber: 0.5, piglet: 1, spitter: 1, diver: 2, brute: 4, pick: 1.25, magnet: 0 },
  rest: 3.2, restCoins: 7, restBoss: 14, // пауза между волнами; restCoins: самая долгая пауза, пока на земле остались монеты, restBoss: то же после босса
  airdrop: { fromWave: 3, every: 4, delayMin: 4, delayMax: 9, distMin: 5, distMax: 8, fall: 2.6, crush: 2.6, time: 30, stepMin: 2, stepMax: 8, boost: 2 }, // ящик с временным оружием: первый в волне fromWave, потом раз в every волн; time: на сколько секунд боя даётся оружие, crush: радиус удара при падении; stepMin и stepMax: на сколько ступеней оружие из ящика сильнее своего; если сильнее ничего нет, своё оружие на это время бьёт в boost раз сильнее
  // Расходники: пузыри с бонусом (bonus.js). С волны fromWave появляется один за волну через delay секунд после её начала, в волне с боссом ещё один через bossDelay
  // dist: на каком расстоянии от героя, life: сколько секунд ждёт, reach: с какого расстояния герой его берёт, hurt: аптечка выпадает, если здоровья меньше этой доли
  // kinds: heal: сколько лечит; time: сколько секунд действует; speed: во сколько раз быстрее бег; radius: откуда магнит тянет монеты
  bonus: { fromWave: 2, delay: [6, 14], bossDelay: [30, 40], dist: [5, 9], life: 20, reach: 1.7, hurt: 0.8, kinds: {
    aid:    { name: 'Аптечка', about: 'Здоровье +{0}', color: '#4fe07a', heal: 50 },
    shield: { name: 'Щит', about: 'Отобьёт один удар', color: '#4aa8ff' },
    ammo:   { name: 'Бесконечные патроны', about: '{0} секунд без перезарядки', color: '#ffb52e', time: 10 },
    speed:  { name: 'Ускорение', about: '{0} секунд быстрого бега', color: '#ffe84a', time: 10, speed: 1.35 },
    magnet: { name: 'Магнит', about: '{0} секунд монеты рядом летят к вам', color: '#ff5a4a', time: 10, radius: 5 },
  } },
  // Холодное оружие, по возрастанию силы и цены. Продаётся только за монеты, с первого начинают. Модели: MODELS.blades в guns.js
  // damage: урон каждому, кого задел удар; radius: докуда достаёт; arcDeg: ширина взмаха; cooldown: секунд между ударами; shield: сколько прочности снимает с люка водолаза спереди (у люка armor); rack: полка
  racks: ['С кухни и из сарая', 'Для большого боя'],
  blades: {
    knife:   { rack: 0, name: 'Кухонный нож', about: 'Взят с кухни маяка. Достаёт только вблизи.', price: 0, damage: 2, radius: 2.1, arcDeg: 90, cooldown: 0.55, push: 6, shield: 3 },
    hunter:  { rack: 0, name: 'Охотничий нож', about: 'Острее кухонного: топляк падает с одного удара.', price: 250, damage: 3, radius: 2.2, arcDeg: 95, cooldown: 0.52, push: 6, shield: 4 },
    cleaver: { rack: 0, name: 'Тесак', about: 'Широкий и тяжёлый, с кухни корабля.', price: 800, damage: 3.7, radius: 2.3, arcDeg: 110, cooldown: 0.55, push: 8, shield: 5 },
    machete: { rack: 0, name: 'Мачете', about: 'Длинный клинок, косит сразу нескольких.', price: 2000, damage: 4.4, radius: 2.6, arcDeg: 130, cooldown: 0.52, push: 8, shield: 6 },
    hook:    { rack: 0, name: 'Багор', about: 'Достаёт издалека и отталкивает.', price: 4000, damage: 5, radius: 3.1, arcDeg: 120, cooldown: 0.55, push: 14, shield: 7 },
    saber:   { rack: 1, name: 'Абордажная сабля', about: 'Быстрая и с широким взмахом.', price: 7000, damage: 5.5, radius: 2.9, arcDeg: 170, cooldown: 0.46, push: 9, shield: 8 },
    axe:     { rack: 1, name: 'Пожарный топор', about: 'Сметает всех вокруг и сбивает щит сразу.', price: 11000, damage: 7.5, radius: 3.1, arcDeg: 200, cooldown: 0.5, push: 13, shield: 14 },
    katana:  { rack: 1, name: 'Катана', about: 'Лёгкая, быстрая и очень острая.', price: 16000, damage: 9, radius: 3.3, arcDeg: 210, cooldown: 0.38, push: 9, shield: 14 },
    scythe:  { rack: 1, name: 'Боевая коса', about: 'Косит толпу, как траву.', price: 23000, damage: 13, radius: 3.8, arcDeg: 270, cooldown: 0.5, push: 12, shield: 20 },
    anchor:  { rack: 1, name: 'Якорь', about: 'Бьёт по кругу. Борова валит с одного удара.', price: 32000, damage: 26, radius: 4.1, arcDeg: 360, cooldown: 0.6, push: 20, shield: 40 },
  },
  maxAlive: 150,
  heartChance: 0.02,
  // С волной у врагов растёт здоровье: с волны from на per за каждую волну (0.07 = на 7% от начального). Взрывун не меняется, чтобы его можно было обезвредить одним ударом. У боссов свой рост, смотрите bossPlan
  // late и grow: после волны late здоровье всех врагов, и боссов тоже, каждую волну ещё в 1 + grow раза больше, чтобы и лучшее оружие не давало играть без конца
  tough: { from: 3, per: 0.07, not: ['bomber'], late: 20, grow: 0.18 },
  // С каждой следующей картой: hp: насколько больше здоровья у врагов и боссов (кроме tough.not), damage: насколько сильнее они бьют, coins: насколько больше монет с них падает. Доли от числа на первой карте
  rise: { hp: 0.04, damage: 0.03, coins: 0.07 },
  // damage: сколько здоровья из 100 отнимает удар; mass: кто кого расталкивает; size: рост модели; hint: подсказка в волне, где враг появился впервые; tip: совет в итогах боя, если героя победил он (без tip показывается hint)
  enemies: {
    walker: { name: 'Топляк', tip: 'Не подпускайте толпу вплотную: отбегайте, а ближних бейте в упор',  hp: 3,  speed: 2.5, damage: 25, radius: 0.55, reach: 1.15, points: 10, push: 1, mass: 1 },
    runner: { name: 'Шустрик', tip: 'Держитесь на открытом месте и встречайте их ударом вблизи', hp: 2,  speed: 5.0, damage: 15, radius: 0.45, reach: 1.05, points: 20, push: 1.3, mass: 1, hint: 'Шустрики: быстрые, но хрупкие' },
    // взрывается рядом с героем или от пули и ранит всех вокруг; удар холодным оружием обезвреживает его без взрыва
    bomber: { name: 'Взрывун', hp: 2,  speed: 7.2, damage: 35, radius: 0.5, reach: 0, points: 40, push: 1.1, mass: 1, fuseRange: 2.3, fuse: 0.5, blast: 2.9, blastDamage: 8, hint: 'Взрывуны: стреляйте издалека или бейте вблизи' },
    piglet: { name: 'Подсвинок', hp: 9, speed: 3.6, damage: 30, radius: 0.72, reach: 1.3, points: 50, push: 0.4, mass: 3, size: 0.66,
              chargeRange: 8, windup: 0.5, chargeSpeed: 14, chargeTime: 0.55, stun: 0.7, hint: 'Подсвинки: быстрые, уходите вбок от рывка' },
    brute:  { name: 'Боров', tip: 'Дождитесь замаха, шагните вбок и стреляйте, пока он оглушён',   hp: 26, speed: 1.9, damage: 45, radius: 1.15, reach: 1.8,  points: 100, push: 0.12, mass: 12, size: 1.12, big: true,
              chargeRange: 10, windup: 0.75, chargeSpeed: 13, chargeTime: 0.85, stun: 1.1, hint: 'Боров: огромный, бьёт очень больно' },
    // держится на расстоянии near..far и плюётся; flight: сколько секунд летит плевок, splash: радиус брызг
    spitter: { name: 'Плевун', hp: 5, speed: 2.8, damage: 10, radius: 0.6, reach: 1.1, points: 60, push: 0.8, mass: 1.5,
              near: 6, far: 9.5, windup: 0.6, pause: 2.6, flight: 1.05, splash: 1.5, spitDamage: 20, hint: 'Плевуны: уходите из красного круга' },
    // armor: сколько урона спереди держит люк; холодное оружие снимает с него свой shield
    diver:  { name: 'Водолаз', hp: 6, speed: 2.1, damage: 30, radius: 0.7, reach: 1.45, points: 80, push: 0.35, mass: 4, armor: 14, hint: 'Водолазы: пробейте щит или зайдите сзади' },
  },
  // Боссы выходят по порядку: волна from, потом каждые every волн. После последнего круг начинается снова, здоровья больше в 1 + lapHp раза за круг.
  // Здоровье растёт и с силой своего оружия: (power оружия / ref босса) в степени gunHp. С сильным оружием бой всё равно короче, но не секундный. rage: доля здоровья, с которой босс в ярости; rageHearts: сколько сердечек он тогда роняет
  // crowd: какая доля обычных врагов приходит в волну с боссом (у босса может быть записана своя)
  bossPlan: { from: 5, every: 5, lapHp: 0.8, gunHp: 0.6, rage: 0.5, rageHearts: 1, delay: 2.2, crowd: 0.5, usual: ['crab', 'bosun', 'jelly', 'captain'] }, // usual: боссы карты, у которой нет своих (bosses в maps)
  // Место босса на карте (rank): 0 приходит на 5-й волне, 1 на 10-й, 2 на 15-й, 3 на 20-й. Отсюда здоровье, урон и монеты, поэтому на всех картах боссы одинаково трудные и щедрые.
  // ref: для какого по силе оружия рассчитано здоровье; pause: пауза между приёмами, сек; damage: удар при касании
  bossRank: [
    { hp: 60, crowd: 0.3, ref: 3.4, damage: 25, points: 1000, coins: 40, pause: 1.5, size: 1.4 },
    { hp: 190, ref: 8, damage: 30, points: 2000, coins: 90, pause: 1.4, size: 1.45 },
    { hp: 400, ref: 14, damage: 30, points: 3500, coins: 160, pause: 1.3, size: 1.5 },
    { hp: 800, ref: 28, damage: 35, points: 6000, coins: 260, pause: 1.1, size: 1.55 },
  ],
  // moves: приёмы (что они делают, записано в MOVES в game.js и в файлах bosses-*.js); near и far: какое расстояние держит; orb: цвет снарядов; she: босс женского рода; любое число из bossRank можно записать своё
  // look: как стоит и двигается, см. pose в boss-moves.js; voice и pitch: чей рёв и насколько он выше
  bosses: {
    // Остров маяка
    crab:    { rank: 0, name: 'Клешнерук', speed: 2.7, radius: 1.8, reach: 2.7, size: 1.45, near: 0, far: 3, moves: ['dash', 'clap', 'fan'], orb: '#7fd8ff', hint: 'Уходите вбок с красной полосы' },
    pumpkin: { rank: 1, name: 'Пугало Тыквоголов', speed: 2.9, radius: 1.4, reach: 2.4, near: 3, far: 8, moves: ['pitchfork', 'pumpkins', 'crows', 'strawhop'], orb: '#ff8a2c', hint: 'Тыквы взрываются огнём: не стойте рядом',
               look: { gait: 'hop', arm: [-0.5, -1.2], wide: 0.35 }, voice: 'witch', pitch: 0.8 },
    stump:   { rank: 2, name: 'Старый Пень', speed: 1.9, radius: 1.9, reach: 2.8, near: 0, far: 7, moves: ['roots', 'acorns', 'leaves', 'rootcage'], orb: '#ff9a3c', hint: 'Корни бегут по земле: отходите вбок',
               look: { gait: 'many', arm: [-0.5, -0.5], wide: 0.3 }, voice: 'stone', pitch: 0.85 },
    fakelight: { rank: 3, name: 'Лживый Маяк', speed: 2.3, radius: 1.9, reach: 2.8, near: 5, far: 10, moves: ['lightbeam', 'lampfan', 'bricks', 'stomps', 'nightcrew'], orb: '#ffe27a', hint: 'Бегите по кругу впереди луча',
               look: { gait: 'step', arm: [-0.4, -0.4], wide: 0.25, stride: 0.45 }, voice: 'stone', pitch: 1.1 },
    // Старый порт
    rat:     { rank: 0, name: 'Крысиный Барон', speed: 3.4, radius: 1.5, reach: 2.4, near: 0, far: 5, moves: ['ratdash', 'cheese', 'rats'], orb: '#ffd24a', hint: 'Бросается дважды подряд: не расслабляйтесь',
               look: { gait: 'step', arm: [-0.9, -0.9], wide: 0.15, lean: 0.22 }, voice: 'beast', pitch: 1.5 },
    bosun:   { rank: 1, name: 'Боцман Якорь', speed: 2.4, radius: 1.7, reach: 2.6, size: 1.5, near: 0, far: 5, moves: ['anchor', 'spin', 'crew'], hint: 'Не стойте перед якорем' },
    crane:   { rank: 2, name: 'Кран Крюкохват', speed: 2.2, radius: 1.9, reach: 2.8, near: 5, far: 10, moves: ['hook', 'crates', 'craneswing', 'magnet'], orb: '#ffc62a', hint: 'Крюк тащит к себе: сходите с полосы',
               look: { gait: 'step', arm: [-0.3, -1.1], wide: 0.2, stride: 0.4 }, voice: 'stone', pitch: 0.7 },
    dread:   { rank: 3, name: 'Броненосец Ржавый', speed: 2.1, radius: 2, reach: 2.9, near: 6, far: 11, moves: ['broadside', 'torpedoes', 'smoke', 'ram', 'sailors'], orb: '#ff7a3c', hint: 'Торпеды сами ищут вас: уворачивайтесь в последний миг',
               look: { gait: 'step', arm: [-1.45, -1.45], wide: 0.1, swing: 0.05, stride: 0.4 }, voice: 'bosun', pitch: 0.75 },
    // Ледяная бухта
    penguin: { rank: 0, name: 'Генерал Пингвин', speed: 2.7, radius: 1.5, reach: 2.4, near: 0, far: 4, moves: ['bellyslide', 'snowballs', 'chicks'], orb: '#e8fbff', hint: 'Скользит на пузе туда и обратно',
               look: { gait: 'step', arm: [0, 0], wide: 0.45, swing: 0, stride: 0.5, flap: 5, beat: 0.2 }, voice: 'bird', pitch: 0.75 },
    walrus:  { rank: 1, name: 'Морж Бивень', speed: 2.3, radius: 1.8, reach: 2.7, near: 0, far: 6, moves: ['bodyslam', 'tuskspikes', 'icebreath'], orb: '#9fe4ff', hint: 'После прыжка на льду скользко: отходите дальше',
               look: { gait: 'step', arm: [-0.4, -0.7], wide: 0.2 }, voice: 'beast', pitch: 0.7 },
    blizzard: { rank: 2, name: 'Баба Вьюга', she: true, speed: 2.7, radius: 1.6, reach: 2.5, near: 4, far: 8, moves: ['snowstorm', 'icicles', 'snowspiral', 'icecage'], orb: '#bfefff', hint: 'Вьюга сдувает: бегите против ветра',
               look: { gait: 'hover', arm: [-0.7, -0.7], wide: 0.35, bob: 0.5 }, voice: 'witch', pitch: 1 },
    mammoth: { rank: 3, name: 'Мамонт Вековой', speed: 2.5, radius: 2.1, reach: 3, near: 0, far: 7, moves: ['stampede', 'icequake', 'trunkblow', 'avalanche', 'herd'], orb: '#d2f3fb', hint: 'Три рывка подряд, потом он устаёт',
               look: { gait: 'step', gait4: true, arm: [0, 0], swing: 0.3, stride: 0.3, lean: 0.02 }, voice: 'beast', pitch: 0.5 },
    // Огненная гора
    lizard:  { rank: 0, name: 'Ящер Уголёк', speed: 3.1, radius: 1.5, reach: 2.4, near: 0, far: 4, moves: ['flamebreath', 'emberdash', 'embers'], orb: '#ff7a2c', hint: 'За ним горит земля: не бегите следом',
               look: { gait: 'step', arm: [-0.8, -0.8], wide: 0.2, lean: 0.14 }, voice: 'beast', pitch: 1.25 },
    smith:   { rank: 1, name: 'Кузнец Горн', speed: 2.3, radius: 1.8, reach: 2.7, near: 0, far: 7, moves: ['hammerfall', 'anvils', 'hammerline', 'sparks'], orb: '#ffb52e', hint: 'После удара молотом он долго отдыхает',
               look: { gait: 'step', arm: [-0.6, -1.0], wide: 0.2 }, voice: 'bosun', pitch: 0.85 },
    firecock: { rank: 2, name: 'Жар-Петух', speed: 3, radius: 1.6, reach: 2.5, near: 3, far: 8, moves: ['eggs', 'peck', 'feathers', 'firewave'], orb: '#ff9a3a', hint: 'Из яиц вылупляются зомби: держитесь подальше',
               look: { gait: 'step', arm: [0, 0], wide: 0.25, swing: 0, stride: 0.5, flap: 4, beat: 0.25 }, voice: 'bird', pitch: 1.1 },
    golem:   { rank: 3, name: 'Голем Вулканыч', speed: 2, radius: 2, reach: 3, near: 0, far: 9, moves: ['eruption', 'lavacrack', 'fists', 'lavarings', 'stonekids'], orb: '#ff6a1c', hint: 'Огонь остаётся на земле: выбирайте чистое место',
               look: { gait: 'step', arm: [-0.3, -0.3], wide: 0.22, stride: 0.4 }, voice: 'stone', pitch: 0.6 },
    // Пляж сокровищ
    turtle:  { rank: 0, name: 'Черепаха Сундук', she: true, speed: 2.4, radius: 1.6, reach: 2.5, near: 0, far: 5, moves: ['shellspin', 'shells', 'sandhop'], orb: '#ffb0a0', hint: 'Пока крутится, пули её почти не ранят',
               look: { gait: 'step', arm: [-0.4, -0.4], wide: 0.3, stride: 0.4 }, voice: 'beast', pitch: 1.0 },
    gorilla: { rank: 1, name: 'Горилла Кокос', she: true, speed: 2.9, radius: 1.8, reach: 2.7, near: 0, far: 7, moves: ['apejump', 'coconuts', 'banana', 'barrels'], orb: '#ffcf3a', hint: 'Бананы возвращаются: следите за спиной',
               look: { gait: 'step', arm: [-0.35, -0.35], wide: 0.12, lean: 0.24, swing: 0.4 }, voice: 'beast', pitch: 0.8 },
    skeleton: { rank: 2, name: 'Джо Костяшка', speed: 3, radius: 1.5, reach: 2.6, near: 2, far: 8, moves: ['sabers', 'bonering', 'cannonade', 'gravedig'], orb: '#efe0c0', hint: 'Ныряет в песок и вылезает под ногами: бегите',
               look: { gait: 'step', arm: [-0.6, -0.8], wide: 0.2, stride: 0.45 }, voice: 'captain', pitch: 1.15 },
    idol:    { rank: 3, name: 'Золотой Идол', speed: 2.2, radius: 1.9, reach: 2.8, near: 4, far: 10, moves: ['idoleyes', 'idolheads', 'gemspiral', 'goldcage', 'sandpull', 'guards'], orb: '#5fffe0', hint: 'Лучей два: держитесь между ними',
               look: { gait: 'hop', arm: [-0.3, -0.3], wide: 0.15 }, voice: 'stone', pitch: 1.3 },
    // Туманная топь
    toad:    { rank: 0, name: 'Жаба Бульба', she: true, speed: 3, radius: 1.7, reach: 2.5, near: 0, far: 6, moves: ['tongue', 'toadleap', 'bubbles'], orb: '#a8e84a', hint: 'Язык тащит к себе: сходите с полосы',
               look: { gait: 'hop', arm: [0, 0], wide: 0.1, swing: 0 }, voice: 'beast', pitch: 0.95 },
    mosquito: { rank: 1, name: 'Комариха Зуда', she: true, speed: 3.4, radius: 1.4, reach: 2.4, near: 4, far: 8, moves: ['sting', 'gnats', 'bloodspit'], orb: '#c4283a', hint: 'Жалит дважды подряд: уходите вбок оба раза',
               look: { gait: 'hover', arm: [0, 0], bob: 0.5, flap: 38, beat: 0.45, trail: 0.4 }, voice: 'bird', pitch: 1.6 },
    kikimora: { rank: 2, name: 'Кикимора', she: true, speed: 2.7, radius: 1.5, reach: 2.4, near: 5, far: 9, moves: ['cauldron', 'vanish', 'curse', 'swampcage', 'swampfolk'], orb: '#a8e84a', hint: 'Исчезает и появляется рядом: не стойте на месте',
               look: { gait: 'step', arm: [-0.9, -1.0], wide: 0.2, lean: 0.12 }, voice: 'witch', pitch: 1.15 },
    croc:    { rank: 3, name: 'Дед Крокодил', speed: 2.5, radius: 1.9, reach: 2.9, near: 0, far: 8, moves: ['chomp', 'tailspin', 'mudwave', 'dive', 'teethline', 'nephews'], orb: '#c8b46a', hint: 'Ныряет в грязь: бегите от бугра на земле',
               look: { gait: 'step', arm: [-0.5, -0.9], wide: 0.2, stride: 0.4 }, voice: 'beast', pitch: 0.6 },
    // Луна-парк
    clown:   { rank: 0, name: 'Клоун Хохотун', speed: 3, radius: 1.5, reach: 2.4, near: 2, far: 6, moves: ['pies', 'balloons', 'springjump'], orb: '#ff7ab0', hint: 'Торты липкие: не наступайте в крем',
               look: { gait: 'step', arm: [-0.7, -0.9], wide: 0.35, stride: 0.55, swing: 0.4 }, voice: 'witch', pitch: 1.35 },
    strongman: { rank: 1, name: 'Силач Гиря', speed: 2.5, radius: 1.7, reach: 2.7, near: 0, far: 7, moves: ['kettles', 'pound', 'bullrush', 'juggling'], orb: '#c93a3a', hint: 'Гиря летит туда и обратно',
               look: { gait: 'step', arm: [-0.3, -0.3], wide: 0.25 }, voice: 'bosun', pitch: 1.0 },
    carousel: { rank: 2, name: 'Бешеная Карусель', she: true, speed: 2.4, radius: 1.8, reach: 2.7, near: 3, far: 8, moves: ['merryspin', 'ponies', 'music', 'vortex'], orb: '#b46af0', hint: 'Лошадки скачут стеной: ищите проход',
               look: { gait: 'step', arm: [-0.6, -0.6], wide: 0.4, turret: 0.8 }, voice: 'jelly', pitch: 1.2 },
    ringmaster: { rank: 3, name: 'Мистер Цилиндр', speed: 2.7, radius: 1.6, reach: 2.6, near: 2.5, far: 7, moves: ['whip', 'cards', 'vanishact', 'doubles', 'firehoops', 'troupe'], orb: '#c46af0', hint: 'Его двойники слабые: ищите настоящего',
               look: { gait: 'step', arm: [-0.9, -0.7], wide: 0.25 }, voice: 'captain', pitch: 1.25 },
    // Кристальная пещера
    bat:     { rank: 0, name: 'Граф Мышкин', speed: 3.2, radius: 1.4, reach: 2.4, near: 2, far: 6, moves: ['swoop', 'screech', 'bats'], orb: '#c48aff', hint: 'Пикирует дважды: уходите вбок оба раза',
               look: { gait: 'hover', arm: [0, 0], bob: 0.6, flap: 7, beat: 0.45, trail: 0.6 }, voice: 'bird', pitch: 1.35 },
    spider:  { rank: 1, name: 'Кристальный Паук', speed: 3, radius: 1.7, reach: 2.6, near: 2, far: 7, moves: ['webs', 'shardburst', 'pounce', 'crystalline'], orb: '#b48af6', hint: 'В паутине вы идёте медленно: обходите её',
               look: { gait: 'many', arm: [-0.1, -0.1], wide: 0.05, swing: 0 }, voice: 'witch', pitch: 0.7 },
    mole:    { rank: 2, name: 'Крот Бур', speed: 2.6, radius: 1.7, reach: 2.7, near: 0, far: 8, moves: ['tunnel', 'drilldash', 'tnt', 'cavein'], orb: '#ffd24a', hint: 'Роет ход прямо под вас: не стойте на месте',
               look: { gait: 'step', arm: [-0.7, -1.0], wide: 0.2, lean: 0.1 }, voice: 'beast', pitch: 1.1 },
    dragon:  { rank: 3, name: 'Кристальный Дракон', speed: 2.4, radius: 2, reach: 3, near: 2, far: 7, moves: ['dragonbreath', 'crystalrain', 'wingbeat', 'crystalquake', 'dragontail'], orb: '#b48af6', hint: 'От луча бегите по кругу, не назад',
               look: { gait: 'step', gait4: true, arm: [0, 0], swing: 0.3, stride: 0.3, lean: 0.02 }, voice: 'beast', pitch: 0.55 },
    // Морское дно
    angler:  { rank: 0, name: 'Рыба-Удильщик', speed: 2.6, radius: 1.7, reach: 2.6, near: 2, far: 7, moves: ['lure', 'bite', 'bubblefan'], orb: '#5fffe0', hint: 'Огонёк тянет к себе: бегите от него',
               look: { gait: 'step', arm: [0, 0], wide: 0.4, swing: 0, stride: 0.5, flap: 3, beat: 0.25 }, voice: 'beast', pitch: 0.85 },
    shark:   { rank: 1, name: 'Акула-Молот', she: true, speed: 3, radius: 1.7, reach: 2.7, near: 0, far: 7, moves: ['sharkdash', 'hammerdrop', 'finhunt', 'coralline'], orb: '#8ad0f0', hint: 'Уходит в песок и всплывает под вами',
               look: { gait: 'step', arm: [-0.5, -0.8], wide: 0.2, lean: 0.12 }, voice: 'beast', pitch: 0.75 },
    seaking: { rank: 3, name: 'Царь Глубин', speed: 2.3, radius: 1.9, reach: 2.9, near: 2.5, far: 7, moves: ['trident', 'whirlpool', 'tide', 'coralcage', 'anchorrain', 'drowned'], orb: '#5fc4f0', hint: 'В волне всегда есть проход: ищите его',
               look: { gait: 'many', arm: [-0.4, -0.5], wide: 0.22, swing: 0 }, voice: 'captain', pitch: 0.75 },
    jelly:   { rank: 2, name: 'Королева медуз', she: true, speed: 2.6, radius: 1.8, reach: 2.6, near: 6, far: 10, moves: ['bolts', 'ring', 'brood'], orb: '#ff7ae0', hint: 'Не останавливайтесь: бьют молнии' },
    // Чёрный маяк. Спрут здесь на 10-й волне, поэтому здоровья у него меньше обычного (bossHp у карты)
    captain: { rank: 3, name: 'Капитан Спрут', speed: 2.8, radius: 1.9, reach: 2.8, near: 4, far: 9, moves: ['tents', 'volley', 'dash', 'fan', 'crew'], orb: '#ffb52e', hint: 'Щупальца бьют из-под ног' },
    lamplighter: { rank: 0, name: 'Фонарщик Мрак', speed: 2.8, radius: 1.4, reach: 2.4, near: 3, far: 7, moves: ['darklamps', 'shadowstep', 'wisps'], orb: '#a86aff', hint: 'Тёмный огонь жжётся: обходите лужи',
               look: { gait: 'step', arm: [-0.9, -0.7], wide: 0.22 }, voice: 'witch', pitch: 0.6 },
    raven:   { rank: 2, name: 'Ворон Гроза', speed: 2.9, radius: 1.6, reach: 2.5, near: 4, far: 9, moves: ['thunder', 'ravendive', 'blackfeathers', 'stormwind'], orb: '#8ae0ff', hint: 'Молнии бьют по следам: не останавливайтесь',
               look: { gait: 'hover', arm: [0, 0], bob: 0.6, flap: 5, beat: 0.4, trail: 0.6 }, voice: 'bird', pitch: 0.6 },
    // за него монет как за босса 10-й волны: Спрут на этой карте уже заплатил как за 20-ю
    darkkeeper: { rank: 3, name: 'Чёрный Смотритель', speed: 2.5, radius: 1.7, reach: 2.7, near: 3, far: 9, moves: ['blackbeam', 'anchorpull', 'darkcage', 'blacktide', 'darkleap', 'shadows'], coins: 90, hp: 550, orb: '#a86aff', hint: 'Это тень Тихона: бегите впереди лучей',
               look: { gait: 'step', arm: [-0.7, -0.6], wide: 0.22 }, voice: 'captain', pitch: 0.65 },
  },
  // Новогоднее событие (js/party.js, задания показывает js/quests.js). from и until: первый и последний день по часам устройства, дальше всё выключается само.
  // id: метка этого праздника в памяти браузера, для следующего года нужна новая. near: радиус круга у ёлки; toy: ёлочные шары (chance: доля зомби в колпаках, из которых падает шар, most: сколько лежит сразу, life: секунд)
  // tasks устроены как в quests; каждое выполняют один раз. bonus: монеты за все пять. Алмазы входят в общий дневной предел gemsDay
  party: {
    id: 'ny2027', from: '2026-12-24', until: '2027-01-14', near: 7.5, toy: { chance: 0.05, most: 6, life: 25 },
    bonus: [40, 70, 110, 160, 220],
    tasks: {
      nyHat:  { text: 'Победите {n|зомби|зомби} в колпаках', pic: 'hat', goals: [200, 400, 700, 1100, 1600], pay: 2 },
      nyToy:  { text: 'Соберите {n|ёлочный шар|ёлочных шаров|ёлочных шара} с зомби', pic: 'bauble', goals: [15, 25, 35, 50, 70], pay: 2.2 },
      nyTree: { text: 'Победите {n|зомби|зомби} в круге у ёлки', pic: 'fir', goals: [30, 60, 100, 160, 240], pay: 2.2 },
      nySnow: { text: 'Отбейте на заснеженном Острове маяка {n|волну|волн|волны}', pic: 'flake', goals: [6, 9, 13, 18, 24], pay: 2 },
      nyBoss: { text: 'Победите в праздники {n|босса|боссов}', pic: 'bells', goals: [1, 2, 3, 4, 6], pay: 2 },
    },
  },
  // Испытание дня (js/trial.js): каждый день следующее из списка, first: день, когда выпало первое. Оружие на бой дают, поэтому условия равны и у новичка, и у богатого игрока; монеты с зомби не падают, вся награда за победу.
  // coins и chest: монеты за победу и за каждую седьмую победу, по ступеням из quests.steps; gems: алмазы за победу, входят в общий дневной предел gemsDay
  // list: gun (нет = стрелять нельзя) и blade: что дают; waves: кто приходит в каждой волне (boss: 0..3, место босса на этой карте); alive: сколько врагов сразу на поле; every: пауза между появлениями, сек
  // hp: во сколько раз крепче зомби (по волнам не растёт); speed: во сколько раз они быстрее; life: сколько здоровья у героя; hearts: false = сердечек нет; pop: каждый зомби взрывается; ice: скользко везде; look: своё освещение из LOOKS (maps.js); calm: не на картах с камнями, гейзерами и молниями
  trials: {
    first: '2026-12-25', coins: [50, 90, 120, 150, 180], chest: [150, 250, 350, 450, 550], gems: 1, week: 7,
    list: {
      blades: { name: 'Без единого выстрела', text: 'Стрелять нельзя, только холодное оружие.', blade: 'saber', alive: 30, every: 0.3,
        waves: [{ walker: 20 }, { walker: 24, runner: 6 }, { walker: 26, runner: 12 }, { walker: 26, runner: 12, piglet: 3 }, { walker: 30, runner: 16, piglet: 5 }] },
      runners: { name: 'Нашествие шустриков', text: 'Приходят одни шустрики, зато толпами.', gun: 'minismg', blade: 'cleaver', alive: 70, every: 0.09, hp: 1.7,
        waves: [{ runner: 36 }, { runner: 54 }, { runner: 74 }, { runner: 96 }, { runner: 120 }] },
      glass: { name: 'Хрустальное сердце', text: 'Один удар, и вы проиграли.', gun: 'pistol', blade: 'hook', alive: 45, every: 0.2, hp: 1.5, life: 1, hearts: false, calm: true,
        waves: [{ walker: 26 }, { walker: 34, runner: 8 }, { walker: 40, runner: 16 }, { walker: 46, runner: 24, piglet: 2 }] },
      pop: { name: 'Гремучие зомби', text: 'Каждый побеждённый зомби взрывается. Не стойте рядом.', gun: 'rifle', blade: 'hook', alive: 60, every: 0.13, hp: 1.4, pop: { time: 0.7, radius: 2.1, damage: 20, foeDamage: 2 },
        waves: [{ walker: 32 }, { walker: 42, runner: 10 }, { walker: 50, runner: 18, piglet: 2 }, { walker: 58, runner: 24, piglet: 4 }, { walker: 66, runner: 30, piglet: 6, brute: 1 }] },
      bosses: { name: 'Три босса', text: 'Волн с толпой нет: три босса, один за другим.', gun: 'heavy', blade: 'axe', alive: 12, every: 0.8, calm: true,
        waves: [{ boss: 0, walker: 8 }, { boss: 1, walker: 10 }, { boss: 2, walker: 12 }] },
      herd: { name: 'Стадо боровов', text: 'Только боровы и подсвинки. Уходите вбок от рывка.', gun: 'heavy', blade: 'katana', alive: 24, every: 0.35, hp: 1.6,
        waves: [{ piglet: 9 }, { piglet: 11, brute: 3 }, { piglet: 15, brute: 5 }, { piglet: 18, brute: 7 }, { piglet: 22, brute: 10 }] },
      night: { name: 'Ночная вахта', text: 'Темно, видно только в луче фонаря.', gun: 'flame', blade: 'machete', alive: 100, every: 0.08, hp: 2.4, look: 'night',
        waves: [{ walker: 40 }, { walker: 54, runner: 20 }, { walker: 64, runner: 30, bomber: 4 }, { walker: 74, runner: 40, bomber: 6, piglet: 6 }, { walker: 84, runner: 50, bomber: 8, piglet: 8, brute: 3 }] },
      ice: { name: 'Всё во льду', text: 'Вся земля замёрзла: вас заносит на каждом шагу.', gun: 'minismg', blade: 'hook', alive: 70, every: 0.1, hp: 1.6, look: 'frozen', ice: true,
        waves: [{ walker: 34 }, { walker: 44, runner: 14 }, { walker: 54, runner: 22, piglet: 2 }, { walker: 62, runner: 30, piglet: 5 }, { walker: 70, runner: 38, piglet: 8 }] },
      crowd: { name: 'Несметная толпа', text: 'Зомби слабые, но их очень много.', gun: 'minigun', blade: 'scythe', alive: 150, every: 0.03, hp: 3,
        waves: [{ walker: 110 }, { walker: 150, runner: 20 }, { walker: 180, runner: 50 }, { walker: 200, runner: 80, bomber: 4 }, { walker: 230, runner: 110, bomber: 8 }] },
      spit: { name: 'Ядовитый дождь', text: 'Плевуны и водолазы. Ревун сбивает плевки на лету.', gun: 'horn', blade: 'axe', alive: 24, every: 0.4,
        waves: [{ spitter: 8 }, { spitter: 10, diver: 3 }, { spitter: 14, diver: 5 }, { spitter: 17, diver: 8 }, { spitter: 20, diver: 10 }] },
      bombers: { name: 'Осторожно, взрывуны', text: 'Одни взрывуны. Удар вблизи убирает их без взрыва.', gun: 'revolver', blade: 'saber', alive: 14, every: 0.3,
        waves: [{ bomber: 12 }, { bomber: 20 }, { bomber: 28 }, { bomber: 38 }, { bomber: 50 }] },
      rush: { name: 'Быстрая перемотка', text: 'Все зомби бегают в полтора раза быстрее.', gun: 'frost', blade: 'machete', alive: 90, every: 0.09, hp: 1.9, speed: 1.5,
        waves: [{ walker: 40 }, { walker: 52, runner: 14 }, { walker: 62, runner: 22, piglet: 4 }, { walker: 72, runner: 30, piglet: 7 }, { walker: 82, runner: 38, piglet: 9, brute: 2 }] },
    },
  },
  // Почта: письма игрокам, новые сверху. id не менять: по нему игра помнит, что прочитано и забрано.
  // news и fixed: что нового и что исправили; gems: подарок алмазами (0 = без подарка), until: последний день, когда его можно забрать.
  letters: [
    { id: '2026-12-25-check', date: '2026-12-25', title: 'Большая проверка', text: 'Мы проверили всю игру: карты, героев, оружие, магазин и задания. Вот что починили.', gems: 0,
      news: [], fixed: ['После финала боссы у Чёрного маяка снова нападают в полную силу.', 'Полоска здоровья показывает правильно после смены героя.', 'В ночных и ледяных испытаниях у неба правильный цвет.', 'Надписи и кнопки больше не налезают друг на друга на маленьких телефонах.'] },
    { id: '2026-12-25-bonus', date: '2026-12-25', title: 'Пузыри с бонусами', text: 'Со второй волны на карте появляются пузыри. Пробегите сквозь пузырь, и бонус ваш.', gems: 0,
      news: ['Аптечка лечит, а щит отбивает один удар.', 'Бесконечные патроны, ускорение и магнит для монет действуют 10 секунд.', 'Пузырь прилетает один раз за волну, в бою с боссом может прилететь второй. Через 20 секунд он лопается.'],
      fixed: ['Снова видны снег, дождь и гейзеры, а в центре карты больше не лежит белый кубик.'] },
    { id: '2026-12-25-trial', date: '2026-12-25', title: 'Испытание дня', text: 'Каждый день вас ждёт новый бой со своим условием. Кнопка в главном меню.', gems: 0,
      news: ['Двенадцать разных испытаний: ночь, лёд, три босса подряд, бой без единого выстрела и другие.', 'Оружие на бой дают всем одинаковое, а попыток сколько угодно.', 'За победу монеты и алмаз, за каждую седьмую ещё и сундук с монетами.'], fixed: [] },
    { id: '2026-12-25-guns', date: '2026-12-25', title: 'Оружие: вторая проверка', text: 'Мы ещё раз проверили всё оружие, теперь и на новых боссах.', gems: 0,
      news: ['Сигналка, Дисковый ПП, Дробовик, Морозильник и Пожарный топор стали сильнее.', 'Огнемёт, Ракетница, Молниемёт, Воронка и Ревун больнее бьют боссов.'],
      fixed: ['Снайперка и Гарпун больше не бьют боссов сильнее, чем дорогое оружие.', 'Штормовая пушка побеждает боссов не так быстро.'] },
    { id: '2026-12-25-edge', date: '2026-12-25', title: 'Боссы не убегают', text: 'Клешнерук и другие боссы иногда выпрыгивали в море. Больше не получится.', gems: 0,
      news: [], fixed: ['Боссы больше не вылетают за край карты.', 'Сердечки и монеты всегда падают туда, где их можно подобрать.'] },
    { id: '2026-12-24-bosses-3', date: '2026-12-24', title: 'Свои боссы на всех картах', text: 'Последние четыре карты получили своих боссов. Теперь их в игре сорок, и все разные.', gems: 0,
      news: ['В Луна-парке: Клоун Хохотун, Силач Гиря, Бешеная Карусель и Мистер Цилиндр.', 'На Морском дне: Рыба-Удильщик, Акула-Молот, Королева медуз и Царь Глубин.', 'В Кристальной пещере: Граф Мышкин, Кристальный Паук, Крот Бур и Кристальный Дракон.', 'У Чёрного маяка: Фонарщик Мрак, Капитан Спрут, Ворон Гроза и Чёрный Смотритель.'], fixed: [] },
    { id: '2026-12-24-bosses-2', date: '2026-12-24', title: 'Ещё двенадцать боссов', text: 'Свои боссы появились ещё на трёх картах.', gems: 0,
      news: ['На Огненной горе: Ящер Уголёк, Кузнец Горн, Жар-Петух и Голем Вулканыч.', 'На Пляже сокровищ: Черепаха Сундук, Горилла Кокос, Джо Костяшка и Золотой Идол.', 'В Туманной топи: Жаба Бульба, Комариха Зуда, Кикимора и Дед Крокодил.'],
      fixed: ['Снаряды новых боссов теперь хорошо видно: раньше были заметны только круги.'] },
    { id: '2026-12-24-bosses', date: '2026-12-24', title: 'Новые боссы', text: 'Теперь у каждой карты будут свои боссы. Первые десять уже на месте.', gems: 0,
      news: ['На Острове маяка ждут Пугало Тыквоголов, Старый Пень и Лживый Маяк.', 'В Старом порту: Крысиный Барон, Кран Крюкохват и Броненосец Ржавый.', 'В Ледяной бухте: Генерал Пингвин, Морж Бивень, Баба Вьюга и Мамонт Вековой.'], fixed: [] },
    { id: '2026-12-24-aim', date: '2026-12-24', title: 'Автоприцел стал умнее', text: 'Герой теперь замечает, что врага закрывает стена.', gems: 0,
      news: [], fixed: ['Автоприцел выбирает ближайшего врага, в которого можно попасть.', 'Зомби, стоящих вплотную к стене или камню, теперь легче подстрелить.'] },
    { id: '2026-12-24-promo', date: '2026-12-24', title: 'Промокоды', text: 'В почте появилась вкладка для промокодов.', gems: 0,
      news: ['Введите код на вкладке «Промокод» и получите награду.', 'Каждый код действует один раз.'], fixed: [] },
    { id: '2026-12-24-balance', date: '2026-12-24', title: 'Оружие стало честнее', text: 'Мы проверили всё оружие, героев и карты и подправили то, что было слабее своей цены.', gems: 0,
      news: ['Оружие дороже Пистолета стало сильнее, и разница между ступенями заметнее.', 'Старый порт открывается за 7 волн, Ледяная бухта за 8, Огненная гора за 9.', 'У Пчеловодки Златы больше здоровья, Робот Фонарь стреляет чаще, а Лесоруб Потап бьёт чуть слабее.', 'После 20-й волны враги крепнут гораздо быстрее.'],
      fixed: ['Сигналка и Гранатомёт теперь как следует ранят боссов.', 'В ящике больше не бывает оружия слабее вашего.'] },
    { id: '2026-12-24-party', date: '2026-12-24', title: 'С наступающим!', text: 'На маяке праздник. Зомби тоже принарядились.', gems: 0,
      news: ['На Острове маяка выпал снег, на башне горят гирлянды.', 'На каждой карте стоит ёлка, а зомби пришли в колпаках.', 'Пять праздничных заданий: кнопка «Новый год» в главном меню.', 'Праздник идёт до 14 января, потом всё станет как прежде.'],
      fixed: ['Сердечки лучше видно на снегу.'] },
    { id: '2026-12-24-story', date: '2026-12-24', title: 'История идёт дальше', text: 'Теперь у погони за Спрутом есть конец.', gems: 0,
      news: ['На каждый новый остров Тихон плывёт в короткой сценке.', 'Капитан Спрут ждёт у Чёрного маяка на 10-й волне. Победите его и узнаете, чем всё кончится.', 'Сценки можно пересмотреть: Настройки, вкладка «История».'], fixed: [] },
    { id: '2026-12-24-coins', date: '2026-12-24', title: 'Монеты за бой', text: 'Небольшое, но важное изменение.', gems: 0,
      news: ['Монеты за бой попадают в кошелёк, когда герой погибает.', 'Если выйти из боя раньше, игра предупредит, что его монеты пропадут.', 'В бою видно, сколько зомби уже засчитано по заданию.'],
      fixed: ['Взрывуны, которые взорвались сами, теперь засчитываются в заданиях.'] },
    { id: '2026-12-24', date: '2026-12-24', title: 'Большое обновление', text: 'Теперь я буду писать вам сюда о каждом обновлении.', gems: 0,
      news: ['Начало истории: Капитан Спрут крадёт огонь маяка.', 'Новое обучение с подсказками для первого боя.', 'Чем дальше карта, тем крепче враги и тем больше монет.', 'Сердечки и монеты обведены, их легче заметить в бою.'],
      fixed: ['Кнопки меню больше не перекрывают друг друга на низких экранах телефонов.', 'Зомби в главном меню больше не дёргаются.'] },
  ],
  // Промокоды: здесь только отпечатки, самих кодов в файлах быть не должно. Строку печатает node tools/promo.js --gems 15
  // gems и coins: награда, until: последний день кода (необязательно), many: код многоразовый.
  promos: [
    { hash: 'ffa3a6ca97eb2a6cac72f86c9c66186f', gems: 5000, coins: 100000, many: true }, // ТЕСТОВЫЙ, убрать перед выпуском
  ],
  // Задания и достижения (js/quests.js). Награды только монетами. Ступень игрока = сколько чисел из steps не больше его лучшей волны, от неё зависят цели (goals) и награды.
  quests: {
    steps: [6, 9, 13, 17], // лучшая волна, с которой начинается ступень 2, 3, 4 и 5
    coins: [10, 20, 35, 60, 90], // награда за обычное задание на каждой ступени, умножается на его pay
    daily: [12, 22, 30, 38, 46], // то же для срочного задания, и столько же сверху за все три
    gems: 1, gemsDay: 3, // алмазов за каждое выполненное задание, и срочное, и обычное, сверх монет; gemsDay: больше за день не дают
    hours: 6, // раз в столько часов появляются новые срочные задания: в 0, 6, 12 и 18 по часам устройства
    medals: [20, 70, 220], // награда за бронзу, серебро и золото
    // text: {n} число, {n|волну|волн|волны} число со словом (для 1, для 5 и для 2; третье слово можно не писать, если оно как второе); one: засчитывается лучший бой, а не сумма; from: предлагать, если игрок доходил до такой волны; map: только если карта открыта
    // pic: значок из icons.js или портрет врага
    tasks: {
      kills:  { text: 'Победите {n|зомби|зомби}', pic: 'walker', goals: [150, 300, 500, 800, 1100], pay: 0.9 },
      axe:    { text: 'Победите холодным оружием {n|зомби|зомби}', pic: 'axe', goals: [15, 25, 40, 60, 80], pay: 1 },
      runner: { text: 'Победите {n|шустрика|шустриков}', pic: 'runner', goals: [20, 50, 90, 130, 180], pay: 0.9 },
      waves:  { text: 'Отбейте {n|волну|волн|волны}', pic: 'flag', goals: [8, 12, 16, 20, 24], pay: 1.1 },
      coins:  { text: 'Соберите в бою {n|монету|монет|монеты}', pic: 'coin', goals: [40, 120, 250, 400, 600], pay: 0.9 },
      wave:   { text: 'Дойдите до {n}-й волны', pic: 'flag', goals: [5, 7, 9, 12, 16], pay: 1.2, one: true },
      combo:  { text: 'Соберите серию из {n|зомби|зомби}', pic: 'bolt', goals: [20, 40, 70, 100, 150], pay: 1.1, one: true },
      clean:  { text: 'Отбейте {n|волну|волн|волны} подряд без единого удара', pic: 'shield', goals: [2, 2, 3, 4, 5], pay: 1.4, one: true },
      box:    { text: 'Подберите {n|ящик|ящиков|ящика} с парашютом', pic: 'box', goals: [1, 2, 3, 3, 4], pay: 1.1, from: 3 },
      lent:   { text: 'Победите {n|зомби|зомби} оружием из ящика', pic: 'box', goals: [20, 40, 80, 120, 170], pay: 1.1, from: 3 },
      bomber: { text: 'Победите {n|взрывуна|взрывунов}', pic: 'bomber', goals: [6, 12, 25, 40, 60], pay: 1, from: 4 },
      defuse: { text: 'Обезвредьте холодным оружием {n|взрывуна|взрывунов}', pic: 'bomber', goals: [2, 5, 8, 10, 15], pay: 1.3, from: 4 },
      piglet: { text: 'Победите {n|подсвинка|подсвинков}', pic: 'piglet', goals: [5, 10, 18, 28, 40], pay: 1, from: 5 },
      boss:   { text: 'Победите {n|босса|боссов}', pic: 'crab', goals: [1, 1, 2, 3, 4], pay: 1.4, from: 5 },
      brute:  { text: 'Победите {n|борова|боровов}', pic: 'brute', goals: [3, 6, 10, 18, 28], pay: 1.1, from: 7 },
      spitter: { text: 'Победите {n|плевуна|плевунов}', pic: 'spitter', goals: [4, 6, 12, 20, 30], pay: 1.1, from: 8 },
      diver:  { text: 'Победите {n|водолаза|водолазов}', pic: 'diver', goals: [4, 6, 12, 20, 30], pay: 1.1, from: 9 },
      barrel: { text: 'Взорвите бочками {n|зомби|зомби} в порту', pic: 'barrel', goals: [10, 15, 25, 40, 60], pay: 1.2, map: 'port' },
      'on-port': { text: 'Отбейте в Старом порту {n|волну|волн|волны}', pic: 'map:port', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'port' },
      'on-ice': { text: 'Отбейте в Ледяной бухте {n|волну|волн|волны}', pic: 'map:ice', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'ice' },
      'on-volcano': { text: 'Отбейте на Огненной горе {n|волну|волн|волны}', pic: 'map:volcano', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'volcano' },
      'on-beach': { text: 'Отбейте на Пляже сокровищ {n|волну|волн|волны}', pic: 'map:beach', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'beach' },
      'on-swamp': { text: 'Отбейте в Туманной топи {n|волну|волн|волны}', pic: 'map:swamp', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'swamp' },
      'on-park': { text: 'Отбейте в Луна-парке {n|волну|волн|волны}', pic: 'map:park', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'park' },
      'on-seabed': { text: 'Отбейте на Морском дне {n|волну|волн|волны}', pic: 'map:seabed', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'seabed' },
      'on-cave': { text: 'Отбейте в Кристальной пещере {n|волну|волн|волны}', pic: 'map:cave', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'cave' },
      'on-dark': { text: 'Отбейте у Чёрного маяка {n|волну|волн|волны}', pic: 'map:dark', goals: [5, 7, 9, 10, 12], pay: 1.1, map: 'dark' },
    },
    // goals: бронза, серебро, золото. Счёт ведётся за всё время игры
    awards: {
      kills:  { name: 'Гроза берега', text: 'Победите {n|зомби|зомби}', icon: 'skull', goals: [500, 5000, 30000] },
      axe:    { name: 'Рукопашник', text: 'Победите холодным оружием {n|зомби|зомби}', icon: 'axe', goals: [50, 500, 3000] },
      wave:   { name: 'Стойкий смотритель', text: 'Дойдите до {n}-й волны', icon: 'flag', goals: [5, 10, 20] },
      waves:  { name: 'Ночная вахта', text: 'Отбейте {n|волну|волн|волны}', icon: 'clock', goals: [30, 200, 1000] },
      boss:   { name: 'Охотник на боссов', text: 'Победите {n|босса|боссов}', icon: 'trophy', goals: [1, 10, 40] },
      kinds:  { name: 'Коллекция боссов', text: 'Победите {n|босса|разных боссов}', icon: 'trophy', goals: [4, 15, 40] },
      tens:   { name: 'Путешественник', text: 'Дойдите до 10-й волны на {n|карте|картах}', icon: 'home', goals: [1, 2, 4] },
      guns:   { name: 'Оружейник', text: 'Соберите {n|оружие|видов оружия}', icon: 'gun', goals: [5, 10, 25] }, // огнестрельное и холодное, без оружия за деньги
      coins:  { name: 'Копилка', text: 'Соберите в бою {n|монету|монет|монеты}', icon: 'coin', goals: [500, 5000, 30000] },
      combo:  { name: 'Не остановить', text: 'Соберите серию из {n|зомби|зомби}', icon: 'bolt', goals: [50, 150, 400] },
      clean:  { name: 'Неуловимый', text: 'Отбейте {n|волну|волн|волны} подряд без единого удара', icon: 'shield', goals: [3, 6, 10] },
      defuse: { name: 'Сапёр', text: 'Обезвредьте холодным оружием {n|взрывуна|взрывунов}', icon: 'axe', goals: [10, 60, 250] },
      box:    { name: 'Небесная почта', text: 'Подберите {n|ящик|ящиков|ящика} с парашютом', icon: 'box', goals: [5, 25, 100] },
      barrel: { name: 'Пиротехник', text: 'Взорвите бочками {n|зомби|зомби}', icon: 'barrel', goals: [20, 150, 600] },
      hatch:  { name: 'Открывашка', text: 'Сбейте холодным оружием {n|люк|люков|люка} водолазов', icon: 'shield', goals: [5, 40, 150] },
      days:   { name: 'Верный маяку', text: 'Выполните все три срочных задания {n|раз|раз|раза}', icon: 'heart', goals: [1, 15, 60] },
    },
  },
  // Какой босс приходит в волну n: { id, lap } или null; ids: порядок боссов на этой карте
  bossOf(n, ids = CONFIG.bossPlan.usual) { const p = CONFIG.bossPlan, k = (n - p.from) / p.every; return k < 0 || k % 1 ? null : { id: ids[k % ids.length], lap: Math.floor(k / ids.length) }; },
  // Состав волны n (с первой)
  wave(n) {
    const boss = CONFIG.bossOf(n), part = boss ? CONFIG.bosses[boss.id].crowd ?? CONFIG.bossPlan.crowd : 1, from = (w, k) => n < w ? 0 : Math.max(1, Math.round(k * part));
    return {
      walker: Math.round((12 + n * 6 + n * n * 0.7) * part),
      runner: from(2, n * 4 - 3),
      bomber: from(3, n * 0.9),
      piglet: from(4, n * 0.6),
      brute: from(6, n / 2 - 1.4),
      spitter: from(7, n / 2 - 1),
      diver: from(8, n / 2 - 1),
      alive: Math.min(Math.round((16 + n * 12) * part), CONFIG.maxAlive), // сколько врагов одновременно на экране
      every: Math.max(0.06, 0.42 - n * 0.04) / part, // пауза между появлениями, сек
    };
  },
};
for (const k in CONFIG.bosses) { const b = CONFIG.bosses[k]; CONFIG.bosses[k] = { push: 0, mass: 80, big: true, boss: true, ...CONFIG.bossRank[b.rank], ...b }; }
