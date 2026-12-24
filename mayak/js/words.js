// Переводы: русская надпись ¦ английский ¦ испанский ¦ португальский ¦ немецкий ¦ французский ¦ турецкий ¦ китайский ¦ японский ¦ корейский.
// {0} и {n}: число или слово из игры; {n|волну|волн|волны}: число со словом (для 1, для 5, для 2), в других языках {n|один|много}.
// Хвост после ## различает одинаковые русские слова, на экране его нет. Проверка: node tools/lang.js. После правки: python3 tools/fonts.py
const WORDS = `
== Меню и общие кнопки
Последний маяк ¦ The Last Lighthouse ¦ El último faro ¦ O último farol ¦ Der letzte Leuchtturm ¦ Le dernier phare ¦ Son Deniz Feneri ¦ 最后的灯塔 ¦ 最後の灯台 ¦ 마지막 등대
Последний ¦ The Last ¦ El último ¦ O último ¦ Der letzte ¦ Le dernier ¦ Son Deniz ¦ 最后的 ¦ 最後の ¦ 마지막
маяк ¦ Lighthouse ¦ faro ¦ farol ¦ Leuchtturm ¦ phare ¦ Feneri ¦ 灯塔 ¦ 灯台 ¦ 등대
Пропустить ¦ Skip ¦ Saltar ¦ Pular ¦ Überspringen ¦ Passer ¦ Atla ¦ 跳过 ¦ スキップ ¦ 건너뛰기
Бежать ¦ Move ¦ Correr ¦ Correr ¦ Laufen ¦ Courir ¦ Koş ¦ 移动 ¦ 移動 ¦ 이동
Стрелять ¦ Shoot ¦ Disparar ¦ Atirar ¦ Schießen ¦ Tirer ¦ Ateş et ¦ 射击 ¦ 射撃 ¦ 사격
Задания ¦ Tasks ¦ Misiones ¦ Missões ¦ Aufgaben ¦ Missions ¦ Görevler ¦ 任务 ¦ ミッション ¦ 임무
Играть ¦ Play ¦ Jugar ¦ Jogar ¦ Spielen ¦ Jouer ¦ Oyna ¦ 开始 ¦ プレイ ¦ 시작
Поверните телефон боком: так удобнее ¦ Turn your phone sideways for a better view ¦ Gira el móvil: así es más cómodo ¦ Vire o celular de lado: fica melhor ¦ Dreh das Handy quer, so spielt es sich besser ¦ Tournez le téléphone, c'est plus pratique ¦ Telefonu yan çevir, daha rahat olur ¦ 横屏游玩体验更佳 ¦ スマホを横向きにすると遊びやすくなります ¦ 휴대폰을 가로로 돌리면 더 편해요
Магазин ¦ Shop ¦ Tienda ¦ Loja ¦ Laden ¦ Boutique ¦ Mağaza ¦ 商店 ¦ ショップ ¦ 상점
Стрелковое ¦ Guns ¦ De fuego ¦ Armas ¦ Schusswaffen ¦ Tir ¦ Silahlar ¦ 枪械 ¦ 銃 ¦ 총기
Холодное ¦ Melee ¦ Cuerpo a cuerpo ¦ Lâminas ¦ Nahkampf ¦ Mêlée ¦ Yakın dövüş ¦ 近战 ¦ 近接 ¦ 근접
Специальное предложение ¦ Special offer ¦ Oferta especial ¦ Oferta especial ¦ Sonderangebot ¦ Offre spéciale ¦ Özel teklif ¦ 特别优惠 ¦ 特別オファー ¦ 특별 상품
Специальные предложения ¦ Special offers ¦ Ofertas especiales ¦ Ofertas especiais ¦ Sonderangebote ¦ Offres spéciales ¦ Özel teklifler ¦ 特别优惠列表 ¦ 特別オファー一覧 ¦ 특별 상품 목록
Алмазы ¦ Diamonds ¦ Diamantes ¦ Diamantes ¦ Diamanten ¦ Diamants ¦ Elmaslar ¦ 钻石 ¦ ダイヤ ¦ 다이아
Карты ¦ Maps ¦ Mapas ¦ Mapas ¦ Karten ¦ Cartes ¦ Haritalar ¦ 地图 ¦ マップ ¦ 지도
Карта ¦ Map ¦ Mapa ¦ Mapa ¦ Karte ¦ Carte ¦ Harita ¦ 地图 ¦ マップ ¦ 지도
Герои ¦ Heroes ¦ Héroes ¦ Heróis ¦ Helden ¦ Héros ¦ Kahramanlar ¦ 英雄 ¦ ヒーロー ¦ 영웅
Пауза ¦ Pause ¦ Pausa ¦ Pausa ¦ Pause ¦ Pause ¦ Duraklatıldı ¦ 暂停 ¦ ポーズ ¦ 일시정지
Продолжить ¦ Resume ¦ Continuar ¦ Continuar ¦ Weiter ¦ Reprendre ¦ Devam et ¦ 继续 ¦ 再開 ¦ 계속하기
Настройки ¦ Settings ¦ Ajustes ¦ Ajustes ¦ Einstellungen ¦ Réglages ¦ Ayarlar ¦ 设置 ¦ 設定 ¦ 설정
Заново ¦ Restart ¦ Reiniciar ¦ Reiniciar ¦ Neu starten ¦ Relancer ¦ Baştan ¦ 重来 ¦ やり直す ¦ 다시 시작
В меню ¦ Menu ¦ Menú ¦ Menu ¦ Menü ¦ Menu ¦ Menü ¦ 主菜单 ¦ メニュー ¦ 메뉴로
Рекорды ¦ Records ¦ Récords ¦ Recordes ¦ Rekorde ¦ Records ¦ Rekorlar ¦ 排行榜 ¦ ランキング ¦ 순위표
Маяк погас ¦ The light went out ¦ El faro se apagó ¦ O farol se apagou ¦ Das Licht ist aus ¦ Le phare s'est éteint ¦ Fener söndü ¦ 灯塔熄灭了 ¦ 灯台の火が消えた ¦ 등대가 꺼졌어요
Ещё раз ¦ Again ¦ Otra vez ¦ De novo ¦ Nochmal ¦ Rejouer ¦ Tekrar ¦ 再来一次 ¦ もう一度 ¦ 한 번 더
Сбросить ¦ Reset ¦ Restablecer ¦ Redefinir ¦ Zurücksetzen ¦ Réinitialiser ¦ Sıfırla ¦ 重置 ¦ リセット ¦ 초기화
Язык ¦ Language ¦ Idioma ¦ Idioma ¦ Sprache ¦ Langue ¦ Dil ¦ 语言 ¦ 言語 ¦ 언어
Как на устройстве ¦ Same as device ¦ Como en el dispositivo ¦ Igual ao aparelho ¦ Wie auf dem Gerät ¦ Comme l'appareil ¦ Cihazla aynı ¦ 跟随系统 ¦ 端末と同じ ¦ 기기 설정과 동일
Посмотреть в магазине ¦ See in the shop ¦ Ver en la tienda ¦ Ver na loja ¦ Im Laden ansehen ¦ Voir en boutique ¦ Mağazada gör ¦ 去商店看看 ¦ ショップで見る ¦ 상점에서 보기
Ваше имя ¦ Your name ¦ Tu nombre ¦ Seu nome ¦ Dein Name ¦ Votre nom ¦ Adın ¦ 你的名字 ¦ あなたの名前 ¦ 내 이름
Впишите имя ¦ Enter a name ¦ Escribe un nombre ¦ Digite um nome ¦ Namen eingeben ¦ Entrez un nom ¦ Bir ad yaz ¦ 输入名字 ¦ 名前を入力 ¦ 이름 입력
Готово ¦ Done ¦ Listo ¦ Pronto ¦ Fertig ¦ OK ¦ Tamam ¦ 完成 ¦ 完了 ¦ 완료
Удар ¦ Strike ¦ Golpe ¦ Golpe ¦ Schlag ¦ Coup ¦ Vuruş ¦ 近战攻击 ¦ 近接攻撃 ¦ 근접 공격
Закрыть ¦ Close ¦ Cerrar ¦ Fechar ¦ Schließen ¦ Fermer ¦ Kapat ¦ 关闭 ¦ 閉じる ¦ 닫기
Задания и достижения ¦ Tasks and achievements ¦ Misiones y logros ¦ Missões e conquistas ¦ Aufgaben und Erfolge ¦ Missions et succès ¦ Görevler ve başarılar ¦ 任务与成就 ¦ ミッションと実績 ¦ 임무와 업적
Предыдущая карта ¦ Previous map ¦ Mapa anterior ¦ Mapa anterior ¦ Vorherige Karte ¦ Carte précédente ¦ Önceki harita ¦ 上一张地图 ¦ 前のマップ ¦ 이전 지도
Следующая карта ¦ Next map ¦ Mapa siguiente ¦ Próximo mapa ¦ Nächste Karte ¦ Carte suivante ¦ Sonraki harita ¦ 下一张地图 ¦ 次のマップ ¦ 다음 지도
== Герои
Смотритель Тихон ¦ Tikhon the Keeper ¦ Tijon el farero ¦ Tikhon, o faroleiro ¦ Wärter Tichon ¦ Tikhon le gardien ¦ Fenerci Tihon ¦ 守塔人季洪 ¦ 灯台守チーホン ¦ 등대지기 티혼
Тихон ¦ Tikhon ¦ Tijon ¦ Tikhon ¦ Tichon ¦ Tikhon ¦ Tihon ¦ 季洪 ¦ チーホン ¦ 티혼
Хозяин маяка. Знает здесь каждый камень. ¦ Master of the lighthouse. Knows every stone here. ¦ El dueño del faro. Conoce cada piedra. ¦ O dono do farol. Conhece cada pedra daqui. ¦ Herr des Leuchtturms. Kennt hier jeden Stein. ¦ Le maître du phare. Il connaît chaque pierre. ¦ Fenerin sahibi. Buradaki her taşı bilir. ¦ 灯塔的主人，熟悉这里的每块石头。 ¦ 灯台の主。ここの石ころ一つまで知っている。 ¦ 등대의 주인. 이곳의 돌 하나까지 다 알아요.
Без слабых мест ¦ No weak spots ¦ Sin puntos débiles ¦ Sem pontos fracos ¦ Keine Schwächen ¦ Aucun point faible ¦ Zayıf yanı yok ¦ 没有弱点 ¦ 弱点なし ¦ 약점이 없음
Ни в чём не лучший ¦ Not the best at anything ¦ No destaca en nada ¦ Não é o melhor em nada ¦ Nirgends der Beste ¦ Ne brille en rien ¦ Hiçbir şeyde en iyi değil ¦ 没有突出的强项 ¦ 飛び抜けた強みもなし ¦ 특출난 장점도 없음
Кок Савелий ¦ Savely the Cook ¦ Saveli el cocinero ¦ Savely, o cozinheiro ¦ Koch Saweli ¦ Saveli le cuistot ¦ Aşçı Saveli ¦ 厨师萨韦利 ¦ コックのサヴェリー ¦ 요리사 사벨리
Савелий ¦ Savely ¦ Saveli ¦ Savely ¦ Saweli ¦ Saveli ¦ Saveli ¦ 萨韦利 ¦ サヴェリー ¦ 사벨리
Кормил весь флот. Сдвинуть его с места непросто. ¦ Fed the whole fleet. Not easy to push around. ¦ Alimentó a toda la flota. No es fácil moverlo. ¦ Alimentou a frota inteira. Difícil tirá-lo do lugar. ¦ Hat die ganze Flotte bekocht. Schwer von der Stelle zu bewegen. ¦ Il a nourri toute la flotte. Dur de le faire bouger. ¦ Bütün filoyu doyurdu. Onu yerinden oynatmak zor. ¦ 喂饱过整支舰队，谁也别想推动他。 ¦ 艦隊全員の胃袋を支えた男。簡単には動じない。 ¦ 함대 전체를 먹여 살렸죠. 쉽게 밀리지 않아요.
Много здоровья, сердечки лечат сильнее ¦ Lots of health, hearts heal more ¦ Mucha vida, los corazones curan más ¦ Muita vida, corações curam mais ¦ Viel Leben, Herzen heilen mehr ¦ Beaucoup de vie, les cœurs soignent plus ¦ Bol can, kalpler daha çok iyileştirir ¦ 生命值高，爱心回复更多 ¦ 体力が多く、ハートの回復量アップ ¦ 체력이 많고 하트 회복량 증가
Медленно бегает ¦ Runs slowly ¦ Corre despacio ¦ Corre devagar ¦ Läuft langsam ¦ Court lentement ¦ Yavaş koşar ¦ 跑得慢 ¦ 足が遅い ¦ 달리기가 느림
Спасательница Майя ¦ Maya the Lifeguard ¦ Maya la socorrista ¦ Maya, a salva-vidas ¦ Rettungsschwimmerin Maja ¦ Maya la sauveteuse ¦ Cankurtaran Maya ¦ 救生员玛雅 ¦ ライフガードのマヤ ¦ 구조대원 마야
Майя ¦ Maya ¦ Maya ¦ Maya ¦ Maja ¦ Maya ¦ Maya ¦ 玛雅 ¦ マヤ ¦ 마야
Обгонит любую волну, даже волну зомби. ¦ Outruns any wave, even a wave of zombies. ¦ Más rápida que cualquier ola, incluso de zombis. ¦ Mais rápida que qualquer onda, até de zumbis. ¦ Schneller als jede Welle, sogar eine Zombiewelle. ¦ Plus rapide que toutes les vagues, même de zombies. ¦ Her dalgayı geçer, zombi dalgasını bile. ¦ 跑得过任何浪潮，包括僵尸潮。 ¦ どんな波より速い。ゾンビの波でも。 ¦ 어떤 파도보다 빨라요. 좀비 떼도 문제없죠.
Бегает и перезаряжает быстрее всех ¦ Fastest runner and reloader ¦ La más rápida al correr y recargar ¦ A mais rápida para correr e recarregar ¦ Läuft und lädt am schnellsten ¦ La plus rapide pour courir et recharger ¦ En hızlı koşan ve şarjör değiştiren ¦ 跑步和换弹最快 ¦ 移動とリロードが最速 ¦ 이동과 재장전이 가장 빠름
Мало здоровья ¦ Low health ¦ Poca vida ¦ Pouca vida ¦ Wenig Leben ¦ Peu de vie ¦ Canı az ¦ 生命值低 ¦ 体力が少ない ¦ 체력이 적음
Пчеловодка Злата ¦ Zlata the Beekeeper ¦ Zlata la apicultora ¦ Zlata, a apicultora ¦ Imkerin Slata ¦ Zlata l'apicultrice ¦ Arıcı Zlata ¦ 养蜂人兹拉塔 ¦ 養蜂家ズラータ ¦ 양봉가 즐라타
Злата ¦ Zlata ¦ Zlata ¦ Zlata ¦ Slata ¦ Zlata ¦ Zlata ¦ 兹拉塔 ¦ ズラータ ¦ 즐라타
Механик и пчеловод. Её оружие жужжит без остановки. ¦ Mechanic and beekeeper. Her gun never stops buzzing. ¦ Mecánica y apicultora. Su arma zumba sin parar. ¦ Mecânica e apicultora. Sua arma zumbe sem parar. ¦ Mechanikerin und Imkerin. Ihre Waffe summt pausenlos. ¦ Mécano et apicultrice. Son arme bourdonne sans arrêt. ¦ Tamirci ve arıcı. Silahı hiç durmadan vızıldar. ¦ 既是机械师又养蜂，她的枪嗡嗡响个不停。 ¦ 整備士で養蜂家。銃はブンブン鳴りやまない。 ¦ 정비사이자 양봉가. 총이 쉬지 않고 윙윙거려요.
Стреляет чаще всех ¦ Highest rate of fire ¦ La que más rápido dispara ¦ A que atira mais rápido ¦ Schießt am schnellsten ¦ La cadence de tir la plus rapide ¦ En hızlı ateş eden ¦ 射速最快 ¦ 連射が最速 ¦ 연사 속도 최고
Лесоруб Потап ¦ Potap the Lumberjack ¦ Potap el leñador ¦ Potap, o lenhador ¦ Holzfäller Potap ¦ Potap le bûcheron ¦ Oduncu Potap ¦ 伐木工波塔普 ¦ 木こりのポタープ ¦ 나무꾼 포타프
Потап ¦ Potap ¦ Potap ¦ Potap ¦ Potap ¦ Potap ¦ Potap ¦ 波塔普 ¦ ポタープ ¦ 포타프
Валит дубы. Зомби для него просто кусты. ¦ Fells oaks. To him zombies are just bushes. ¦ Tala robles. Para él los zombis son arbustos. ¦ Derruba carvalhos. Para ele zumbis são só arbustos. ¦ Fällt Eichen. Zombies sind für ihn nur Gestrüpp. ¦ Il abat des chênes. Pour lui, les zombies sont des buissons. ¦ Meşeleri devirir. Zombiler onun için sadece çalı. ¦ 能砍倒橡树，僵尸对他来说不过是灌木。 ¦ 樫の木も倒す男。ゾンビなんてただの茂み。 ¦ 참나무도 쓰러뜨려요. 좀비쯤은 덤불이죠.
Страшный удар вблизи и крепкое здоровье ¦ Terrifying melee and solid health ¦ Golpe brutal de cerca y mucha vida ¦ Golpe brutal de perto e muita vida ¦ Wuchtiger Nahkampf und viel Leben ¦ Coup terrible au corps à corps et bonne santé ¦ Müthiş yakın vuruş ve sağlam can ¦ 近战威力惊人，体格结实 ¦ 強烈な近接攻撃と高い体力 ¦ 무시무시한 근접 공격과 튼튼한 체력
Стреляет реже других ¦ Shoots slower than others ¦ Dispara más lento que los demás ¦ Atira mais devagar que os outros ¦ Schießt langsamer als andere ¦ Tire moins vite que les autres ¦ Diğerlerinden yavaş ateş eder ¦ 射速比别人慢 ¦ 連射が遅い ¦ 연사가 느림
Робот Фонарь ¦ Lantern the Robot ¦ Robot Farol ¦ Robô Lanterna ¦ Roboter Laterne ¦ Lanterne le robot ¦ Robot Fener ¦ 机器人灯笼 ¦ ロボット・ランタン ¦ 로봇 랜턴
Фонарь ¦ Lantern ¦ Farol ¦ Lanterna ¦ Laterne ¦ Lanterne ¦ Fener ¦ 灯笼 ¦ ランタン ¦ 랜턴
Собран из старого маяка. Светит, стреляет, не спит. ¦ Built from an old lighthouse. Shines, shoots, never sleeps. ¦ Hecho con un viejo faro. Alumbra, dispara y no duerme. ¦ Feito de um velho farol. Brilha, atira e não dorme. ¦ Aus einem alten Leuchtturm gebaut. Leuchtet, schießt, schläft nie. ¦ Construit avec un vieux phare. Il éclaire, tire et ne dort pas. ¦ Eski bir fenerden yapıldı. Parlar, ateş eder, uyumaz. ¦ 用旧灯塔拼成，会发光、会开枪、不睡觉。 ¦ 古い灯台から生まれた。光る、撃つ、眠らない。 ¦ 낡은 등대로 만들었어요. 빛나고, 쏘고, 잠들지 않아요.
Больше всех здоровья и частая стрельба ¦ Most health and rapid fire ¦ La mayor vida y disparo rápido ¦ Mais vida que todos e tiro rápido ¦ Am meisten Leben und schnelles Feuer ¦ Le plus de vie et un tir rapide ¦ En çok can ve seri ateş ¦ 生命值最高，射速快 ¦ 体力が最大で連射も速い ¦ 체력 최고, 빠른 연사
Медленный, и сердечки лечат вдвое слабее ¦ Slow, and hearts heal half as much ¦ Lento, y los corazones curan la mitad ¦ Lento, e corações curam a metade ¦ Langsam, und Herzen heilen nur halb ¦ Lent, et les cœurs soignent moitié moins ¦ Yavaş, kalpler yarı yarıya iyileştirir ¦ 速度慢，爱心回复减半 ¦ 足が遅く、ハートの回復量は半分 ¦ 느리고 하트 회복량이 절반
== Карты
Остров маяка ¦ Lighthouse Island ¦ Isla del Faro ¦ Ilha do Farol ¦ Leuchtturminsel ¦ Île du Phare ¦ Fener Adası ¦ 灯塔岛 ¦ 灯台の島 ¦ 등대 섬
на Острове маяка ¦ on Lighthouse Island ¦ en la Isla del Faro ¦ na Ilha do Farol ¦ auf der Leuchtturminsel ¦ sur l'Île du Phare ¦ Fener Adası'nda ¦ 在灯塔岛 ¦ 灯台の島で ¦ 등대 섬에서
Осенний остров с маяком ¦ An autumn island with a lighthouse ¦ Una isla otoñal con un faro ¦ Uma ilha de outono com farol ¦ Herbstinsel mit Leuchtturm ¦ Une île d'automne et son phare ¦ Fenerli bir sonbahar adası ¦ 矗立着灯塔的秋日小岛 ¦ 灯台の立つ秋の島 ¦ 등대가 있는 가을 섬
Старый порт ¦ Old Port ¦ Puerto Viejo ¦ Porto Velho ¦ Alter Hafen ¦ Vieux Port ¦ Eski Liman ¦ 旧港口 ¦ 古い港 ¦ 낡은 항구
в Старом порту ¦ in the Old Port ¦ en el Puerto Viejo ¦ no Porto Velho ¦ im Alten Hafen ¦ au Vieux Port ¦ Eski Liman'da ¦ 在旧港口 ¦ 古い港で ¦ 낡은 항구에서
Красные бочки взрываются ¦ Red barrels explode ¦ Los barriles rojos explotan ¦ Os barris vermelhos explodem ¦ Rote Fässer explodieren ¦ Les barils rouges explosent ¦ Kırmızı variller patlar ¦ 红色油桶会爆炸 ¦ 赤い樽は爆発する ¦ 빨간 통은 폭발해요
Стреляйте в красные бочки, когда рядом зомби ¦ Shoot red barrels when zombies are near them ¦ Dispara a los barriles rojos cuando haya zombis cerca ¦ Atire nos barris vermelhos quando houver zumbis perto ¦ Schieß auf rote Fässer, wenn Zombies daneben sind ¦ Tirez sur les barils rouges quand des zombies sont près ¦ Yanında zombi varken kırmızı varillere ateş et ¦ 僵尸靠近红色油桶时开枪引爆 ¦ ゾンビが近くにいるとき赤い樽を撃とう ¦ 좀비가 가까이 있을 때 빨간 통을 쏘세요
Ледяная бухта ¦ Ice Bay ¦ Bahía Helada ¦ Baía Gelada ¦ Eisbucht ¦ Baie Glacée ¦ Buz Koyu ¦ 冰封海湾 ¦ 氷の入り江 ¦ 얼음 만
в Ледяной бухте ¦ in Ice Bay ¦ en la Bahía Helada ¦ na Baía Gelada ¦ in der Eisbucht ¦ dans la Baie Glacée ¦ Buz Koyu'nda ¦ 在冰封海湾 ¦ 氷の入り江で ¦ 얼음 만에서
На льду вас заносит ¦ You slide on the ice ¦ En el hielo resbalas ¦ Você escorrega no gelo ¦ Auf dem Eis rutschst du ¦ On glisse sur la glace ¦ Buzda kayarsın ¦ 冰面会打滑 ¦ 氷の上では滑る ¦ 얼음 위에서 미끄러져요
Осторожно: на голубом льду скользко ¦ Careful: the blue ice is slippery ¦ Cuidado: el hielo azul resbala ¦ Cuidado: o gelo azul escorrega ¦ Vorsicht: Blaues Eis ist glatt ¦ Attention : la glace bleue glisse ¦ Dikkat: mavi buz kaygan ¦ 小心：蓝色冰面很滑 ¦ 注意：青い氷は滑ります ¦ 조심하세요: 파란 얼음은 미끄러워요
Огненная гора ¦ Fire Mountain ¦ Montaña de Fuego ¦ Montanha de Fogo ¦ Feuerberg ¦ Mont de Feu ¦ Ateş Dağı ¦ 火焰山 ¦ 炎の山 ¦ 불의 산
на Огненной горе ¦ on Fire Mountain ¦ en la Montaña de Fuego ¦ na Montanha de Fogo ¦ auf dem Feuerberg ¦ sur le Mont de Feu ¦ Ateş Dağı'nda ¦ 在火焰山 ¦ 炎の山で ¦ 불의 산에서
С горы летят горящие камни ¦ Burning rocks fall from the mountain ¦ Caen rocas ardientes de la montaña ¦ Pedras em chamas caem da montanha ¦ Vom Berg fliegen brennende Steine ¦ Des pierres en feu tombent du mont ¦ Dağdan yanan kayalar yağar ¦ 山上会落下燃烧的石块 ¦ 山から燃える岩が降る ¦ 산에서 불타는 돌이 떨어져요
Уходите из красных кругов, лаву обходите ¦ Leave the red circles and avoid the lava ¦ Sal de los círculos rojos y esquiva la lava ¦ Saia dos círculos vermelhos e evite a lava ¦ Raus aus roten Kreisen, Lava umgehen ¦ Quittez les cercles rouges, évitez la lave ¦ Kırmızı dairelerden çık, lavdan uzak dur ¦ 离开红圈，绕开岩浆 ¦ 赤い円から離れ、溶岩を避けよう ¦ 빨간 원에서 벗어나고 용암을 피하세요
Пляж сокровищ ¦ Treasure Beach ¦ Playa del Tesoro ¦ Praia do Tesouro ¦ Schatzstrand ¦ Plage au Trésor ¦ Hazine Plajı ¦ 宝藏海滩 ¦ 宝の浜辺 ¦ 보물 해변
на Пляже сокровищ ¦ on Treasure Beach ¦ en la Playa del Tesoro ¦ na Praia do Tesouro ¦ am Schatzstrand ¦ sur la Plage au Trésor ¦ Hazine Plajı'nda ¦ 在宝藏海滩 ¦ 宝の浜辺で ¦ 보물 해변에서
Старые пушки стреляют за вас ¦ Old cannons fire for you ¦ Viejos cañones disparan por ti ¦ Velhos canhões atiram por você ¦ Alte Kanonen schießen für dich ¦ De vieux canons tirent pour vous ¦ Eski toplar senin için ateş eder ¦ 老式大炮会替你开火 ¦ 古い大砲が味方してくれる ¦ 낡은 대포가 대신 쏴 줘요
Подбегите к пушке, и она выстрелит по зомби ¦ Run up to a cannon and it will fire at zombies ¦ Acércate a un cañón y disparará a los zombis ¦ Chegue perto de um canhão e ele atira nos zumbis ¦ Lauf zu einer Kanone, dann feuert sie auf Zombies ¦ Approchez d'un canon, il tirera sur les zombies ¦ Topa yaklaş, zombilere ateş etsin ¦ 跑到大炮旁，它会向僵尸开火 ¦ 大砲に近づくとゾンビを撃ってくれます ¦ 대포에 다가가면 좀비를 향해 발사해요
Туманная топь ¦ Misty Swamp ¦ Pantano Brumoso ¦ Pântano Nebuloso ¦ Nebelsumpf ¦ Marais Brumeux ¦ Sisli Bataklık ¦ 迷雾沼泽 ¦ 霧の沼 ¦ 안개 늪
в Туманной топи ¦ in Misty Swamp ¦ en el Pantano Brumoso ¦ no Pântano Nebuloso ¦ im Nebelsumpf ¦ dans le Marais Brumeux ¦ Sisli Bataklık'ta ¦ 在迷雾沼泽 ¦ 霧の沼で ¦ 안개 늪에서
В грязи вязнут все ¦ Mud slows everyone ¦ El barro frena a todos ¦ A lama atrasa todo mundo ¦ Im Schlamm steckt jeder fest ¦ La boue ralentit tout le monde ¦ Çamur herkesi yavaşlatır ¦ 泥地会拖慢所有人 ¦ 泥では誰もが遅くなる ¦ 진흙에서는 모두 느려져요
Обходите грязь или заманивайте в неё зомби ¦ Avoid the mud or lure zombies into it ¦ Evita el barro o atrae a los zombis hacia él ¦ Evite a lama ou atraia os zumbis para ela ¦ Meide den Schlamm oder locke Zombies hinein ¦ Évitez la boue ou attirez-y les zombies ¦ Çamurdan kaç ya da zombileri içine çek ¦ 绕开泥地，或把僵尸引进去 ¦ 泥を避けるか、ゾンビを誘い込もう ¦ 진흙을 피하거나 좀비를 유인하세요
Луна-парк ¦ Funfair ¦ Feria ¦ Parque de Diversões ¦ Rummelplatz ¦ Fête Foraine ¦ Lunapark ¦ 游乐园 ¦ 遊園地 ¦ 놀이공원
в Луна-парке ¦ at the Funfair ¦ en la Feria ¦ no Parque de Diversões ¦ auf dem Rummelplatz ¦ à la Fête Foraine ¦ Lunapark'ta ¦ 在游乐园 ¦ 遊園地で ¦ 놀이공원에서
Синие круги разгоняют вас ¦ Blue circles speed you up ¦ Los círculos azules te aceleran ¦ Círculos azuis aceleram você ¦ Blaue Kreise machen dich schneller ¦ Les cercles bleus vous accélèrent ¦ Mavi daireler seni hızlandırır ¦ 蓝圈会让你加速 ¦ 青い円で加速する ¦ 파란 원을 밟으면 빨라져요
Пробегите по синему кругу, чтобы ускориться ¦ Run over a blue circle to speed up ¦ Pasa por un círculo azul para acelerar ¦ Passe por um círculo azul para acelerar ¦ Lauf über einen blauen Kreis, um schneller zu werden ¦ Passez sur un cercle bleu pour accélérer ¦ Hızlanmak için mavi dairenin üstünden geç ¦ 跑过蓝圈即可加速 ¦ 青い円の上を走ると加速します ¦ 파란 원 위를 달리면 빨라져요
Морское дно ¦ Seabed ¦ Fondo Marino ¦ Fundo do Mar ¦ Meeresgrund ¦ Fond Marin ¦ Deniz Dibi ¦ 海底 ¦ 海の底 ¦ 바다 밑
на Морском дне ¦ on the Seabed ¦ en el Fondo Marino ¦ no Fundo do Mar ¦ auf dem Meeresgrund ¦ au Fond Marin ¦ Deniz Dibi'nde ¦ 在海底 ¦ 海の底で ¦ 바다 밑에서
Из расщелин бьют гейзеры ¦ Geysers burst from the cracks ¦ De las grietas brotan géiseres ¦ Gêiseres jorram das fendas ¦ Aus Spalten schießen Geysire ¦ Des geysers jaillissent des failles ¦ Yarıklardan gayzerler fışkırır ¦ 裂缝中会喷出间歇泉 ¦ 割れ目から間欠泉が噴き出す ¦ 틈새에서 간헐천이 솟아요
Заманивайте зомби к гейзерам ¦ Lure zombies to the geysers ¦ Atrae a los zombis a los géiseres ¦ Atraia os zumbis para os gêiseres ¦ Locke Zombies zu den Geysiren ¦ Attirez les zombies vers les geysers ¦ Zombileri gayzerlere çek ¦ 把僵尸引到间歇泉上 ¦ ゾンビを間欠泉へ誘い込もう ¦ 좀비를 간헐천으로 유인하세요
Кристальная пещера ¦ Crystal Cave ¦ Cueva de Cristal ¦ Caverna de Cristal ¦ Kristallhöhle ¦ Grotte de Cristal ¦ Kristal Mağara ¦ 水晶洞窟 ¦ 水晶の洞窟 ¦ 수정 동굴
в Кристальной пещере ¦ in Crystal Cave ¦ en la Cueva de Cristal ¦ na Caverna de Cristal ¦ in der Kristallhöhle ¦ dans la Grotte de Cristal ¦ Kristal Mağara'da ¦ 在水晶洞窟 ¦ 水晶の洞窟で ¦ 수정 동굴에서
Жёлтые кристаллы бьют током ¦ Yellow crystals zap ¦ Los cristales amarillos dan descargas ¦ Cristais amarelos dão choque ¦ Gelbe Kristalle verteilen Stromschläge ¦ Les cristaux jaunes électrocutent ¦ Sarı kristaller çarpar ¦ 黄色水晶会放电 ¦ 黄色い水晶は放電する ¦ 노란 수정은 전기를 뿜어요
Стреляйте в жёлтые кристаллы, когда рядом зомби ¦ Shoot yellow crystals when zombies are near them ¦ Dispara a los cristales amarillos cuando haya zombis cerca ¦ Atire nos cristais amarelos quando houver zumbis perto ¦ Schieß auf gelbe Kristalle, wenn Zombies daneben sind ¦ Tirez sur les cristaux jaunes quand des zombies sont près ¦ Yanında zombi varken sarı kristallere ateş et ¦ 僵尸靠近黄色水晶时开枪 ¦ ゾンビが近くにいるとき黄色い水晶を撃とう ¦ 좀비가 가까이 있을 때 노란 수정을 쏘세요
Чёрный маяк ¦ Black Lighthouse ¦ Faro Negro ¦ Farol Negro ¦ Schwarzer Leuchtturm ¦ Phare Noir ¦ Kara Fener ¦ 黑色灯塔 ¦ 黒い灯台 ¦ 검은 등대
у Чёрного маяка ¦ at the Black Lighthouse ¦ en el Faro Negro ¦ no Farol Negro ¦ am Schwarzen Leuchtturm ¦ au Phare Noir ¦ Kara Fener'de ¦ 在黑色灯塔 ¦ 黒い灯台で ¦ 검은 등대에서
Гроза: молнии бьют рядом с вами ¦ Storm: lightning strikes near you ¦ Tormenta: caen rayos cerca de ti ¦ Tempestade: raios caem perto de você ¦ Gewitter: Blitze schlagen neben dir ein ¦ Orage : la foudre frappe près de vous ¦ Fırtına: yakınına yıldırım düşer ¦ 雷暴：闪电会劈在你身边 ¦ 嵐：近くに雷が落ちる ¦ 폭풍: 근처에 번개가 떨어져요
Не стойте в красных кругах: туда ударит молния ¦ Don't stand in red circles: lightning will strike there ¦ No te quedes en los círculos rojos: caerá un rayo ¦ Não fique nos círculos vermelhos: vai cair um raio ¦ Bleib nicht in roten Kreisen: Dort schlägt der Blitz ein ¦ Ne restez pas dans les cercles rouges : la foudre y tombe ¦ Kırmızı dairelerde durma: oraya yıldırım düşecek ¦ 别站在红圈里：闪电会劈下来 ¦ 赤い円に立たないで：雷が落ちます ¦ 빨간 원 안에 서 있지 마세요: 번개가 떨어져요
== Оружие
Игрушки и самоделки ¦ Toys and homemade ¦ Juguetes e inventos ¦ Brinquedos e improvisos ¦ Spielzeug und Selbstbau ¦ Jouets et bricolages ¦ Oyuncaklar ve el yapımı ¦ 玩具与自制武器 ¦ おもちゃと手作り ¦ 장난감과 수제품
Пистолеты и ПП ¦ Pistols and SMGs ¦ Pistolas y subfusiles ¦ Pistolas e submetralhadoras ¦ Pistolen und MPs ¦ Pistolets et mitraillettes ¦ Tabancalar ve hafif makineliler ¦ 手枪与冲锋枪 ¦ 拳銃とSMG ¦ 권총과 기관단총
Боевое оружие ¦ Combat weapons ¦ Armas de combate ¦ Armas de combate ¦ Kampfwaffen ¦ Armes de combat ¦ Savaş silahları ¦ 作战武器 ¦ 戦闘用武器 ¦ 전투 무기
Тяжёлое оружие ¦ Heavy weapons ¦ Armas pesadas ¦ Armas pesadas ¦ Schwere Waffen ¦ Armes lourdes ¦ Ağır silahlar ¦ 重型武器 ¦ 重火器 ¦ 중화기
Легенды маяка ¦ Lighthouse legends ¦ Leyendas del faro ¦ Lendas do farol ¦ Legenden des Leuchtturms ¦ Légendes du phare ¦ Fener efsaneleri ¦ 灯塔传说 ¦ 灯台の伝説 ¦ 등대의 전설
Диковины ¦ Curiosities ¦ Rarezas ¦ Raridades ¦ Kuriositäten ¦ Curiosités ¦ Tuhaf silahlar ¦ 奇珍异宝 ¦ 珍品 ¦ 진귀한 무기
Водяной пистолет ¦ Water pistol ¦ Pistola de agua ¦ Pistola d'água ¦ Wasserpistole ¦ Pistolet à eau ¦ Su tabancası ¦ 水枪 ¦ 水鉄砲 ¦ 물총
Детская игрушка. Зато бесплатно. ¦ A kid's toy. But it's free. ¦ Un juguete. Pero es gratis. ¦ Um brinquedo. Mas é de graça. ¦ Kinderspielzeug. Dafür kostenlos. ¦ Un jouet d'enfant. Mais gratuit. ¦ Çocuk oyuncağı. Ama bedava. ¦ 小孩的玩具，但是免费。 ¦ 子どものおもちゃ。でも無料。 ¦ 아이들 장난감. 대신 공짜예요.
Присосочник ¦ Dart gun ¦ Lanzaventosas ¦ Lança-ventosas ¦ Saugpfeilpistole ¦ Lance-ventouses ¦ Vantuz tabancası ¦ 吸盘枪 ¦ 吸盤銃 ¦ 흡착 다트총
Лепит присоски зомби прямо в лоб. ¦ Sticks suction darts right on zombie foreheads. ¦ Pega ventosas en la frente de los zombis. ¦ Gruda ventosas na testa dos zumbis. ¦ Klebt Zombies Saugnäpfe auf die Stirn. ¦ Colle des ventouses en plein front des zombies. ¦ Zombilerin alnına vantuz yapıştırır. ¦ 把吸盘直接贴到僵尸脑门上。 ¦ ゾンビのおでこに吸盤をペタリ。 ¦ 좀비 이마에 흡착판을 딱 붙여요.
Мячемёт ¦ Ball launcher ¦ Lanzapelotas ¦ Lança-bolas ¦ Ballwerfer ¦ Lance-balles ¦ Top atar ¦ 发球机 ¦ ボールランチャー ¦ 공 발사기
Мяч сбивает одного и летит в следующего. ¦ The ball knocks one down and flies into the next. ¦ La pelota derriba a uno y sigue hasta el siguiente. ¦ A bola derruba um e segue para o próximo. ¦ Der Ball trifft einen und fliegt zum nächsten. ¦ La balle en renverse un et file vers le suivant. ¦ Top birini devirir, sıradakine uçar. ¦ 球撞倒一个，再飞向下一个。 ¦ 一体を倒して次の敵へ飛んでいく。 ¦ 공이 하나를 맞히고 다음 적에게 날아가요.
Гвоздомёт ¦ Nail gun ¦ Clavadora ¦ Pistola de pregos ¦ Nagelpistole ¦ Cloueuse ¦ Çivi tabancası ¦ 射钉枪 ¦ 釘打ち機 ¦ 네일건
Строительный инструмент. Сыплет гвоздями. ¦ A builder's tool. Showers nails. ¦ Herramienta de obra. Lluvia de clavos. ¦ Ferramenta de obra. Chuva de pregos. ¦ Ein Bauwerkzeug. Lässt Nägel regnen. ¦ Un outil de chantier. Il pleut des clous. ¦ İnşaat aleti. Çivi yağdırır. ¦ 建筑工具，钉子如雨。 ¦ 大工道具。釘の雨を降らせる。 ¦ 공사 도구. 못을 쏟아부어요.
Сигналка ¦ Flare gun ¦ Bengala ¦ Sinalizador ¦ Leuchtpistole ¦ Pistolet de détresse ¦ İşaret fişeği ¦ 信号枪 ¦ 信号銃 ¦ 신호탄총
Огонёк с маленьким взрывом. ¦ A little flame with a small blast. ¦ Una llamita con una pequeña explosión. ¦ Uma chama com uma pequena explosão. ¦ Ein Flämmchen mit kleiner Explosion. ¦ Une petite flamme et une petite explosion. ¦ Küçük patlamalı bir alev. ¦ 小火苗，小爆炸。 ¦ 小さな炎と小さな爆発。 ¦ 작은 불꽃과 작은 폭발.
Пистолет ¦ Pistol ¦ Pistola ¦ Pistola ¦ Pistole ¦ Pistolet ¦ Tabanca ¦ 手枪 ¦ ピストル ¦ 권총
Первое настоящее оружие. ¦ The first real weapon. ¦ La primera arma de verdad. ¦ A primeira arma de verdade. ¦ Die erste echte Waffe. ¦ La première vraie arme. ¦ İlk gerçek silah. ¦ 第一把真正的武器。 ¦ 初めての本物の武器。 ¦ 첫 번째 진짜 무기.
Револьвер ¦ Revolver ¦ Revólver ¦ Revólver ¦ Revolver ¦ Revolver ¦ Altıpatlar ¦ 左轮手枪 ¦ リボルバー ¦ 리볼버
Тяжёлая пуля пробивает двоих. ¦ A heavy bullet pierces two. ¦ Su bala pesada atraviesa a dos. ¦ A bala pesada atravessa dois. ¦ Die schwere Kugel durchschlägt zwei. ¦ Sa balle lourde en traverse deux. ¦ Ağır mermisi iki kişiyi deler. ¦ 重型子弹可穿透两个敌人。 ¦ 重い弾が二体を貫く。 ¦ 묵직한 총알이 둘을 관통해요.
Мини-ПП ¦ Mini SMG ¦ Mini subfusil ¦ Mini SMG ¦ Mini-MP ¦ Mini-mitraillette ¦ Mini SMG ¦ 微型冲锋枪 ¦ ミニSMG ¦ 미니 기관단총
Маленький и очень быстрый. ¦ Small and very fast. ¦ Pequeño y muy rápido. ¦ Pequena e muito rápida. ¦ Klein und sehr schnell. ¦ Petite et très rapide. ¦ Küçük ve çok hızlı. ¦ 小巧而迅速。 ¦ 小さくてとても速い。 ¦ 작고 아주 빨라요.
ПП ¦ SMG ¦ Subfusil ¦ SMG ¦ MP ¦ Mitraillette ¦ SMG ¦ 冲锋枪 ¦ SMG ¦ 기관단총
Ровная очередь на среднюю дальность. ¦ Steady bursts at medium range. ¦ Ráfagas estables a media distancia. ¦ Rajadas firmes a média distância. ¦ Gleichmäßiges Feuer auf mittlere Distanz. ¦ Des rafales régulières à moyenne portée. ¦ Orta mesafede düzgün seri atış. ¦ 中距离稳定连射。 ¦ 中距離で安定した連射。 ¦ 중거리에서 안정적인 연사.
Дисковый ПП ¦ Drum SMG ¦ Subfusil de tambor ¦ SMG de tambor ¦ Trommel-MP ¦ Mitraillette à tambour ¦ Tamburlu SMG ¦ 弹鼓冲锋枪 ¦ ドラムSMG ¦ 드럼 기관단총
Большой диск: реже перезарядка. ¦ Big drum: fewer reloads. ¦ Gran tambor: recargas menos. ¦ Tambor grande: menos recargas. ¦ Große Trommel: seltener nachladen. ¦ Gros tambour : moins de rechargements. ¦ Büyük tambur: daha az şarjör değişimi. ¦ 大弹鼓，换弹更少。 ¦ 大型ドラムでリロードが減る。 ¦ 큰 탄창 덕분에 재장전이 적어요.
Автомат ¦ Assault rifle ¦ Fusil de asalto ¦ Fuzil de assalto ¦ Sturmgewehr ¦ Fusil d'assaut ¦ Piyade tüfeği ¦ 突击步枪 ¦ アサルトライフル ¦ 돌격소총
Надёжный и точный, бьёт далеко. ¦ Reliable, accurate and long-ranged. ¦ Fiable, preciso y de largo alcance. ¦ Confiável, preciso e de longo alcance. ¦ Zuverlässig, genau und weitreichend. ¦ Fiable, précis et à longue portée. ¦ Güvenilir, isabetli ve uzun menzilli. ¦ 可靠精准，射程远。 ¦ 信頼性と精度が高く、射程も長い。 ¦ 믿음직하고 정확하며 멀리 나가요.
Обрез ¦ Sawn-off ¦ Recortada ¦ Cano serrado ¦ Abgesägte Flinte ¦ Canon scié ¦ Kesik çifte ¦ 短管猎枪 ¦ ソードオフ ¦ 소드오프 샷건
Два ствола. Вблизи сметает всех. ¦ Two barrels. Sweeps away anyone up close. ¦ Dos cañones. De cerca arrasa con todos. ¦ Dois canos. De perto varre todo mundo. ¦ Zwei Läufe. Fegt aus der Nähe alle weg. ¦ Deux canons. De près, elle balaie tout. ¦ İki namlu. Yakında herkesi süpürür. ¦ 双管，近距离横扫一切。 ¦ 二連銃身。近距離なら全員なぎ払う。 ¦ 총열이 두 개. 가까이서는 모두 쓸어버려요.
Дробовик ¦ Shotgun ¦ Escopeta ¦ Escopeta ¦ Schrotflinte ¦ Fusil à pompe ¦ Pompalı tüfek ¦ 霰弹枪 ¦ ショットガン ¦ 샷건
Сносит толпу вблизи, издалека слаб. ¦ Clears a crowd up close, weak from afar. ¦ Barre multitudes de cerca, débil de lejos. ¦ Limpa multidões de perto, fraca de longe. ¦ Räumt nahe Mengen ab, schwach auf Distanz. ¦ Balaie la foule de près, faible de loin. ¦ Yakında kalabalığı biçer, uzakta zayıf. ¦ 近距离清群，远距离较弱。 ¦ 近くの群れを一掃、遠距離は苦手。 ¦ 가까운 무리를 쓸어버리지만 멀면 약해요.
Снайперка ¦ Sniper rifle ¦ Francotirador ¦ Rifle de precisão ¦ Scharfschützengewehr ¦ Fusil de précision ¦ Keskin nişancı ¦ 狙击枪 ¦ スナイパーライフル ¦ 저격총
Достаёт любого и пробивает строй. ¦ Reaches anyone and pierces a whole line. ¦ Alcanza a cualquiera y atraviesa filas. ¦ Alcança qualquer um e atravessa fileiras. ¦ Erreicht jeden und durchschlägt ganze Reihen. ¦ Atteint n'importe qui et perce les rangs. ¦ Herkese ulaşır, sırayı delip geçer. ¦ 谁都打得到，还能穿透一排。 ¦ 誰にでも届き、隊列を貫く。 ¦ 누구든 맞히고 줄지어 선 적을 관통해요.
Гарпун ¦ Harpoon ¦ Arpón ¦ Arpão ¦ Harpune ¦ Harpon ¦ Zıpkın ¦ 鱼叉枪 ¦ ハープーン ¦ 작살총
Прошивает насквозь целый ряд врагов. ¦ Skewers a whole row of enemies. ¦ Ensarta una fila entera de enemigos. ¦ Espeta uma fileira inteira de inimigos. ¦ Spießt eine ganze Reihe Gegner auf. ¦ Embroche toute une rangée d'ennemis. ¦ Bir sıra düşmanı baştan sona deler. ¦ 一叉贯穿整排敌人。 ¦ 一列の敵をまとめて串刺し。 ¦ 한 줄로 선 적을 모두 꿰뚫어요.
Морозильник ¦ Freezer ¦ Congelador ¦ Congelador ¦ Froster ¦ Congélateur ¦ Dondurucu ¦ 冷冻枪 ¦ フリーザー ¦ 냉동총
Замораживает толпу: лёд держит зомби, а боссов замедляет. ¦ Freezes crowds: ice holds zombies and slows bosses. ¦ Congela multitudes: el hielo atrapa zombis y frena a los jefes. ¦ Congela multidões: o gelo prende zumbis e atrasa chefes. ¦ Friert Mengen ein: Eis hält Zombies fest und bremst Bosse. ¦ Gèle la foule : la glace fige les zombies et ralentit les boss. ¦ Kalabalığı dondurur: buz zombileri tutar, patronları yavaşlatır. ¦ 冻住尸群：冰会困住僵尸，减慢首领。 ¦ 群れを凍らせる。ゾンビは停止、ボスは減速。 ¦ 무리를 얼려요. 좀비는 멈추고 보스는 느려져요.
Тяжёлый автомат ¦ Heavy rifle ¦ Fusil pesado ¦ Fuzil pesado ¦ Schweres Gewehr ¦ Fusil lourd ¦ Ağır tüfek ¦ 重型步枪 ¦ ヘビーライフル ¦ 중소총
Крупный калибр: пули бьют насквозь. ¦ Large caliber: bullets go right through. ¦ Gran calibre: las balas atraviesan. ¦ Grosso calibre: as balas atravessam. ¦ Großes Kaliber: Kugeln schlagen durch. ¦ Gros calibre : les balles traversent. ¦ Büyük kalibre: mermiler delip geçer. ¦ 大口径，子弹可穿透。 ¦ 大口径の弾が敵を貫通する。 ¦ 대구경 총알이 적을 관통해요.
Бумеранг ¦ Boomerang ¦ Bumerán ¦ Bumerangue ¦ Bumerang ¦ Boomerang ¦ Bumerang ¦ 回旋镖 ¦ ブーメラン ¦ 부메랑
Летит насквозь и возвращается: бьёт дважды. ¦ Flies through and comes back: hits twice. ¦ Atraviesa y regresa: golpea dos veces. ¦ Atravessa e volta: acerta duas vezes. ¦ Fliegt hindurch und zurück: trifft doppelt. ¦ Traverse et revient : frappe deux fois. ¦ Delip geçer ve döner: iki kez vurur. ¦ 穿过敌人再飞回，打击两次。 ¦ 貫通して戻り、二度当たる。 ¦ 관통했다가 돌아와 두 번 때려요.
Автодробовик ¦ Auto shotgun ¦ Escopeta automática ¦ Escopeta automática ¦ Automatikflinte ¦ Fusil à pompe auto ¦ Otomatik pompalı ¦ 自动霰弹枪 ¦ オートショットガン ¦ 자동 샷건
Дробь очередями, не отпуская курок. ¦ Bursts of buckshot while you hold the trigger. ¦ Ráfagas de perdigones sin soltar el gatillo. ¦ Rajadas de chumbo sem soltar o gatilho. ¦ Schrotsalven, solange du abdrückst. ¦ De la chevrotine en rafale sans lâcher la détente. ¦ Tetiği bırakmadan seri saçma atar. ¦ 按住扳机，霰弹连发。 ¦ 引き金を引いている間、散弾を連射。 ¦ 방아쇠를 당기는 동안 산탄을 연사해요.
Гранатомёт ¦ Grenade launcher ¦ Lanzagranadas ¦ Lança-granadas ¦ Granatwerfer ¦ Lance-grenades ¦ Bombaatar ¦ 榴弹发射器 ¦ グレネードランチャー ¦ 유탄 발사기
Граната разносит целую кучу. ¦ One grenade scatters a whole pack. ¦ Una granada dispersa a todo un grupo. ¦ Uma granada espalha um bando inteiro. ¦ Eine Granate zerlegt einen ganzen Haufen. ¦ Une grenade disperse tout un groupe. ¦ Bir bomba koca bir yığını dağıtır. ¦ 一发榴弹炸飞一大群。 ¦ 一発で集団をまるごと吹き飛ばす。 ¦ 유탄 한 발로 무리를 날려버려요.
Улей ¦ Hive ¦ Colmena ¦ Colmeia ¦ Bienenstock ¦ Ruche ¦ Kovan ¦ 蜂巢 ¦ ミツバチの巣 ¦ 벌집
Сердитые пчёлы сами находят зомби. ¦ Angry bees find the zombies themselves. ¦ Abejas furiosas que encuentran solas a los zombis. ¦ Abelhas furiosas acham os zumbis sozinhas. ¦ Wütende Bienen finden Zombies von selbst. ¦ Des abeilles en colère trouvent seules les zombies. ¦ Kızgın arılar zombileri kendileri bulur. ¦ 愤怒的蜜蜂会自动寻找僵尸。 ¦ 怒ったハチが自分でゾンビを探す。 ¦ 화난 벌들이 알아서 좀비를 찾아가요.
Пулемёт ¦ Minigun ¦ Ametralladora ¦ Metralhadora ¦ Maschinengewehr ¦ Mitrailleuse ¦ Makineli tüfek ¦ 机枪 ¦ マシンガン ¦ 기관총
Ливень пуль, но с ним бегают медленнее. ¦ A downpour of bullets, but you run slower. ¦ Un diluvio de balas, pero corres más lento. ¦ Um dilúvio de balas, mas você corre mais devagar. ¦ Ein Kugelhagel, aber du läufst langsamer. ¦ Un déluge de balles, mais on court moins vite. ¦ Mermi yağmuru, ama daha yavaş koşarsın. ¦ 弹如雨下，但会减慢移动速度。 ¦ 弾の豪雨。ただし足は遅くなる。 ¦ 총알을 퍼붓지만 달리기가 느려져요.
Воронка ¦ Vortex ¦ Vórtice ¦ Vórtice ¦ Strudel ¦ Vortex ¦ Girdap ¦ 漩涡枪 ¦ ボルテックス ¦ 소용돌이
Стягивает толпу в одну точку и взрывается. ¦ Pulls a crowd into one spot and explodes. ¦ Atrae a la multitud a un punto y explota. ¦ Puxa a multidão para um ponto e explode. ¦ Zieht die Menge an einen Punkt und explodiert. ¦ Attire la foule en un point puis explose. ¦ Kalabalığı bir noktaya çeker ve patlar. ¦ 把尸群吸到一点，然后爆炸。 ¦ 群れを一点に集めて爆発する。 ¦ 무리를 한곳으로 끌어모아 폭발해요.
Огнемёт ¦ Flamethrower ¦ Lanzallamas ¦ Lança-chamas ¦ Flammenwerfer ¦ Lance-flammes ¦ Alev makinesi ¦ 火焰喷射器 ¦ 火炎放射器 ¦ 화염방사기
Струя огня жжёт всех, кого заденет. ¦ A jet of fire burns everyone it touches. ¦ Un chorro de fuego quema a todo el que toca. ¦ Um jato de fogo queima todos que toca. ¦ Der Feuerstrahl verbrennt jeden, den er trifft. ¦ Le jet de feu brûle tous ceux qu'il touche. ¦ Alev püskürtür, değdiği herkesi yakar. ¦ 火舌会灼烧碰到的所有敌人。 ¦ 炎が触れた敵をすべて焼く。 ¦ 불줄기에 닿은 적을 모두 태워요.
Ревун ¦ Foghorn ¦ Sirena ¦ Buzina ¦ Nebelhorn ¦ Corne de brume ¦ Sis düdüğü ¦ 雾笛 ¦ 霧笛 ¦ 뱃고동
Гудок маяка отбрасывает всех вокруг и сбивает плевки. ¦ The lighthouse horn knocks everyone back and stops spit. ¦ La sirena del faro empuja a todos y frena los escupitajos. ¦ A buzina do farol empurra todos e barra as cuspidas. ¦ Das Horn stößt alle zurück und wehrt Spucke ab. ¦ La corne du phare repousse tout le monde et arrête les crachats. ¦ Fenerin düdüğü herkesi iter ve tükürükleri düşürür. ¦ 灯塔的笛声震退周围敌人，并击落酸液。 ¦ 灯台の霧笛が周囲を吹き飛ばし、唾も打ち消す。 ¦ 등대의 고동이 모두를 밀어내고 침도 막아내요.
Ракетница ¦ Rocket launcher ¦ Lanzacohetes ¦ Lança-foguetes ¦ Raketenwerfer ¦ Lance-roquettes ¦ Roketatar ¦ 火箭筒 ¦ ロケットランチャー ¦ 로켓 발사기
Взрыв накрывает всех вокруг цели. ¦ The blast covers everyone around the target. ¦ La explosión alcanza a todos junto al objetivo. ¦ A explosão atinge todos em volta do alvo. ¦ Die Explosion trifft alle rund ums Ziel. ¦ L'explosion touche tous ceux autour de la cible. ¦ Patlama hedefin çevresindeki herkesi vurur. ¦ 爆炸波及目标周围所有敌人。 ¦ 爆発が標的の周囲を巻き込む。 ¦ 폭발이 목표 주변을 모두 덮쳐요.
Молниемёт ¦ Tesla gun ¦ Lanzarrayos ¦ Lança-raios ¦ Blitzwerfer ¦ Lance-éclairs ¦ Şimşek silahı ¦ 闪电枪 ¦ テスラガン ¦ 번개총
Молния перескакивает с врага на врага. ¦ Lightning jumps from enemy to enemy. ¦ El rayo salta de un enemigo a otro. ¦ O raio salta de inimigo em inimigo. ¦ Der Blitz springt von Gegner zu Gegner. ¦ L'éclair saute d'un ennemi à l'autre. ¦ Şimşek düşmandan düşmana sıçrar. ¦ 闪电在敌人之间跳跃。 ¦ 稲妻が敵から敵へ飛び移る。 ¦ 번개가 적에서 적으로 튀어요.
Луч маяка ¦ Lighthouse beam ¦ Rayo del faro ¦ Raio do farol ¦ Leuchtturmstrahl ¦ Rayon du phare ¦ Fener ışını ¦ 灯塔光束 ¦ 灯台の光線 ¦ 등대 광선
Свет маяка прожигает всех до берега. ¦ The lighthouse's light burns through all, down to the shore. ¦ La luz del faro lo quema todo hasta la orilla. ¦ A luz do farol queima tudo até a praia. ¦ Das Licht brennt sich bis zum Ufer durch alle. ¦ La lumière du phare brûle tout jusqu'au rivage. ¦ Fenerin ışığı kıyıya kadar herkesi yakar. ¦ 灯塔之光能一直烧穿到岸边。 ¦ 灯台の光が岸まで敵を焼き貫く。 ¦ 등대의 빛이 해안까지 모두 태워요.
Корабельная пушка ¦ Ship cannon ¦ Cañón naval ¦ Canhão naval ¦ Schiffskanone ¦ Canon de marine ¦ Gemi topu ¦ 舰炮 ¦ 艦載砲 ¦ 함포
Ядро с огромным взрывом. ¦ A cannonball with a huge blast. ¦ Una bala de cañón con una enorme explosión. ¦ Uma bala de canhão com enorme explosão. ¦ Eine Kanonenkugel mit riesiger Explosion. ¦ Un boulet à l'explosion énorme. ¦ Devasa patlamalı bir gülle. ¦ 炮弹会引发巨大爆炸。 ¦ 巨大な爆発を起こす砲弾。 ¦ 엄청난 폭발을 일으키는 포탄.
Штормовая пушка ¦ Storm cannon ¦ Cañón de tormenta ¦ Canhão da tempestade ¦ Sturmkanone ¦ Canon tempête ¦ Fırtına topu ¦ 风暴炮 ¦ ストームキャノン ¦ 폭풍포
Шаровая молния: и взрыв, и разряды. ¦ Ball lightning: both blast and shocks. ¦ Rayo esférico: explosión y descargas. ¦ Raio globular: explosão e choques. ¦ Kugelblitz: Explosion und Entladungen. ¦ Foudre en boule : explosion et décharges. ¦ Küre şimşek: hem patlar hem çarpar. ¦ 球状闪电：既爆炸又放电。 ¦ 球電の爆発と放電で攻撃。 ¦ 구전 번개: 폭발에 방전까지.
Магнит для монет ¦ Coin magnet ¦ Imán de monedas ¦ Ímã de moedas ¦ Münzmagnet ¦ Aimant à pièces ¦ Para mıknatısı ¦ 金币磁铁 ¦ コインマグネット ¦ 동전 자석
Монеты сами летят к герою, бегать за ними не нужно. ¦ Coins fly to the hero, no need to chase them. ¦ Las monedas vuelan al héroe, no hay que perseguirlas. ¦ As moedas voam até o herói, sem precisar correr atrás. ¦ Münzen fliegen zum Helden, kein Hinterherlaufen mehr. ¦ Les pièces volent vers le héros, plus besoin de courir. ¦ Paralar kahramana uçar, peşlerinden koşmana gerek kalmaz. ¦ 金币自动飞向英雄，不用追着捡。 ¦ コインが自分から飛んでくるので追いかけ不要。 ¦ 동전이 알아서 날아와 쫓아다닐 필요가 없어요.
Горсть ¦ Handful ¦ Puñado ¦ Punhado ¦ Handvoll ¦ Poignée ¦ Avuç ¦ 一把 ¦ ひとつかみ ¦ 한 줌
Хватит на Морозильник. ¦ Enough for the Freezer. ¦ Alcanza para el Congelador. ¦ Dá para o Congelador. ¦ Reicht für den Froster. ¦ De quoi s'offrir le Congélateur. ¦ Dondurucu'ya yeter. ¦ 够买冷冻枪。 ¦ フリーザーが買える量。 ¦ 냉동총을 살 수 있어요.
Мешочек ¦ Pouch ¦ Bolsita ¦ Saquinho ¦ Beutel ¦ Bourse ¦ Kese ¦ 小袋 ¦ 小袋 ¦ 주머니
Хватит на Бумеранг. ¦ Enough for the Boomerang. ¦ Alcanza para el Bumerán. ¦ Dá para o Bumerangue. ¦ Reicht für den Bumerang. ¦ De quoi s'offrir le Boomerang. ¦ Bumerang'a yeter. ¦ 够买回旋镖。 ¦ ブーメランが買える量。 ¦ 부메랑을 살 수 있어요.
Ведро ¦ Bucket ¦ Cubo ¦ Balde ¦ Eimer ¦ Seau ¦ Kova ¦ 一桶 ¦ バケツ ¦ 양동이
Хватит на Улей, и ещё немного останется. ¦ Enough for the Hive, with some to spare. ¦ Alcanza para la Colmena y sobra un poco. ¦ Dá para a Colmeia e ainda sobra um pouco. ¦ Reicht für den Bienenstock, und etwas bleibt übrig. ¦ De quoi s'offrir la Ruche, avec un petit reste. ¦ Kovan'a yeter, biraz da artar. ¦ 够买蜂巢，还能剩一点。 ¦ ミツバチの巣を買って少し余る量。 ¦ 벌집을 사고도 조금 남아요.
Сундук ¦ Chest ¦ Cofre ¦ Baú ¦ Truhe ¦ Coffre ¦ Sandık ¦ 宝箱 ¦ 宝箱 ¦ 상자
Хватит на Ревун. ¦ Enough for the Foghorn. ¦ Alcanza para la Sirena. ¦ Dá para a Buzina. ¦ Reicht für das Nebelhorn. ¦ De quoi s'offrir la Corne de brume. ¦ Sis düdüğüne yeter. ¦ 够买雾笛。 ¦ 霧笛が買える量。 ¦ 뱃고동을 살 수 있어요.
Большой клад ¦ Big hoard ¦ Gran tesoro ¦ Grande tesouro ¦ Großer Schatz ¦ Gros trésor ¦ Büyük hazine ¦ 大宝藏 ¦ 大きなお宝 ¦ 큰 보물
Хватит на Молниемёт. ¦ Enough for the Tesla gun. ¦ Alcanza para el Lanzarrayos. ¦ Dá para o Lança-raios. ¦ Reicht für den Blitzwerfer. ¦ De quoi s'offrir le Lance-éclairs. ¦ Şimşek silahına yeter. ¦ 够买闪电枪。 ¦ テスラガンが買える量。 ¦ 번개총을 살 수 있어요.
Полная лодка ¦ Full boat ¦ Bote lleno ¦ Barco cheio ¦ Volles Boot ¦ Barque pleine ¦ Dolu tekne ¦ 满满一船 ¦ 船いっぱい ¦ 배 한가득
Хватит на Штормовую пушку, самое сильное оружие. ¦ Enough for the Storm cannon, the strongest weapon. ¦ Alcanza para el Cañón de tormenta, el arma más potente. ¦ Dá para o Canhão da tempestade, a arma mais forte. ¦ Reicht für die Sturmkanone, die stärkste Waffe. ¦ De quoi s'offrir le Canon tempête, l'arme la plus puissante. ¦ En güçlü silah olan Fırtına topuna yeter. ¦ 够买最强武器风暴炮。 ¦ 最強の武器ストームキャノンが買える量。 ¦ 가장 강한 무기인 폭풍포를 살 수 있어요.
С кухни и из сарая ¦ From kitchen and shed ¦ De la cocina y el cobertizo ¦ Da cozinha e do galpão ¦ Aus Küche und Schuppen ¦ De la cuisine et de la remise ¦ Mutfaktan ve kulübeden ¦ 厨房与棚屋 ¦ 台所と納屋から ¦ 부엌과 창고에서
Для большого боя ¦ For the big fight ¦ Para el gran combate ¦ Para a grande luta ¦ Für den großen Kampf ¦ Pour le grand combat ¦ Büyük savaş için ¦ 大战专用 ¦ 大きな戦いに ¦ 큰 전투용
Кухонный нож ¦ Kitchen knife ¦ Cuchillo de cocina ¦ Faca de cozinha ¦ Küchenmesser ¦ Couteau de cuisine ¦ Mutfak bıçağı ¦ 菜刀 ¦ 包丁 ¦ 식칼
Взят с кухни маяка. Достаёт только вблизи. ¦ From the lighthouse kitchen. Very short reach. ¦ De la cocina del faro. Alcance muy corto. ¦ Da cozinha do farol. Alcance bem curto. ¦ Aus der Leuchtturmküche. Sehr kurze Reichweite. ¦ Pris dans la cuisine du phare. Très courte portée. ¦ Fenerin mutfağından. Sadece yakına yetişir. ¦ 来自灯塔厨房，只能打到近处。 ¦ 灯台の台所から拝借。届くのは目の前だけ。 ¦ 등대 부엌에서 가져왔어요. 아주 가까이만 닿아요.
Охотничий нож ¦ Hunting knife ¦ Cuchillo de caza ¦ Faca de caça ¦ Jagdmesser ¦ Couteau de chasse ¦ Av bıçağı ¦ 猎刀 ¦ 狩猟ナイフ ¦ 사냥칼
Острее кухонного: топляк падает с одного удара. ¦ Sharper than the kitchen one: drops a Drowner in one hit. ¦ Más afilado: un Ahogado cae de un golpe. ¦ Mais afiada: um Afogado cai com um golpe. ¦ Schärfer: Ein Ertrunkener fällt mit einem Hieb. ¦ Plus aiguisé : un Noyé tombe en un coup. ¦ Daha keskin: Boğulmuş tek vuruşta düşer. ¦ 比菜刀锋利：一刀放倒溺尸。 ¦ 包丁より鋭い。溺れゾンビを一撃で倒す。 ¦ 식칼보다 날카로워 익사자를 한 방에 쓰러뜨려요.
Тесак ¦ Cleaver ¦ Hacha de carnicero ¦ Cutelo ¦ Hackbeil ¦ Hachoir ¦ Satır ¦ 剁骨刀 ¦ 肉切り包丁 ¦ 고기칼
Широкий и тяжёлый, с кухни корабля. ¦ Wide and heavy, from a ship's galley. ¦ Ancha y pesada, de la cocina de un barco. ¦ Largo e pesado, da cozinha de um navio. ¦ Breit und schwer, aus einer Schiffsküche. ¦ Large et lourd, venu des cuisines d'un navire. ¦ Geniş ve ağır, gemi mutfağından. ¦ 又宽又重，来自船上厨房。 ¦ 幅広で重い、船の厨房の品。 ¦ 넓고 묵직한, 배 주방에서 온 칼.
Мачете ¦ Machete ¦ Machete ¦ Facão ¦ Machete ¦ Machette ¦ Pala ¦ 砍刀 ¦ マチェーテ ¦ 마체테
Длинный клинок, косит сразу нескольких. ¦ A long blade that cuts several at once. ¦ Hoja larga que corta a varios a la vez. ¦ Lâmina longa que corta vários de uma vez. ¦ Lange Klinge, trifft mehrere auf einmal. ¦ Longue lame qui en fauche plusieurs à la fois. ¦ Uzun ağız, birkaç kişiyi birden biçer. ¦ 刀身长，一次砍倒数个敌人。 ¦ 長い刃で何体もまとめて斬る。 ¦ 긴 칼날로 여럿을 한 번에 베어요.
Багор ¦ Boat hook ¦ Bichero ¦ Croque ¦ Bootshaken ¦ Gaffe ¦ Kanca ¦ 船钩 ¦ 鳶口 ¦ 갈고리 장대
Достаёт издалека и отталкивает. ¦ Long reach, pushes enemies away. ¦ Llega lejos y empuja. ¦ Alcança longe e empurra. ¦ Große Reichweite, stößt Gegner weg. ¦ Longue portée, repousse les ennemis. ¦ Uzağa yetişir ve iter. ¦ 够得远，还能推开敌人。 ¦ 遠くまで届き、敵を押し返す。 ¦ 멀리 닿고 적을 밀어내요.
Абордажная сабля ¦ Boarding saber ¦ Sable de abordaje ¦ Sabre de abordagem ¦ Entersäbel ¦ Sabre d'abordage ¦ Korsan kılıcı ¦ 水手弯刀 ¦ カトラス ¦ 해적 사브르
Быстрая и с широким взмахом. ¦ Fast, with a wide swing. ¦ Rápido y de amplio barrido. ¦ Rápido e de golpe amplo. ¦ Schnell, mit weitem Schwung. ¦ Rapide, avec un large balayage. ¦ Hızlı ve geniş savuruşlu. ¦ 挥得快，范围广。 ¦ 素早く、広く薙ぎ払う。 ¦ 빠르고 넓게 휘둘러요.
Пожарный топор ¦ Fire axe ¦ Hacha de bombero ¦ Machado de bombeiro ¦ Feueraxt ¦ Hache de pompier ¦ İtfaiye baltası ¦ 消防斧 ¦ 消防斧 ¦ 소방 도끼
Сметает всех вокруг и сбивает щит сразу. ¦ Sweeps all around and breaks shields at once. ¦ Barre a todos y rompe escudos de un golpe. ¦ Varre todos em volta e quebra escudos na hora. ¦ Fegt alle ringsum weg und bricht Schilde sofort. ¦ Balaie tout autour et brise les boucliers d'un coup. ¦ Çevreyi süpürür, kalkanı tek vuruşta kırar. ¦ 横扫四周，一击破盾。 ¦ 周囲を薙ぎ払い、盾も一撃で砕く。 ¦ 주위를 쓸어버리고 방패를 단번에 부숴요.
Катана ¦ Katana ¦ Katana ¦ Katana ¦ Katana ¦ Katana ¦ Katana ¦ 武士刀 ¦ 刀 ¦ 카타나
Лёгкая, быстрая и очень острая. ¦ Light, fast and very sharp. ¦ Ligera, rápida y muy afilada. ¦ Leve, rápida e muito afiada. ¦ Leicht, schnell und sehr scharf. ¦ Léger, rapide et très tranchant. ¦ Hafif, hızlı ve çok keskin. ¦ 轻盈、迅速、极其锋利。 ¦ 軽くて速く、切れ味抜群。 ¦ 가볍고 빠르고 아주 날카로워요.
Боевая коса ¦ War scythe ¦ Guadaña de guerra ¦ Foice de guerra ¦ Kriegssense ¦ Faux de guerre ¦ Savaş tırpanı ¦ 战镰 ¦ 戦鎌 ¦ 전투 낫
Косит толпу, как траву. ¦ Mows down crowds like grass. ¦ Siega multitudes como hierba. ¦ Ceifa multidões como grama. ¦ Mäht Mengen nieder wie Gras. ¦ Fauche la foule comme de l'herbe. ¦ Kalabalığı ot gibi biçer. ¦ 割尸群如割草。 ¦ 群れを草のように刈り取る。 ¦ 무리를 풀처럼 베어요.
Якорь ¦ Anchor ¦ Ancla ¦ Âncora ¦ Anker ¦ Ancre ¦ Çapa ¦ 船锚 ¦ 錨 ¦ 닻
Бьёт по кругу. Борова валит с одного удара. ¦ Hits in a full circle. Fells a Boar in one blow. ¦ Golpea en círculo. Tumba a un Jabalí de un golpe. ¦ Golpeia em círculo. Derruba um Javali de uma vez. ¦ Schlägt rundum. Fällt einen Keiler mit einem Hieb. ¦ Frappe tout autour. Abat un Sanglier d'un coup. ¦ Çepeçevre vurur. Yaban Domuzunu tek vuruşta devirir. ¦ 环形攻击，一击放倒野猪。 ¦ 全周を攻撃。イノシシも一撃。 ¦ 사방을 때려요. 멧돼지도 한 방이에요.
== Враги
Топляк ¦ Drowner ¦ Ahogado ¦ Afogado ¦ Ertrunkener ¦ Noyé ¦ Boğulmuş ¦ 溺尸 ¦ 溺れゾンビ ¦ 익사자
Не подпускайте толпу вплотную: отбегайте, а ближних бейте в упор ¦ Don't let the crowd close in: back off and strike the nearest ones ¦ No dejes que te rodeen: retrocede y golpea a los más cercanos ¦ Não deixe a multidão chegar: recue e golpeie os mais próximos ¦ Lass die Menge nicht heran: weich zurück und schlag die nächsten ¦ Ne laissez pas la foule approcher : reculez et frappez les plus proches ¦ Kalabalığı yaklaştırma: geri çekil, yakındakilere vur ¦ 别让尸群贴身：边退边近战打掉最近的 ¦ 群れを近づけないで：下がりながら近い敵を殴ろう ¦ 무리가 붙지 못하게 물러나며 가까운 적을 때리세요
Шустрик ¦ Sprinter ¦ Veloz ¦ Ligeirinho ¦ Flitzer ¦ Fonceur ¦ Koşucu ¦ 疾行者 ¦ ダッシャー ¦ 질주자
Держитесь на открытом месте и встречайте их ударом вблизи ¦ Stay in the open and meet them with a melee strike ¦ Quédate en campo abierto y recíbelos con un golpe ¦ Fique em campo aberto e receba-os com um golpe ¦ Bleib im Freien und empfang sie mit einem Nahkampfhieb ¦ Restez à découvert et accueillez-les au corps à corps ¦ Açık alanda kal, onları yakın vuruşla karşıla ¦ 待在开阔处，用近战迎击 ¦ 開けた場所で、近接攻撃で迎え撃とう ¦ 트인 곳에서 근접 공격으로 맞이하세요
Шустрики: быстрые, но хрупкие ¦ Sprinters: fast but fragile ¦ Veloces: rápidos pero frágiles ¦ Ligeirinhos: rápidos, mas frágeis ¦ Flitzer: schnell, aber zerbrechlich ¦ Fonceurs : rapides mais fragiles ¦ Koşucular: hızlı ama kırılgan ¦ 疾行者：速度快但脆弱 ¦ ダッシャー：速いが打たれ弱い ¦ 질주자: 빠르지만 약해요
Взрывун ¦ Exploder ¦ Reventón ¦ Explosivo ¦ Sprenger ¦ Exploseur ¦ Patlayıcı ¦ 自爆者 ¦ ボマー ¦ 자폭병
Взрывуны: стреляйте издалека или бейте вблизи ¦ Exploders: shoot from afar or strike up close ¦ Reventones: dispara de lejos o golpéalos de cerca ¦ Explosivos: atire de longe ou golpeie de perto ¦ Sprenger: aus der Ferne schießen oder nah zuschlagen ¦ Exploseurs : tirez de loin ou frappez de près ¦ Patlayıcılar: uzaktan ateş et ya da yakından vur ¦ 自爆者：远处射击，或近战击倒 ¦ ボマー：遠くから撃つか、近接攻撃で倒そう ¦ 자폭병: 멀리서 쏘거나 근접 공격하세요
Подсвинок ¦ Piglet ¦ Lechón ¦ Leitão ¦ Ferkel ¦ Porcelet ¦ Domuzcuk ¦ 小猪仔 ¦ 子ブタ ¦ 새끼 돼지
Подсвинки: быстрые, уходите вбок от рывка ¦ Piglets: fast, sidestep their charge ¦ Lechones: rápidos, esquiva su embestida de lado ¦ Leitões: rápidos, desvie da investida para o lado ¦ Ferkel: schnell, weich dem Ansturm seitlich aus ¦ Porcelets : rapides, esquivez leur charge sur le côté ¦ Domuzcuklar: hızlı, hücumlarından yana kaç ¦ 小猪仔：速度快，侧身躲开冲刺 ¦ 子ブタ：速い。突進は横にかわそう ¦ 새끼 돼지: 빨라요. 돌진은 옆으로 피하세요
Боров ¦ Boar ¦ Jabalí ¦ Javali ¦ Keiler ¦ Sanglier ¦ Yaban Domuzu ¦ 野猪 ¦ イノシシ ¦ 멧돼지
Дождитесь замаха, шагните вбок и стреляйте, пока он оглушён ¦ Wait for the windup, sidestep and shoot while it's stunned ¦ Espera a que tome impulso, apártate y dispara mientras está aturdido ¦ Espere ele armar o golpe, desvie e atire enquanto está atordoado ¦ Warte aufs Ausholen, weich aus und schieß, solange er betäubt ist ¦ Attendez son élan, écartez-vous et tirez tant qu'il est sonné ¦ Hazırlanmasını bekle, yana kaç ve sersemken ateş et ¦ 等它蓄力，侧移躲开，趁它眩晕开火 ¦ 構えを見て横にかわし、気絶中に撃とう ¦ 돌진 준비를 보고 옆으로 피한 뒤 기절했을 때 쏘세요
Боров: огромный, бьёт очень больно ¦ Boar: huge and hits very hard ¦ Jabalí: enorme y pega muy fuerte ¦ Javali: enorme e bate muito forte ¦ Keiler: riesig und schlägt sehr hart zu ¦ Sanglier : énorme, il frappe très fort ¦ Yaban Domuzu: devasa, çok sert vurur ¦ 野猪：体型巨大，伤害极高 ¦ イノシシ：巨大で一撃がとても重い ¦ 멧돼지: 거대하고 아주 아프게 때려요
Плевун ¦ Spitter ¦ Escupidor ¦ Cuspidor ¦ Spucker ¦ Cracheur ¦ Tükürücü ¦ 喷吐者 ¦ スピッター ¦ 침뱉이
Плевуны: уходите из красного круга ¦ Spitters: get out of the red circle ¦ Escupidores: sal del círculo rojo ¦ Cuspidores: saia do círculo vermelho ¦ Spucker: raus aus dem roten Kreis ¦ Cracheurs : sortez du cercle rouge ¦ Tükürücüler: kırmızı daireden çık ¦ 喷吐者：离开红圈 ¦ スピッター：赤い円から離れよう ¦ 침뱉이: 빨간 원에서 벗어나세요
Водолаз ¦ Diver ¦ Buzo ¦ Mergulhador ¦ Taucher ¦ Scaphandrier ¦ Dalgıç ¦ 潜水员 ¦ ダイバー ¦ 잠수부
Водолазы: пробейте щит или зайдите сзади ¦ Divers: break the shield or get behind them ¦ Buzos: rompe el escudo o atácalos por detrás ¦ Mergulhadores: quebre o escudo ou vá por trás ¦ Taucher: Schild brechen oder von hinten angreifen ¦ Scaphandriers : brisez le bouclier ou passez derrière ¦ Dalgıçlar: kalkanı kır ya da arkalarına geç ¦ 潜水员：打破盾牌，或绕到背后 ¦ ダイバー：盾を壊すか背後に回ろう ¦ 잠수부: 방패를 부수거나 뒤로 돌아가세요
Клешнерук ¦ Clawhand ¦ Pinzón ¦ Garra-Pinça ¦ Scherenhand ¦ Main-Pince ¦ Kıskaç El ¦ 巨钳怪 ¦ ハサミ魔人 ¦ 집게손
Уходите вбок с красной полосы ¦ Sidestep out of the red lane ¦ Apártate de la franja roja ¦ Saia de lado da faixa vermelha ¦ Weich seitlich aus der roten Bahn aus ¦ Sortez de la bande rouge par le côté ¦ Kırmızı şeritten yana kaç ¦ 向侧面离开红色条带 ¦ 赤い帯から横へ逃げよう ¦ 빨간 줄에서 옆으로 피하세요
Боцман Якорь ¦ Bosun Anchor ¦ Contramaestre Ancla ¦ Contramestre Âncora ¦ Bootsmann Anker ¦ Bosco l'Ancre ¦ Lostromo Çapa ¦ 水手长铁锚 ¦ 甲板長アンカー ¦ 갑판장 앵커
Не стойте перед якорем ¦ Don't stand in front of the anchor ¦ No te pongas frente al ancla ¦ Não fique na frente da âncora ¦ Steh nicht vor dem Anker ¦ Ne restez pas devant l'ancre ¦ Çapanın önünde durma ¦ 不要站在铁锚前方 ¦ 錨の前に立たないで ¦ 닻 앞에 서 있지 마세요
Королева медуз ¦ Jellyfish Queen ¦ Reina Medusa ¦ Rainha das Medusas ¦ Quallenkönigin ¦ Reine des Méduses ¦ Denizanası Kraliçesi ¦ 水母女王 ¦ クラゲの女王 ¦ 해파리 여왕
Не останавливайтесь: бьют молнии ¦ Keep moving: lightning strikes ¦ No te detengas: caen rayos ¦ Não pare: caem raios ¦ Bleib in Bewegung: Blitze schlagen ein ¦ Ne vous arrêtez pas : la foudre frappe ¦ Durma: yıldırımlar düşüyor ¦ 不要停下：有闪电 ¦ 止まらないで：雷が落ちます ¦ 멈추지 마세요: 번개가 떨어져요
Капитан Спрут ¦ Captain Octopus ¦ Capitán Pulpo ¦ Capitão Polvo ¦ Kapitän Krake ¦ Capitaine Poulpe ¦ Kaptan Ahtapot ¦ 章鱼船长 ¦ タコ船長 ¦ 문어 선장
Щупальца бьют из-под ног ¦ Tentacles strike from below ¦ Los tentáculos golpean desde abajo ¦ Tentáculos atacam por baixo ¦ Tentakel schlagen von unten zu ¦ Les tentacules frappent sous vos pieds ¦ Dokunaçlar ayak altından vurur ¦ 触手会从脚下袭来 ¦ 足元から触手が襲う ¦ 촉수가 발밑에서 공격해요
== Задания и достижения
Победите {n|зомби|зомби} ¦ Defeat {n|zombie|zombies} ¦ Derrota a {n|zombi|zombis} ¦ Derrote {n|zumbi|zumbis} ¦ Besiege {n|Zombie|Zombies} ¦ Éliminez {n|zombie|zombies} ¦ {n} zombi yen ¦ 击败{n}个僵尸 ¦ ゾンビを{n}体倒す ¦ 좀비 {n}마리 처치
Победите холодным оружием {n|зомби|зомби} ¦ Defeat {n|zombie|zombies} with melee ¦ Derrota a {n|zombi|zombis} cuerpo a cuerpo ¦ Derrote {n|zumbi|zumbis} corpo a corpo ¦ Besiege {n|Zombie|Zombies} im Nahkampf ¦ Éliminez {n|zombie|zombies} au corps à corps ¦ Yakın dövüşte {n} zombi yen ¦ 用近战武器击败{n}个僵尸 ¦ 近接武器でゾンビを{n}体倒す ¦ 근접 무기로 좀비 {n}마리 처치
Победите {n|шустрика|шустриков} ¦ Defeat {n|Sprinter|Sprinters} ¦ Derrota a {n|Veloz|Veloces} ¦ Derrote {n|Ligeirinho|Ligeirinhos} ¦ Besiege {n|Flitzer|Flitzer} ¦ Éliminez {n|Fonceur|Fonceurs} ¦ {n} Koşucu yen ¦ 击败{n}个疾行者 ¦ ダッシャーを{n}体倒す ¦ 질주자 {n}마리 처치
Отбейте {n|волну|волн|волны} ¦ Survive {n|wave|waves} ¦ Supera {n|oleada|oleadas} ¦ Sobreviva a {n|onda|ondas} ¦ Überstehe {n|Welle|Wellen} ¦ Repoussez {n|vague|vagues} ¦ {n} dalga püskürt ¦ 击退{n}波敌人 ¦ {n}ウェーブを撃退する ¦ 웨이브 {n}개 막아내기
Соберите в бою {n|монету|монет|монеты} ¦ Collect {n|coin|coins} in battle ¦ Recoge {n|moneda|monedas} en combate ¦ Colete {n|moeda|moedas} em combate ¦ Sammle {n|Münze|Münzen} im Kampf ¦ Ramassez {n|pièce|pièces} au combat ¦ Savaşta {n} para topla ¦ 在战斗中收集{n}枚金币 ¦ バトルでコインを{n}枚集める ¦ 전투에서 동전 {n}개 모으기
Дойдите до {n}-й волны ¦ Reach wave {n} ¦ Llega a la oleada {n} ¦ Chegue à onda {n} ¦ Erreiche Welle {n} ¦ Atteignez la vague {n} ¦ {n}. dalgaya ulaş ¦ 到达第{n}波 ¦ ウェーブ{n}に到達する ¦ 웨이브 {n} 도달
Соберите серию из {n|зомби|зомби} ¦ Make a streak of {n|zombie|zombies} ¦ Haz una racha de {n|zombi|zombis} ¦ Faça uma sequência de {n|zumbi|zumbis} ¦ Schaffe eine Serie von {n|Zombie|Zombies} ¦ Faites une série de {n|zombie|zombies} ¦ {n} zombilik seri yap ¦ 达成{n}连杀 ¦ ゾンビを{n}体連続で倒す ¦ 좀비 {n}마리 연속 처치
Отбейте {n|волну|волн|волны} подряд без единого удара ¦ Survive {n|wave|waves} in a row without a hit ¦ Supera {n|oleada|oleadas} seguidas sin recibir golpes ¦ Sobreviva a {n|onda|ondas} seguidas sem levar golpe ¦ Überstehe {n|Welle|Wellen} in Folge ohne Treffer ¦ Repoussez {n|vague|vagues} de suite sans être touché ¦ Hiç darbe almadan üst üste {n} dalga püskürt ¦ 连续{n}波不受伤 ¦ ノーダメージで{n}ウェーブ連続撃退 ¦ 한 대도 맞지 않고 웨이브 {n}개 연속 막기
Подберите {n|ящик|ящиков|ящика} с парашютом ¦ Pick up {n|parachute crate|parachute crates} ¦ Recoge {n|caja|cajas} con paracaídas ¦ Pegue {n|caixa|caixas} de paraquedas ¦ Hole {n|Fallschirmkiste|Fallschirmkisten} ¦ Récupérez {n|caisse|caisses} en parachute ¦ {n} paraşütlü sandık al ¦ 捡到{n}个空投箱 ¦ パラシュートの箱を{n}個拾う ¦ 낙하산 상자 {n}개 줍기
Победите {n|зомби|зомби} оружием из ящика ¦ Defeat {n|zombie|zombies} with a crate weapon ¦ Derrota a {n|zombi|zombis} con el arma de una caja ¦ Derrote {n|zumbi|zumbis} com a arma da caixa ¦ Besiege {n|Zombie|Zombies} mit einer Kistenwaffe ¦ Éliminez {n|zombie|zombies} avec l'arme d'une caisse ¦ Sandıktan çıkan silahla {n} zombi yen ¦ 用空投武器击败{n}个僵尸 ¦ 箱の武器でゾンビを{n}体倒す ¦ 상자 무기로 좀비 {n}마리 처치
Победите {n|взрывуна|взрывунов} ¦ Defeat {n|Exploder|Exploders} ¦ Derrota a {n|Reventón|Reventones} ¦ Derrote {n|Explosivo|Explosivos} ¦ Besiege {n|Sprenger|Sprenger} ¦ Éliminez {n|Exploseur|Exploseurs} ¦ {n} Patlayıcı yen ¦ 击败{n}个自爆者 ¦ ボマーを{n}体倒す ¦ 자폭병 {n}마리 처치
Обезвредьте холодным оружием {n|взрывуна|взрывунов} ¦ Defuse {n|Exploder|Exploders} with melee ¦ Desactiva {n|Reventón|Reventones} cuerpo a cuerpo ¦ Desarme {n|Explosivo|Explosivos} corpo a corpo ¦ Entschärfe {n|Sprenger|Sprenger} im Nahkampf ¦ Désamorcez {n|Exploseur|Exploseurs} au corps à corps ¦ Yakın dövüşte {n} Patlayıcı etkisizleştir ¦ 用近战拆除{n}个自爆者 ¦ 近接攻撃でボマーを{n}体止める ¦ 근접 무기로 자폭병 {n}마리 해체
Победите {n|подсвинка|подсвинков} ¦ Defeat {n|Piglet|Piglets} ¦ Derrota a {n|Lechón|Lechones} ¦ Derrote {n|Leitão|Leitões} ¦ Besiege {n|Ferkel|Ferkel} ¦ Éliminez {n|Porcelet|Porcelets} ¦ {n} Domuzcuk yen ¦ 击败{n}只小猪仔 ¦ 子ブタを{n}体倒す ¦ 새끼 돼지 {n}마리 처치
Победите {n|босса|боссов} ¦ Defeat {n|boss|bosses} ¦ Derrota a {n|jefe|jefes} ¦ Derrote {n|chefe|chefes} ¦ Besiege {n|Boss|Bosse} ¦ Éliminez {n|boss|boss} ¦ {n} patron yen ¦ 击败{n}个首领 ¦ ボスを{n}体倒す ¦ 보스 {n}마리 처치
Победите {n|борова|боровов} ¦ Defeat {n|Boar|Boars} ¦ Derrota a {n|Jabalí|Jabalíes} ¦ Derrote {n|Javali|Javalis} ¦ Besiege {n|Keiler|Keiler} ¦ Éliminez {n|Sanglier|Sangliers} ¦ {n} Yaban Domuzu yen ¦ 击败{n}头野猪 ¦ イノシシを{n}体倒す ¦ 멧돼지 {n}마리 처치
Победите {n|плевуна|плевунов} ¦ Defeat {n|Spitter|Spitters} ¦ Derrota a {n|Escupidor|Escupidores} ¦ Derrote {n|Cuspidor|Cuspidores} ¦ Besiege {n|Spucker|Spucker} ¦ Éliminez {n|Cracheur|Cracheurs} ¦ {n} Tükürücü yen ¦ 击败{n}个喷吐者 ¦ スピッターを{n}体倒す ¦ 침뱉이 {n}마리 처치
Победите {n|водолаза|водолазов} ¦ Defeat {n|Diver|Divers} ¦ Derrota a {n|Buzo|Buzos} ¦ Derrote {n|Mergulhador|Mergulhadores} ¦ Besiege {n|Taucher|Taucher} ¦ Éliminez {n|Scaphandrier|Scaphandriers} ¦ {n} Dalgıç yen ¦ 击败{n}个潜水员 ¦ ダイバーを{n}体倒す ¦ 잠수부 {n}마리 처치
Взорвите бочками {n|зомби|зомби} в порту ¦ Blow up {n|zombie|zombies} with barrels in the port ¦ Vuela a {n|zombi|zombis} con barriles en el puerto ¦ Exploda {n|zumbi|zumbis} com barris no porto ¦ Spreng {n|Zombie|Zombies} mit Fässern im Hafen ¦ Faites sauter {n|zombie|zombies} avec des barils au port ¦ Limanda varillerle {n} zombi patlat ¦ 在港口用油桶炸掉{n}个僵尸 ¦ 港で樽を使いゾンビを{n}体爆破する ¦ 항구에서 통으로 좀비 {n}마리 폭파
Взорвите бочками {n|зомби|зомби} ¦ Blow up {n|zombie|zombies} with barrels ¦ Vuela a {n|zombi|zombis} con barriles ¦ Exploda {n|zumbi|zumbis} com barris ¦ Spreng {n|Zombie|Zombies} mit Fässern ¦ Faites sauter {n|zombie|zombies} avec des barils ¦ Varillerle {n} zombi patlat ¦ 用油桶炸掉{n}个僵尸 ¦ 樽でゾンビを{n}体爆破する ¦ 통으로 좀비 {n}마리 폭파
Отбейте в Старом порту {n|волну|волн|волны} ¦ Survive {n|wave|waves} in the Old Port ¦ Supera {n|oleada|oleadas} en el Puerto Viejo ¦ Sobreviva a {n|onda|ondas} no Porto Velho ¦ Überstehe {n|Welle|Wellen} im Alten Hafen ¦ Repoussez {n|vague|vagues} au Vieux Port ¦ Eski Liman'da {n} dalga püskürt ¦ 在旧港口击退{n}波敌人 ¦ 古い港で{n}ウェーブを撃退する ¦ 낡은 항구에서 웨이브 {n}개 막기
Отбейте в Ледяной бухте {n|волну|волн|волны} ¦ Survive {n|wave|waves} in Ice Bay ¦ Supera {n|oleada|oleadas} en la Bahía Helada ¦ Sobreviva a {n|onda|ondas} na Baía Gelada ¦ Überstehe {n|Welle|Wellen} in der Eisbucht ¦ Repoussez {n|vague|vagues} dans la Baie Glacée ¦ Buz Koyu'nda {n} dalga püskürt ¦ 在冰封海湾击退{n}波敌人 ¦ 氷の入り江で{n}ウェーブを撃退する ¦ 얼음 만에서 웨이브 {n}개 막기
Отбейте на Огненной горе {n|волну|волн|волны} ¦ Survive {n|wave|waves} on Fire Mountain ¦ Supera {n|oleada|oleadas} en la Montaña de Fuego ¦ Sobreviva a {n|onda|ondas} na Montanha de Fogo ¦ Überstehe {n|Welle|Wellen} auf dem Feuerberg ¦ Repoussez {n|vague|vagues} sur le Mont de Feu ¦ Ateş Dağı'nda {n} dalga püskürt ¦ 在火焰山击退{n}波敌人 ¦ 炎の山で{n}ウェーブを撃退する ¦ 불의 산에서 웨이브 {n}개 막기
Отбейте на Пляже сокровищ {n|волну|волн|волны} ¦ Survive {n|wave|waves} on Treasure Beach ¦ Supera {n|oleada|oleadas} en la Playa del Tesoro ¦ Sobreviva a {n|onda|ondas} na Praia do Tesouro ¦ Überstehe {n|Welle|Wellen} am Schatzstrand ¦ Repoussez {n|vague|vagues} sur la Plage au Trésor ¦ Hazine Plajı'nda {n} dalga püskürt ¦ 在宝藏海滩击退{n}波敌人 ¦ 宝の浜辺で{n}ウェーブを撃退する ¦ 보물 해변에서 웨이브 {n}개 막기
Отбейте в Туманной топи {n|волну|волн|волны} ¦ Survive {n|wave|waves} in Misty Swamp ¦ Supera {n|oleada|oleadas} en el Pantano Brumoso ¦ Sobreviva a {n|onda|ondas} no Pântano Nebuloso ¦ Überstehe {n|Welle|Wellen} im Nebelsumpf ¦ Repoussez {n|vague|vagues} dans le Marais Brumeux ¦ Sisli Bataklık'ta {n} dalga püskürt ¦ 在迷雾沼泽击退{n}波敌人 ¦ 霧の沼で{n}ウェーブを撃退する ¦ 안개 늪에서 웨이브 {n}개 막기
Отбейте в Луна-парке {n|волну|волн|волны} ¦ Survive {n|wave|waves} at the Funfair ¦ Supera {n|oleada|oleadas} en la Feria ¦ Sobreviva a {n|onda|ondas} no Parque de Diversões ¦ Überstehe {n|Welle|Wellen} auf dem Rummelplatz ¦ Repoussez {n|vague|vagues} à la Fête Foraine ¦ Lunapark'ta {n} dalga püskürt ¦ 在游乐园击退{n}波敌人 ¦ 遊園地で{n}ウェーブを撃退する ¦ 놀이공원에서 웨이브 {n}개 막기
Отбейте на Морском дне {n|волну|волн|волны} ¦ Survive {n|wave|waves} on the Seabed ¦ Supera {n|oleada|oleadas} en el Fondo Marino ¦ Sobreviva a {n|onda|ondas} no Fundo do Mar ¦ Überstehe {n|Welle|Wellen} auf dem Meeresgrund ¦ Repoussez {n|vague|vagues} au Fond Marin ¦ Deniz Dibi'nde {n} dalga püskürt ¦ 在海底击退{n}波敌人 ¦ 海の底で{n}ウェーブを撃退する ¦ 바다 밑에서 웨이브 {n}개 막기
Отбейте в Кристальной пещере {n|волну|волн|волны} ¦ Survive {n|wave|waves} in Crystal Cave ¦ Supera {n|oleada|oleadas} en la Cueva de Cristal ¦ Sobreviva a {n|onda|ondas} na Caverna de Cristal ¦ Überstehe {n|Welle|Wellen} in der Kristallhöhle ¦ Repoussez {n|vague|vagues} dans la Grotte de Cristal ¦ Kristal Mağara'da {n} dalga püskürt ¦ 在水晶洞窟击退{n}波敌人 ¦ 水晶の洞窟で{n}ウェーブを撃退する ¦ 수정 동굴에서 웨이브 {n}개 막기
Отбейте у Чёрного маяка {n|волну|волн|волны} ¦ Survive {n|wave|waves} at the Black Lighthouse ¦ Supera {n|oleada|oleadas} en el Faro Negro ¦ Sobreviva a {n|onda|ondas} no Farol Negro ¦ Überstehe {n|Welle|Wellen} am Schwarzen Leuchtturm ¦ Repoussez {n|vague|vagues} au Phare Noir ¦ Kara Fener'de {n} dalga püskürt ¦ 在黑色灯塔击退{n}波敌人 ¦ 黒い灯台で{n}ウェーブを撃退する ¦ 검은 등대에서 웨이브 {n}개 막기
Гроза берега ¦ Terror of the coast ¦ Terror de la costa ¦ Terror da costa ¦ Schrecken der Küste ¦ Terreur de la côte ¦ Kıyının korkusu ¦ 海岸煞星 ¦ 海岸の脅威 ¦ 해안의 공포
Рукопашник ¦ Brawler ¦ Luchador ¦ Lutador ¦ Nahkämpfer ¦ Bagarreur ¦ Dövüşçü ¦ 近战高手 ¦ 格闘家 ¦ 싸움꾼
Стойкий смотритель ¦ Steadfast keeper ¦ Farero tenaz ¦ Faroleiro firme ¦ Standhafter Wärter ¦ Gardien tenace ¦ Yılmaz fenerci ¦ 坚定的守塔人 ¦ 不屈の灯台守 ¦ 굳건한 등대지기
Ночная вахта ¦ Night watch ¦ Guardia nocturna ¦ Vigília noturna ¦ Nachtwache ¦ Garde de nuit ¦ Gece nöbeti ¦ 守夜人 ¦ 夜の見張り ¦ 야간 당직
Охотник на боссов ¦ Boss hunter ¦ Cazador de jefes ¦ Caçador de chefes ¦ Bossjäger ¦ Chasseur de boss ¦ Patron avcısı ¦ 首领猎人 ¦ ボスハンター ¦ 보스 사냥꾼
Коллекция боссов ¦ Boss collection ¦ Colección de jefes ¦ Coleção de chefes ¦ Bosssammlung ¦ Collection de boss ¦ Patron koleksiyonu ¦ 首领图鉴 ¦ ボスコレクション ¦ 보스 수집
Победите {n|босса|разных боссов} ¦ Defeat {n|boss|different bosses} ¦ Derrota a {n|jefe|jefes distintos} ¦ Derrote {n|chefe|chefes diferentes} ¦ Besiege {n|Boss|verschiedene Bosse} ¦ Éliminez {n|boss|boss différents} ¦ {n} farklı patron yen ¦ 击败{n}种不同的首领 ¦ 別々のボスを{n}体倒す ¦ 서로 다른 보스 {n}마리 처치
Путешественник ¦ Traveler ¦ Viajero ¦ Viajante ¦ Reisender ¦ Voyageur ¦ Gezgin ¦ 旅行者 ¦ 旅人 ¦ 여행자
Дойдите до 10-й волны на {n|карте|картах} ¦ Reach wave 10 on {n|map|maps} ¦ Llega a la oleada 10 en {n|mapa|mapas} ¦ Chegue à onda 10 em {n|mapa|mapas} ¦ Erreiche Welle 10 auf {n|Karte|Karten} ¦ Atteignez la vague 10 sur {n|carte|cartes} ¦ {n} haritada 10. dalgaya ulaş ¦ 在{n}张地图上到达第10波 ¦ {n}つのマップでウェーブ10に到達する ¦ 지도 {n}곳에서 웨이브 10 도달
Оружейник ¦ Armorer ¦ Armero ¦ Armeiro ¦ Waffenmeister ¦ Armurier ¦ Silah ustası ¦ 军械师 ¦ 武器職人 ¦ 무기 장인
Соберите {n|оружие|видов оружия} ¦ Collect {n|weapon|weapons} ¦ Consigue {n|arma|armas} ¦ Reúna {n|arma|armas} ¦ Sammle {n|Waffe|Waffen} ¦ Réunissez {n|arme|armes} ¦ {n} silah topla ¦ 收集{n}种武器 ¦ 武器を{n}種類集める ¦ 무기 {n}종 모으기
Копилка ¦ Piggy bank ¦ Alcancía ¦ Cofrinho ¦ Sparschwein ¦ Tirelire ¦ Kumbara ¦ 存钱罐 ¦ 貯金箱 ¦ 저금통
Не остановить ¦ Unstoppable ¦ Imparable ¦ Imparável ¦ Unaufhaltsam ¦ Inarrêtable ¦ Durdurulamaz ¦ 势不可挡 ¦ 止まらない ¦ 멈출 수 없음
Неуловимый ¦ Untouchable ¦ Intocable ¦ Intocável ¦ Unantastbar ¦ Intouchable ¦ Dokunulmaz ¦ 毫发无伤 ¦ 無傷の達人 ¦ 무결점
Сапёр ¦ Bomb squad ¦ Artificiero ¦ Esquadrão antibomba ¦ Entschärfer ¦ Démineur ¦ Bomba imha ¦ 拆弹专家 ¦ 爆弾処理班 ¦ 폭탄 해체반
Небесная почта ¦ Air mail ¦ Correo aéreo ¦ Correio aéreo ¦ Luftpost ¦ Poste aérienne ¦ Hava postası ¦ 空中快递 ¦ 空の便り ¦ 하늘 우편
Пиротехник ¦ Pyrotechnician ¦ Pirotécnico ¦ Pirotécnico ¦ Pyrotechniker ¦ Artificier ¦ Piroteknikçi ¦ 烟火师 ¦ 花火師 ¦ 불꽃 기술자
Открывашка ¦ Can opener ¦ Abrelatas ¦ Abridor de latas ¦ Dosenöffner ¦ Ouvre-boîte ¦ Konserve açacağı ¦ 开罐器 ¦ 缶切り ¦ 깡통따개
Сбейте холодным оружием {n|люк|люков|люка} водолазов ¦ Knock off {n|Diver shield|Diver shields} with melee ¦ Rompe {n|escudo|escudos} de Buzo cuerpo a cuerpo ¦ Quebre {n|escudo|escudos} de Mergulhador corpo a corpo ¦ Schlag Tauchern {n|Schild|Schilde} im Nahkampf ab ¦ Brisez {n|bouclier|boucliers} de Scaphandrier au corps à corps ¦ Yakın dövüşte {n} Dalgıç kalkanı kır ¦ 用近战打掉{n}面潜水员盾牌 ¦ 近接攻撃でダイバーの盾を{n}枚壊す ¦ 근접 무기로 잠수부 방패 {n}개 부수기
Верный маяку ¦ Faithful to the light ¦ Fiel al faro ¦ Fiel ao farol ¦ Dem Leuchtturm treu ¦ Fidèle au phare ¦ Fenere sadık ¦ 忠于灯塔 ¦ 灯台への忠誠 ¦ 등대에 충성
Выполните все три срочных задания {n|раз|раз|раза} ¦ Complete all three timed tasks {n|time|times} ¦ Completa las tres misiones urgentes {n|vez|veces} ¦ Complete as três missões urgentes {n|vez|vezes} ¦ Erledige alle drei Eilaufgaben {n|Mal|Mal} ¦ Terminez les trois missions urgentes {n|fois|fois} ¦ Üç süreli görevin hepsini {n} kez tamamla ¦ 完成全部三个限时任务{n}次 ¦ 期間限定ミッション3つを{n}回すべて達成 ¦ 긴급 임무 세 개를 {n}번 모두 완료
Задание выполнено ¦ Task complete ¦ Misión cumplida ¦ Missão cumprida ¦ Aufgabe erledigt ¦ Mission accomplie ¦ Görev tamamlandı ¦ 任务完成 ¦ ミッション達成 ¦ 임무 완료
Бронзовая медаль ¦ Bronze medal ¦ Medalla de bronce ¦ Medalha de bronze ¦ Bronzemedaille ¦ Médaille de bronze ¦ Bronz madalya ¦ 铜牌 ¦ 銅メダル ¦ 동메달
Серебряная медаль ¦ Silver medal ¦ Medalla de plata ¦ Medalha de prata ¦ Silbermedaille ¦ Médaille d'argent ¦ Gümüş madalya ¦ 银牌 ¦ 銀メダル ¦ 은메달
Золотая медаль ¦ Gold medal ¦ Medalla de oro ¦ Medalha de ouro ¦ Goldmedaille ¦ Médaille d'or ¦ Altın madalya ¦ 金牌 ¦ 金メダル ¦ 금메달
Получено ¦ Claimed ¦ Cobrado ¦ Recebido ¦ Abgeholt ¦ Récupéré ¦ Alındı ¦ 已领取 ¦ 受取済み ¦ 받음
Забрать монеты: {0} ¦ Claim coins: {0} ¦ Cobrar monedas: {0} ¦ Pegar moedas: {0} ¦ Münzen abholen: {0} ¦ Récupérer les pièces : {0} ¦ Paraları al: {0} ¦ 领取金币：{0} ¦ コインを受け取る：{0} ¦ 동전 받기: {0}
алмазы: {0} ¦ diamonds: {0} ¦ diamantes: {0} ¦ diamantes: {0} ¦ Diamanten: {0} ¦ diamants : {0} ¦ elmas: {0} ¦ 钻石：{0} ¦ ダイヤ：{0} ¦ 다이아: {0}
Забрать ¦ Claim ¦ Cobrar ¦ Pegar ¦ Abholen ¦ Prendre ¦ Al ¦ 领取 ¦ 受け取る ¦ 받기
Заменить задание ¦ Swap task ¦ Cambiar misión ¦ Trocar missão ¦ Aufgabe tauschen ¦ Changer de mission ¦ Görevi değiştir ¦ 更换任务 ¦ ミッションを交換 ¦ 임무 교체
Достижения ¦ Achievements ¦ Logros ¦ Conquistas ¦ Erfolge ¦ Succès ¦ Başarılar ¦ 成就 ¦ 実績 ¦ 업적
{0} ч ¦ {0} h ¦ {0} h ¦ {0} h ¦ {0} Std. ¦ {0} h ¦ {0} sa ¦ {0}小时 ¦ {0}時間 ¦ {0}시간
{0} мин ¦ {0} min ¦ {0} min ¦ {0} min ¦ {0} Min. ¦ {0} min ¦ {0} dk ¦ {0}分钟 ¦ {0}分 ¦ {0}분
Алмазы сегодня: {0} из {1} ¦ Diamonds today: {0} of {1} ¦ Diamantes hoy: {0} de {1} ¦ Diamantes hoje: {0} de {1} ¦ Diamanten heute: {0} von {1} ¦ Diamants du jour : {0} sur {1} ¦ Bugünkü elmaslar: {0} / {1} ¦ 今日钻石：{0}/{1} ¦ 今日のダイヤ：{0}/{1} ¦ 오늘의 다이아: {0}/{1}
Все алмазы на сегодня получены, завтра будут новые ¦ All of today's diamonds collected, more tomorrow ¦ Ya tienes todos los diamantes de hoy, mañana habrá más ¦ Todos os diamantes de hoje recebidos, amanhã tem mais ¦ Alle Diamanten für heute geholt, morgen gibt es neue ¦ Tous les diamants du jour sont pris, revenez demain ¦ Bugünün tüm elmasları alındı, yarın yenileri gelecek ¦ 今日钻石已全部领取，明天再来 ¦ 今日のダイヤはすべて獲得済み。明日また出ます ¦ 오늘의 다이아를 모두 받았어요. 내일 또 나와요
Срочные ¦ Timed ¦ Urgentes ¦ Urgentes ¦ Eilaufgaben ¦ Urgentes ¦ Süreli ¦ 限时 ¦ 期間限定 ¦ 긴급
Обычные ¦ Regular ¦ Normales ¦ Normais ¦ Normal ¦ Normales ¦ Normal ¦ 普通 ¦ 通常 ¦ 일반
Прошлые награды: ¦ Past rewards: ¦ Premios anteriores: ¦ Prêmios anteriores: ¦ Frühere Belohnungen: ¦ Récompenses passées : ¦ Önceki ödüller: ¦ 上轮奖励： ¦ 前回の報酬： ¦ 지난 보상:
Новые через {0} ¦ New ones in {0} ¦ Nuevas en {0} ¦ Novas em {0} ¦ Neue in {0} ¦ Nouvelles dans {0} ¦ Yenileri: {0} sonra ¦ {0}后刷新 ¦ あと{0}で更新 ¦ {0} 후 새 임무
Все три срочных задания ¦ All three timed tasks ¦ Las tres misiones urgentes ¦ As três missões urgentes ¦ Alle drei Eilaufgaben ¦ Les trois missions urgentes ¦ Üç süreli görevin hepsi ¦ 完成全部三个限时任务 ¦ 期間限定ミッション3つすべて ¦ 긴급 임무 세 개 모두
Замена на сегодня использована ¦ Today's swap is used ¦ Ya usaste el cambio de hoy ¦ Troca de hoje já usada ¦ Heutiger Tausch verbraucht ¦ Échange du jour utilisé ¦ Bugünkü değişim hakkı kullanıldı ¦ 今日更换次数已用完 ¦ 今日の交換は使用済み ¦ 오늘의 교체를 사용했어요
Одно можно заменить ¦ You can swap one ¦ Puedes cambiar una ¦ Você pode trocar uma ¦ Eine kannst du tauschen ¦ Vous pouvez en changer une ¦ Birini değiştirebilirsin ¦ 可更换一个 ¦ 1つ交換できます ¦ 하나를 교체할 수 있어요
Медалей: {0} из {1} ¦ Medals: {0} of {1} ¦ Medallas: {0} de {1} ¦ Medalhas: {0} de {1} ¦ Medaillen: {0} von {1} ¦ Médailles : {0} sur {1} ¦ Madalyalar: {0} / {1} ¦ 奖牌：{0}/{1} ¦ メダル：{0}/{1} ¦ 메달: {0}/{1}
Задания, наград: {0} ¦ Tasks, rewards: {0} ¦ Misiones, premios: {0} ¦ Missões, prêmios: {0} ¦ Aufgaben, Belohnungen: {0} ¦ Missions, récompenses : {0} ¦ Görevler, ödüller: {0} ¦ 任务，奖励：{0} ¦ ミッション、報酬：{0} ¦ 임무, 보상: {0}
== Настройки
Графика ¦ Graphics ¦ Gráficos ¦ Gráficos ¦ Grafik ¦ Graphismes ¦ Grafik ¦ 画面 ¦ グラフィック ¦ 그래픽
Качество ¦ Quality ¦ Calidad ¦ Qualidade ¦ Qualität ¦ Qualité ¦ Kalite ¦ 画质 ¦ 品質 ¦ 품질
Низкое ¦ Low ¦ Baja ¦ Baixa ¦ Niedrig ¦ Basse ¦ Düşük ¦ 低 ¦ 低 ¦ 낮음
Среднее ¦ Medium ¦ Media ¦ Média ¦ Mittel ¦ Moyenne ¦ Orta ¦ 中 ¦ 中 ¦ 보통
Высокое ¦ High ¦ Alta ¦ Alta ¦ Hoch ¦ Haute ¦ Yüksek ¦ 高 ¦ 高 ¦ 높음
Сейчас свой набор ¦ Custom settings in use ¦ Ajustes personalizados ¦ Ajustes personalizados ¦ Eigene Auswahl aktiv ¦ Réglages personnalisés ¦ Özel ayarlar kullanılıyor ¦ 当前为自定义 ¦ カスタム設定中 ¦ 사용자 지정 상태
Кадров в секунду ¦ Frames per second ¦ Imágenes por segundo ¦ Quadros por segundo ¦ Bilder pro Sekunde ¦ Images par seconde ¦ Saniyedeki kare ¦ 帧率 ¦ フレームレート ¦ 초당 프레임
Макс. ¦ Max ¦ Máx. ¦ Máx. ¦ Max. ¦ Max. ¦ Maks. ¦ 最高 ¦ 最大 ¦ 최대
Бережёт батарею ¦ Saves battery ¦ Ahorra batería ¦ Poupa bateria ¦ Schont den Akku ¦ Économise la batterie ¦ Pili korur ¦ 省电 ¦ バッテリー節約 ¦ 배터리 절약
Плавно ¦ Smooth ¦ Fluido ¦ Fluido ¦ Flüssig ¦ Fluide ¦ Akıcı ¦ 流畅 ¦ なめらか ¦ 부드러움
Для экранов 120 Гц ¦ For 120 Hz screens ¦ Para pantallas de 120 Hz ¦ Para telas de 120 Hz ¦ Für 120-Hz-Displays ¦ Pour écrans 120 Hz ¦ 120 Hz ekranlar için ¦ 适合120 Hz屏幕 ¦ 120 Hz画面向け ¦ 120 Hz 화면용
Сколько потянет экран ¦ As fast as the screen allows ¦ Lo que aguante la pantalla ¦ O máximo que a tela permitir ¦ So viel der Bildschirm schafft ¦ Le maximum de l'écran ¦ Ekranın izin verdiği kadar ¦ 以屏幕上限为准 ¦ 画面の上限まで ¦ 화면이 허용하는 만큼
Тени ¦ Shadows ¦ Sombras ¦ Sombras ¦ Schatten ¦ Ombres ¦ Gölgeler ¦ 阴影 ¦ 影 ¦ 그림자
Нет ¦ Off ¦ No ¦ Não ¦ Aus ¦ Non ¦ Yok ¦ 关 ¦ なし ¦ 없음
Простые ¦ Simple ¦ Simples ¦ Simples ¦ Einfach ¦ Simples ¦ Basit ¦ 简单 ¦ 簡易 ¦ 단순
Чёткие ¦ Sharp ¦ Nítidas ¦ Nítidas ¦ Scharf ¦ Nettes ¦ Keskin ¦ 清晰 ¦ くっきり ¦ 선명
Чёткость картинки ¦ Image sharpness ¦ Nitidez de imagen ¦ Nitidez da imagem ¦ Bildschärfe ¦ Netteté de l'image ¦ Görüntü netliği ¦ 画面清晰度 ¦ 解像度 ¦ 화면 선명도
Низкая ¦ Low ¦ Baja ¦ Baixa ¦ Niedrig ¦ Basse ¦ Düşük ¦ 低 ¦ 低 ¦ 낮음
Средняя ¦ Medium ¦ Media ¦ Média ¦ Mittel ¦ Moyenne ¦ Orta ¦ 中 ¦ 中 ¦ 보통
Полная ¦ Full ¦ Completa ¦ Total ¦ Voll ¦ Pleine ¦ Tam ¦ 完整 ¦ 最高 ¦ 최고
Трава ¦ Grass ¦ Hierba ¦ Grama ¦ Gras ¦ Herbe ¦ Çimen ¦ 草 ¦ 草 ¦ 풀
Немного ¦ Some ¦ Poca ¦ Pouca ¦ Wenig ¦ Un peu ¦ Biraz ¦ 少量 ¦ 少なめ ¦ 조금
Вся ¦ All ¦ Toda ¦ Toda ¦ Alles ¦ Toute ¦ Hepsi ¦ 全部 ¦ すべて ¦ 전부
Брызги и осколки ¦ Splashes and debris ¦ Salpicaduras y restos ¦ Respingos e destroços ¦ Spritzer und Splitter ¦ Éclaboussures et débris ¦ Sıçrama ve parçalar ¦ 飞溅与碎片 ¦ しぶきと破片 ¦ 물방울과 파편
Меньше ¦ Less ¦ Menos ¦ Menos ¦ Weniger ¦ Moins ¦ Az ¦ 较少 ¦ 少なめ ¦ 적게
Все ¦ All ¦ Todo ¦ Tudo ¦ Alle ¦ Tout ¦ Hepsi ¦ 全部 ¦ すべて ¦ 전부
Сияние и мягкий свет ¦ Glow and soft light ¦ Brillo y luz suave ¦ Brilho e luz suave ¦ Leuchten und weiches Licht ¦ Halo et lumière douce ¦ Parıltı ve yumuşak ışık ¦ 辉光与柔光 ¦ 光彩と柔らかな光 ¦ 빛 번짐과 부드러운 조명
Светятся огонь, лампы и выстрелы ¦ Fire, lamps and shots glow ¦ Brillan el fuego, las lámparas y los disparos ¦ Fogo, lâmpadas e tiros brilham ¦ Feuer, Lampen und Schüsse leuchten ¦ Le feu, les lampes et les tirs brillent ¦ Ateş, lambalar ve atışlar parlar ¦ 火焰、灯光和子弹会发光 ¦ 炎やランプ、弾が光ります ¦ 불, 램프, 총알이 빛나요
Упрощать картинку, если тормозит ¦ Simplify graphics if the game lags ¦ Simplificar gráficos si va lento ¦ Simplificar gráficos se travar ¦ Grafik vereinfachen, wenn es ruckelt ¦ Simplifier l'image si ça rame ¦ Oyun kasarsa grafiği sadeleştir ¦ 卡顿时自动降低画质 ¦ 重いときは画質を下げる ¦ 느려지면 그래픽 낮추기
Показывать счётчик кадров ¦ Show frame counter ¦ Mostrar contador de FPS ¦ Mostrar contador de FPS ¦ Bildrate anzeigen ¦ Afficher les images par seconde ¦ Kare sayacını göster ¦ 显示帧率 ¦ FPSを表示 ¦ 프레임 수 표시
Управление ¦ Controls ¦ Controles ¦ Controles ¦ Steuerung ¦ Commandes ¦ Kontroller ¦ 操作 ¦ 操作 ¦ 조작
Автоприцел ¦ Auto-aim ¦ Apuntado automático ¦ Mira automática ¦ Autozielen ¦ Visée auto ¦ Otomatik nişan ¦ 自动瞄准 ¦ オートエイム ¦ 자동 조준
Герой сам стреляет в ближайшего врага ¦ The hero shoots the nearest enemy on their own ¦ El héroe dispara solo al enemigo más cercano ¦ O herói atira sozinho no inimigo mais próximo ¦ Der Held schießt selbst auf den nächsten Gegner ¦ Le héros tire seul sur l'ennemi le plus proche ¦ Kahraman en yakın düşmana kendisi ateş eder ¦ 英雄自动射击最近的敌人 ¦ 一番近い敵を自動で撃ちます ¦ 가장 가까운 적을 자동으로 쏴요
Стики на экране ¦ On-screen sticks ¦ Joysticks en pantalla ¦ Direcionais na tela ¦ Sticks auf dem Bildschirm ¦ Sticks à l'écran ¦ Ekrandaki çubuklar ¦ 屏幕摇杆 ¦ 画面のスティック ¦ 화면 스틱
Под пальцем ¦ Under finger ¦ Bajo el dedo ¦ Sob o dedo ¦ Unterm Finger ¦ Sous le doigt ¦ Parmak altında ¦ 跟随手指 ¦ 指の位置 ¦ 손가락 위치
На месте ¦ Fixed ¦ Fijos ¦ Fixos ¦ Fest ¦ Fixes ¦ Sabit ¦ 固定 ¦ 固定 ¦ 고정
Размер кнопок ¦ Button size ¦ Tamaño de botones ¦ Tamanho dos botões ¦ Tastengröße ¦ Taille des boutons ¦ Düğme boyutu ¦ 按钮大小 ¦ ボタンの大きさ ¦ 버튼 크기
Обычный ¦ Normal ¦ Normal ¦ Normal ¦ Normal ¦ Normale ¦ Normal ¦ 正常 ¦ 標準 ¦ 보통
Меньше##размер ¦ Smaller ¦ Pequeño ¦ Menor ¦ Kleiner ¦ Petite ¦ Küçük ¦ 较小 ¦ 小さめ ¦ 작게
Крупнее ¦ Larger ¦ Grande ¦ Maior ¦ Größer ¦ Grande ¦ Büyük ¦ 较大 ¦ 大きめ ¦ 크게
Поменять стороны ¦ Swap sides ¦ Intercambiar lados ¦ Trocar os lados ¦ Seiten tauschen ¦ Inverser les côtés ¦ Tarafları değiştir ¦ 左右互换 ¦ 左右を入れ替え ¦ 좌우 바꾸기
Бег справа, стрельба слева ¦ Move on the right, shoot on the left ¦ Correr a la derecha, disparar a la izquierda ¦ Correr à direita, atirar à esquerda ¦ Rechts laufen, links schießen ¦ Courir à droite, tirer à gauche ¦ Koşma sağda, ateş solda ¦ 右侧移动，左侧射击 ¦ 右で移動、左で射撃 ¦ 오른쪽 이동, 왼쪽 사격
Обучение ¦ Training ¦ Entrenamiento ¦ Treino ¦ Training ¦ Entraînement ¦ Eğitim ¦ 教学 ¦ 練習 ¦ 훈련
Пройти ¦ Start ¦ Empezar ¦ Começar ¦ Starten ¦ Lancer ¦ Başla ¦ 开始 ¦ はじめる ¦ 시작
Звук ¦ Sound ¦ Sonido ¦ Som ¦ Ton ¦ Son ¦ Ses ¦ 声音 ¦ サウンド ¦ 소리
Общая громкость ¦ Master volume ¦ Volumen general ¦ Volume geral ¦ Gesamtlautstärke ¦ Volume général ¦ Genel ses ¦ 总音量 ¦ 全体の音量 ¦ 전체 음량
Музыка ¦ Music ¦ Música ¦ Música ¦ Musik ¦ Musique ¦ Müzik ¦ 音乐 ¦ 音楽 ¦ 음악
Звуки ¦ Effects ¦ Efectos ¦ Efeitos ¦ Effekte ¦ Effets ¦ Efektler ¦ 音效 ¦ 効果音 ¦ 효과음
Выстрелы, зомби, кнопки ¦ Shots, zombies, buttons ¦ Disparos, zombis, botones ¦ Tiros, zumbis, botões ¦ Schüsse, Zombies, Tasten ¦ Tirs, zombies, boutons ¦ Atışlar, zombiler, düğmeler ¦ 枪声、僵尸、按钮 ¦ 銃声、ゾンビ、ボタン ¦ 총소리, 좀비, 버튼
Вибрация ¦ Vibration ¦ Vibración ¦ Vibração ¦ Vibration ¦ Vibration ¦ Titreşim ¦ 振动 ¦ 振動 ¦ 진동
Тряска экрана ¦ Screen shake ¦ Temblor de pantalla ¦ Tremor da tela ¦ Bildschirmwackeln ¦ Tremblement de l'écran ¦ Ekran sarsıntısı ¦ 屏幕震动 ¦ 画面の揺れ ¦ 화면 흔들림
Проверка ¦ Testing ¦ Pruebas ¦ Teste ¦ Test ¦ Test ¦ Test ¦ 测试 ¦ テスト ¦ 테스트
Открыть все карты ¦ Unlock all maps ¦ Abrir todos los mapas ¦ Abrir todos os mapas ¦ Alle Karten öffnen ¦ Ouvrir toutes les cartes ¦ Tüm haritaları aç ¦ 解锁所有地图 ¦ 全マップを開放 ¦ 모든 지도 열기
Чтобы посмотреть их сразу ¦ To see them right away ¦ Para verlos ya ¦ Para ver tudo logo ¦ Um sie gleich anzusehen ¦ Pour les voir tout de suite ¦ Hemen görebilmek için ¦ 方便直接查看 ¦ すぐに見られるように ¦ 바로 볼 수 있도록
WASD или стрелки ¦ WASD or arrows ¦ WASD o flechas ¦ WASD ou setas ¦ WASD oder Pfeile ¦ WASD ou flèches ¦ WASD ya da oklar ¦ WASD或方向键 ¦ WASDまたは矢印 ¦ WASD 또는 방향키
бежать ¦ move ¦ correr ¦ correr ¦ laufen ¦ courir ¦ koş ¦ 移动 ¦ 移動 ¦ 이동
Левая кнопка мыши ¦ Left mouse button ¦ Botón izquierdo del ratón ¦ Botão esquerdo do mouse ¦ Linke Maustaste ¦ Clic gauche ¦ Sol fare tuşu ¦ 鼠标左键 ¦ 左クリック ¦ 마우스 왼쪽 버튼
стрелять ¦ shoot ¦ disparar ¦ atirar ¦ schießen ¦ tirer ¦ ateş et ¦ 射击 ¦ 射撃 ¦ 사격
Правая кнопка или пробел ¦ Right button or Space ¦ Botón derecho o espacio ¦ Botão direito ou espaço ¦ Rechte Taste oder Leertaste ¦ Clic droit ou espace ¦ Sağ tuş ya da boşluk ¦ 鼠标右键或空格 ¦ 右クリックまたはスペース ¦ 오른쪽 버튼 또는 스페이스
удар холодным оружием ¦ melee strike ¦ golpe cuerpo a cuerpo ¦ golpe corpo a corpo ¦ Nahkampfhieb ¦ coup au corps à corps ¦ yakın vuruş ¦ 近战攻击 ¦ 近接攻撃 ¦ 근접 공격
перезарядка ¦ reload ¦ recargar ¦ recarregar ¦ nachladen ¦ recharger ¦ şarjör değiştir ¦ 换弹 ¦ リロード ¦ 재장전
автоприцел ¦ auto-aim ¦ apuntado automático ¦ mira automática ¦ Autozielen ¦ visée auto ¦ otomatik nişan ¦ 自动瞄准 ¦ オートエイム ¦ 자동 조준
пауза ¦ pause ¦ pausa ¦ pausa ¦ Pause ¦ pause ¦ duraklat ¦ 暂停 ¦ ポーズ ¦ 일시정지
== Показатели и покупки
Здоровье ¦ Health ¦ Vida ¦ Vida ¦ Leben ¦ Vie ¦ Can ¦ 生命 ¦ 体力 ¦ 체력
Бег ¦ Speed ¦ Carrera ¦ Corrida ¦ Tempo ¦ Course ¦ Koşu ¦ 速度 ¦ 移動 ¦ 이동
Стрельба ¦ Shooting ¦ Disparo ¦ Tiro ¦ Schießen ¦ Tir ¦ Atış ¦ 射击 ¦ 射撃 ¦ 사격
Удар вблизи ¦ Melee ¦ Golpe ¦ Golpe ¦ Nahkampf ¦ Mêlée ¦ Yakın vuruş ¦ 近战 ¦ 近接 ¦ 근접
В игре ¦ In play ¦ En juego ¦ Em jogo ¦ Im Spiel ¦ En jeu ¦ Oyunda ¦ 使用中 ¦ 使用中 ¦ 사용 중
Куплена ¦ Owned ¦ Comprada ¦ Comprada ¦ Gekauft ¦ Achetée ¦ Alındı ¦ 已拥有 ¦ 購入済み ¦ 보유
Куплен ¦ Owned ¦ Comprado ¦ Comprado ¦ Gekauft ¦ Acheté ¦ Alındı ¦ 已拥有 ¦ 購入済み ¦ 보유
Куплено ¦ Owned ¦ Comprado ¦ Comprado ¦ Gekauft ¦ Acheté ¦ Alındı ¦ 已拥有 ¦ 購入済み ¦ 보유
Выбрать ¦ Select ¦ Elegir ¦ Escolher ¦ Wählen ¦ Choisir ¦ Seç ¦ 选择 ¦ 選ぶ ¦ 선택
Не хватает {0} ¦ Need {0} more ¦ Faltan {0} ¦ Faltam {0} ¦ Es fehlen {0} ¦ Il manque {0} ¦ {0} eksik ¦ 还差{0} ¦ あと{0} ¦ {0} 부족
Купить {0} ¦ Buy {0} ¦ Comprar {0} ¦ Comprar {0} ¦ Kaufen {0} ¦ Acheter {0} ¦ Satın al {0} ¦ 购买 {0} ¦ 購入 {0} ¦ 구매 {0}
Есть новый герой ¦ New hero available ¦ Hay un héroe nuevo ¦ Há um novo herói ¦ Neuer Held verfügbar ¦ Nouveau héros ¦ Yeni kahraman var ¦ 有新英雄 ¦ 新ヒーローあり ¦ 새 영웅이 있어요
Сменить героя ¦ Change hero ¦ Cambiar héroe ¦ Trocar herói ¦ Held wechseln ¦ Changer de héros ¦ Kahraman değiştir ¦ 更换英雄 ¦ ヒーロー変更 ¦ 영웅 바꾸기
Сила ¦ Power ¦ Potencia ¦ Força ¦ Stärke ¦ Puissance ¦ Güç ¦ 威力 ¦ 威力 ¦ 위력
Темп ¦ Rate ¦ Cadencia ¦ Cadência ¦ Tempo ¦ Cadence ¦ Hız ¦ 射速 ¦ 速さ ¦ 속도
Дальность ¦ Range ¦ Alcance ¦ Alcance ¦ Reichweite ¦ Portée ¦ Menzil ¦ 射程 ¦ 射程 ¦ 사거리
Магазин##патроны ¦ Ammo ¦ Cargador ¦ Pente ¦ Magazin ¦ Chargeur ¦ Şarjör ¦ 弹匣 ¦ 装弾数 ¦ 탄창
Урон ¦ Damage ¦ Daño ¦ Dano ¦ Schaden ¦ Dégâts ¦ Hasar ¦ 伤害 ¦ ダメージ ¦ 피해
Длина ¦ Reach ¦ Alcance ¦ Alcance ¦ Reichweite ¦ Allonge ¦ Uzunluk ¦ 长度 ¦ 長さ ¦ 길이
Размах ¦ Swing ¦ Barrido ¦ Giro ¦ Schwung ¦ Balayage ¦ Savuruş ¦ 挥幅 ¦ 攻撃範囲 ¦ 범위
Алмазы: {0} ¦ Diamonds: {0} ¦ Diamantes: {0} ¦ Diamantes: {0} ¦ Diamanten: {0} ¦ Diamants : {0} ¦ Elmas: {0} ¦ 钻石：{0} ¦ ダイヤ：{0} ¦ 다이아: {0}
Наборы алмазов ¦ Diamond packs ¦ Paquetes de diamantes ¦ Pacotes de diamantes ¦ Diamantenpakete ¦ Lots de diamants ¦ Elmas paketleri ¦ 钻石礼包 ¦ ダイヤパック ¦ 다이아 묶음
{0} алмазов ¦ {0} diamonds ¦ {0} diamantes ¦ {0} diamantes ¦ {0} Diamanten ¦ {0} diamants ¦ {0} elmas ¦ {0}钻石 ¦ ダイヤ{0}個 ¦ 다이아 {0}개
Алмазы дают и за задания: по одному, до {0} в день. ¦ Tasks also give diamonds: one each, up to {0} a day. ¦ Las misiones también dan diamantes: uno cada una, hasta {0} al día. ¦ Missões também dão diamantes: um por missão, até {0} por dia. ¦ Aufgaben geben auch Diamanten: je einen, bis zu {0} am Tag. ¦ Les missions donnent aussi des diamants : un chacune, jusqu'à {0} par jour. ¦ Görevler de elmas verir: her biri bir tane, günde en çok {0}. ¦ 完成任务也能获得钻石：每个任务一颗，每天最多{0}颗。 ¦ ミッションでもダイヤがもらえます：1つにつき1個、1日{0}個まで。 ¦ 임무로도 다이아를 받을 수 있어요: 임무당 1개, 하루 최대 {0}개.
Покупка наборов заработает, когда игра выйдет в магазинах приложений. ¦ Packs can be bought once the game is out in app stores. ¦ Los paquetes se podrán comprar cuando el juego salga en las tiendas de apps. ¦ Os pacotes poderão ser comprados quando o jogo sair nas lojas de apps. ¦ Pakete gibt es zu kaufen, sobald das Spiel in den App-Stores ist. ¦ Les lots seront en vente quand le jeu sortira sur les stores. ¦ Paketler, oyun uygulama mağazalarına çıkınca satın alınabilecek. ¦ 游戏在应用商店上架后即可购买礼包。 ¦ パックはアプリストア配信後に購入できるようになります。 ¦ 묶음 구매는 게임이 앱 스토어에 출시되면 가능해요.
В руках ¦ Equipped ¦ En uso ¦ Em uso ¦ In der Hand ¦ En main ¦ Elinde ¦ 已装备 ¦ 装備中 ¦ 장착 중
Скоро ¦ Soon ¦ Pronto ¦ Em breve ¦ Bald ¦ Bientôt ¦ Yakında ¦ 即将推出 ¦ 近日登場 ¦ 곧 출시
Взять ¦ Equip ¦ Usar ¦ Usar ¦ Nehmen ¦ Prendre ¦ Kuşan ¦ 装备 ¦ 装備する ¦ 장착
Уже ваше ¦ Already yours ¦ Ya es tuyo ¦ Já é seu ¦ Gehört dir ¦ Déjà à vous ¦ Zaten senin ¦ 已拥有 ¦ 入手済み ¦ 보유 중
Дают за задания ¦ Earned from tasks ¦ Se ganan con misiones ¦ Ganhe em missões ¦ Für Aufgaben ¦ À gagner en mission ¦ Görevlerden kazanılır ¦ 做任务获得 ¦ ミッションで獲得 ¦ 임무로 획득
Магнит ¦ Magnet ¦ Imán ¦ Ímã ¦ Magnet ¦ Aimant ¦ Mıknatıs ¦ 磁铁 ¦ 磁石 ¦ 자석
Оружие ¦ Weapon ¦ Arma ¦ Arma ¦ Waffe ¦ Arme ¦ Silah ¦ 武器 ¦ 武器 ¦ 무기
Есть новинка ¦ New item ¦ Hay novedad ¦ Novidade ¦ Etwas Neues ¦ Nouveauté ¦ Yeni ürün ¦ 有新品 ¦ 新商品あり ¦ 새 상품
Открыта новая ¦ New one open ¦ Hay uno nuevo ¦ Novo mapa ¦ Neue offen ¦ Nouvelle carte ¦ Yeni harita ¦ 新地图开放 ¦ 新マップ開放 ¦ 새 지도 열림
Лучшие бои ¦ Best runs ¦ Mejores partidas ¦ Melhores partidas ¦ Beste Kämpfe ¦ Top combats ¦ En iyi savaşlar ¦ 最佳战绩 ¦ ベスト記録 ¦ 최고 기록
== Рекорды
до появления таблицы ¦ before the leaderboard ¦ antes de la tabla ¦ antes da tabela ¦ vor der Bestenliste ¦ avant le classement ¦ tablodan önce ¦ 排行榜推出前 ¦ ランキング開始前 ¦ 순위표 이전
Прежний рекорд ¦ Earlier record ¦ Récord anterior ¦ Recorde anterior ¦ Früherer Rekord ¦ Ancien record ¦ Önceki rekor ¦ 以前的纪录 ¦ 以前の記録 ¦ 이전 기록
Игроки ¦ Players ¦ Jugadores ¦ Jogadores ¦ Spieler ¦ Joueurs ¦ Oyuncular ¦ 玩家 ¦ プレイヤー ¦ 플레이어
Мои бои ¦ My runs ¦ Mis partidas ¦ Minhas partidas ¦ Meine Kämpfe ¦ Mes combats ¦ Savaşlarım ¦ 我的战绩 ¦ 自分の記録 ¦ 내 기록
волна {0} ¦ wave {0} ¦ oleada {0} ¦ onda {0} ¦ Welle {0} ¦ vague {0} ¦ dalga {0} ¦ 第{0}波 ¦ ウェーブ{0} ¦ 웨이브 {0}
телефон ¦ phone ¦ móvil ¦ celular ¦ Handy ¦ téléphone ¦ telefon ¦ 手机 ¦ スマホ ¦ 휴대폰
компьютер ¦ computer ¦ ordenador ¦ computador ¦ Computer ¦ ordinateur ¦ bilgisayar ¦ 电脑 ¦ パソコン ¦ 컴퓨터
Вы ¦ You ¦ Tú ¦ Você ¦ Du ¦ Vous ¦ Sen ¦ 你 ¦ あなた ¦ 나
вы ¦ you ¦ tú ¦ você ¦ du ¦ vous ¦ sen ¦ 你 ¦ あなた ¦ 나
Без имени ¦ No name ¦ Sin nombre ¦ Sem nome ¦ Ohne Namen ¦ Sans nom ¦ Adsız ¦ 未命名 ¦ 名無し ¦ 이름 없음
Свободно ¦ Free spot ¦ Libre ¦ Vago ¦ Frei ¦ Libre ¦ Boş ¦ 虚位以待 ¦ 空き ¦ 비어 있음
Сыграйте бой, и он появится здесь. ¦ Play a run and it will show up here. ¦ Juega una partida y aparecerá aquí. ¦ Jogue uma partida e ela aparecerá aqui. ¦ Spiel einen Kampf, dann erscheint er hier. ¦ Faites un combat, il apparaîtra ici. ¦ Bir savaş oyna, burada görünsün. ¦ 打一局，战绩就会显示在这里。 ¦ バトルをするとここに表示されます。 ¦ 한 판 플레이하면 여기에 표시돼요.
Подключаемся к общей таблице… ¦ Connecting to the shared leaderboard… ¦ Conectando con la tabla general… ¦ Conectando à tabela geral… ¦ Verbinde mit der gemeinsamen Liste… ¦ Connexion au classement commun… ¦ Ortak tabloya bağlanılıyor… ¦ 正在连接公共排行榜… ¦ 共通ランキングに接続中… ¦ 공용 순위표에 연결 중…
Общая таблица сейчас недоступна. Ваши рекорды сохранены на этом устройстве. ¦ The shared leaderboard is unavailable now. Your records are saved on this device. ¦ La tabla general no está disponible. Tus récords están guardados en este dispositivo. ¦ A tabela geral está indisponível. Seus recordes estão salvos neste aparelho. ¦ Die gemeinsame Liste ist gerade nicht erreichbar. Deine Rekorde sind auf diesem Gerät gespeichert. ¦ Le classement commun est indisponible. Vos records sont enregistrés sur cet appareil. ¦ Ortak tablo şu an kullanılamıyor. Rekorların bu cihazda kayıtlı. ¦ 公共排行榜暂不可用。你的纪录已保存在本设备上。 ¦ 共通ランキングは現在利用できません。記録はこの端末に保存されています。 ¦ 지금은 공용 순위표를 쓸 수 없어요. 내 기록은 이 기기에 저장돼 있어요.
Здесь видно других игроков. Ваши рекорды хранятся только на этом устройстве. ¦ You can see other players here. Your records stay only on this device. ¦ Aquí ves a otros jugadores. Tus récords solo se guardan en este dispositivo. ¦ Aqui você vê outros jogadores. Seus recordes ficam só neste aparelho. ¦ Hier siehst du andere Spieler. Deine Rekorde bleiben nur auf diesem Gerät. ¦ Vous voyez ici les autres joueurs. Vos records restent sur cet appareil. ¦ Burada diğer oyuncuları görürsün. Senin rekorların yalnızca bu cihazda kalır. ¦ 这里可以看到其他玩家。你的纪录只保存在本设备上。 ¦ 他のプレイヤーの記録が見られます。あなたの記録はこの端末だけに保存されます。 ¦ 다른 플레이어를 볼 수 있어요. 내 기록은 이 기기에만 저장돼요.
Других игроков здесь пока нет. ¦ No other players here yet. ¦ Aún no hay otros jugadores. ¦ Ainda não há outros jogadores. ¦ Noch keine anderen Spieler. ¦ Pas encore d'autres joueurs. ¦ Henüz başka oyuncu yok. ¦ 这里还没有其他玩家。 ¦ まだ他のプレイヤーはいません。 ¦ 아직 다른 플레이어가 없어요.
Все карты ¦ All maps ¦ Todos los mapas ¦ Todos os mapas ¦ Alle Karten ¦ Toutes les cartes ¦ Tüm haritalar ¦ 所有地图 ¦ 全マップ ¦ 모든 지도
последний бой ¦ last run ¦ última partida ¦ última partida ¦ letzter Kampf ¦ dernier combat ¦ son savaş ¦ 最近一局 ¦ 直近のバトル ¦ 최근 전투
== Вступительная сценка
Сорок лет, и ни одного происшествия ¦ Forty years and not a single incident ¦ Cuarenta años y ni un solo incidente ¦ Quarenta anos e nenhum incidente ¦ Vierzig Jahre und kein einziger Zwischenfall ¦ Quarante ans et pas un seul incident ¦ Kırk yıldır tek bir olay bile olmadı ¦ 四十年了，一次事故都没有 ¦ 四十年、事件ひとつなし ¦ 40년 동안 아무 일도 없었지
Даже чай не дали допить! ¦ They won't even let me finish my tea! ¦ ¡Ni el té me dejan terminar! ¦ Nem o chá me deixam terminar! ¦ Nicht mal den Tee lassen sie mich austrinken! ¦ Même pas le temps de finir mon thé ! ¦ Çayımı bile bitirtmediler! ¦ 连茶都不让人喝完！ ¦ お茶も飲ませてくれんのか！ ¦ 차도 다 못 마시게 하네!
А ну верни! ¦ Hey, give that back! ¦ ¡Eh, devuélvelo! ¦ Ei, devolve isso! ¦ He, gib das zurück! ¦ Hé, rends-moi ça ! ¦ Hey, onu geri ver! ¦ 喂，还给我！ ¦ こら、返せ！ ¦ 야, 돌려줘!
Ну всё. Теперь я злой ¦ That's it. Now I'm angry ¦ Se acabó. Ahora sí que me enfadé ¦ Chega. Agora fiquei bravo ¦ Jetzt reicht's. Jetzt bin ich sauer ¦ Ça suffit. Là, je suis fâché ¦ Yeter artık. Şimdi kızdım ¦ 够了。我真的生气了 ¦ もういい。わしは怒ったぞ ¦ 됐어. 이제 나 화났다
История ¦ Story ¦ Historia ¦ História ¦ Geschichte ¦ Histoire ¦ Hikâye ¦ 故事 ¦ ストーリー ¦ 이야기
Смотреть ¦ Watch ¦ Ver ¦ Ver ¦ Ansehen ¦ Voir ¦ İzle ¦ 观看 ¦ 見る ¦ 보기
Как погас маяк ¦ How the lighthouse went dark ¦ Cómo se apagó el faro ¦ Como o farol se apagou ¦ Wie der Leuchtturm erlosch ¦ Comment le phare s'est éteint ¦ Deniz feneri nasıl söndü ¦ 灯塔是如何熄灭的 ¦ 灯台の火が消えた夜 ¦ 등대가 꺼진 이야기
== Обучение и подсказки
Тихон покажет всё за минуту ¦ Tikhon shows you everything in a minute ¦ Tijón te lo enseña todo en un minuto ¦ Tikhon mostra tudo em um minuto ¦ Tichon zeigt dir alles in einer Minute ¦ Tikhon vous montre tout en une minute ¦ Tihon her şeyi bir dakikada gösterir ¦ 季洪一分钟教会你 ¦ チーホンが1分で教えます ¦ 티혼이 1분 만에 알려줘요
Веди меня к отметке! ¦ Take me to the marker! ¦ ¡Llévame a la marca! ¦ Me leve até a marca! ¦ Bring mich zur Markierung! ¦ Conduis-moi au repère ! ¦ Beni işarete götür! ¦ 带我去标记那儿！ ¦ 印まで連れてってくれ！ ¦ 표시까지 데려다줘!
Двигайте правый джойстик ¦ Move the right joystick ¦ Mueve el joystick derecho ¦ Mova o direcional direito ¦ Beweg den rechten Stick ¦ Bougez le stick droit ¦ Sağ çubuğu hareket ettir ¦ 推动右摇杆 ¦ 右スティックを動かそう ¦ 오른쪽 스틱을 움직이세요
Двигайте левый джойстик ¦ Move the left joystick ¦ Mueve el joystick izquierdo ¦ Mova o direcional esquerdo ¦ Beweg den linken Stick ¦ Bougez le stick gauche ¦ Sol çubuğu hareket ettir ¦ 推动左摇杆 ¦ 左スティックを動かそう ¦ 왼쪽 스틱을 움직이세요
Гость пожаловал. Угости его! ¦ We have a guest. Serve him! ¦ Tenemos visita. ¡Atiéndela! ¦ Temos visita. Sirva bem! ¦ Wir haben Besuch. Bewirte ihn! ¦ Un invité ! Sers-le bien ! ¦ Misafir geldi. Ağırla onu! ¦ 来客人了，好好招待！ ¦ お客さんだ。もてなしてやれ！ ¦ 손님이 왔군. 대접해 줘!
Тяните правый джойстик в сторону зомби ¦ Pull the right joystick toward the zombie ¦ Mueve el joystick derecho hacia el zombi ¦ Puxe o direcional direito na direção do zumbi ¦ Zieh den rechten Stick zum Zombie ¦ Poussez le stick droit vers le zombie ¦ Sağ çubuğu zombiye doğru çek ¦ 把右摇杆推向僵尸 ¦ 右スティックをゾンビの方へ倒そう ¦ 오른쪽 스틱을 좀비 쪽으로 미세요
Тяните левый джойстик в сторону зомби ¦ Pull the left joystick toward the zombie ¦ Mueve el joystick izquierdo hacia el zombi ¦ Puxe o direcional esquerdo na direção do zumbi ¦ Zieh den linken Stick zum Zombie ¦ Poussez le stick gauche vers le zombie ¦ Sol çubuğu zombiye doğru çek ¦ 把左摇杆推向僵尸 ¦ 左スティックをゾンビの方へ倒そう ¦ 왼쪽 스틱을 좀비 쪽으로 미세요
Подпусти поближе и бей! ¦ Let him get close, then whack! ¦ ¡Deja que se acerque y dale! ¦ Deixe chegar perto e bata! ¦ Lass ihn ran und dann drauf! ¦ Laisse-le venir et cogne ! ¦ Yaklaşsın, sonra vur! ¦ 等它靠近，揍它！ ¦ 引きつけて、ぶっ叩け！ ¦ 가까이 오면 때려!
Когда зомби рядом, нажмите красную кнопку ¦ When the zombie is near, press the red button ¦ Cuando el zombi esté cerca, pulsa el botón rojo ¦ Com o zumbi perto, aperte o botão vermelho ¦ Ist der Zombie nah, drück den roten Knopf ¦ Quand le zombie est près, appuyez sur le bouton rouge ¦ Zombi yaklaşınca kırmızı düğmeye bas ¦ 僵尸靠近时按红色按钮 ¦ ゾンビが近づいたら赤いボタンを押そう ¦ 좀비가 가까우면 빨간 버튼을 누르세요
Когда зомби рядом, нажмите {0} или правую кнопку мыши ¦ When the zombie is near, press {0} or the right mouse button ¦ Cuando el zombi esté cerca, pulsa {0} o el botón derecho ¦ Com o zumbi perto, aperte {0} ou o botão direito ¦ Ist der Zombie nah, drück {0} oder die rechte Maustaste ¦ Quand le zombie est près, appuyez sur {0} ou le clic droit ¦ Zombi yaklaşınca {0} ya da sağ fare tuşuna bas ¦ 僵尸靠近时按{0}或鼠标右键 ¦ ゾンビが近づいたら{0}か右クリック ¦ 좀비가 가까우면 {0} 또는 마우스 오른쪽 버튼을 누르세요
Сами в карман не прыгнут, собирай! ¦ They won't jump in my pocket. Grab them! ¦ Solas no saltan al bolsillo, ¡recógelas! ¦ Elas não pulam no bolso sozinhas. Pegue! ¦ Von allein hüpfen die nicht in die Tasche. Sammeln! ¦ Elles ne sauteront pas dans ma poche. Ramasse ! ¦ Cebime kendileri atlamaz, topla! ¦ 金币可不会自己跳进口袋，快捡！ ¦ 勝手にポケットには入らんぞ、拾え！ ¦ 저절로 주머니에 안 들어와. 주워!
Пробегите по монетам ¦ Run over the coins ¦ Pasa corriendo sobre las monedas ¦ Passe por cima das moedas ¦ Lauf über die Münzen ¦ Courez sur les pièces ¦ Paraların üzerinden koş ¦ 从金币上跑过去 ¦ コインの上を走ろう ¦ 동전 위로 달려가세요
Ох, спина! Сердечко бы сюда ¦ Ouch, my back! I could use a heart ¦ ¡Ay, mi espalda! Me vendría bien un corazón ¦ Ai, minhas costas! Um coração cairia bem ¦ Au, mein Rücken! Ein Herz wäre jetzt gut ¦ Aïe, mon dos ! Il me faudrait un cœur ¦ Ah, belim! Bir kalp iyi gelirdi ¦ 哎哟，我的腰！来颗爱心就好了 ¦ いてて、腰が！ハートがほしいな ¦ 아이고, 허리야! 하트가 필요해
Трое на одного? Бедные зомби! ¦ Three against one? Poor zombies! ¦ ¿Tres contra uno? ¡Pobres zombis! ¦ Três contra um? Coitados dos zumbis! ¦ Drei gegen einen? Arme Zombies! ¦ Trois contre un ? Pauvres zombies ! ¦ Üçe karşı bir mi? Zavallı zombiler! ¦ 三打一？可怜的僵尸！ ¦ 三対一だと？かわいそうなゾンビだ！ ¦ 셋이서 하나를? 불쌍한 좀비들!
Теперь без подсказок ¦ No hints this time ¦ Ahora sin ayuda ¦ Agora sem dicas ¦ Jetzt ohne Hilfe ¦ Maintenant, sans aide ¦ Şimdi ipucu yok ¦ 这次没有提示 ¦ 今度はヒントなし ¦ 이제 도움말은 없어요
Держи на первое оружие! ¦ Here, for your first weapon! ¦ ¡Toma, para tu primera arma! ¦ Tome, para sua primeira arma! ¦ Hier, für deine erste Waffe! ¦ Tiens, pour ta première arme ! ¦ Al, ilk silahın için! ¦ 拿着，去买第一把武器！ ¦ ほら、最初の武器代だ！ ¦ 받아, 첫 무기 살 돈이야!
Подарок: {0|монета|монет|монеты}. Магазин в главном меню ¦ Gift: {0|coin|coins}. The shop is in the main menu ¦ Regalo: {0|moneda|monedas}. La tienda está en el menú principal ¦ Presente: {0|moeda|moedas}. A loja fica no menu principal ¦ Geschenk: {0|Münze|Münzen}. Der Laden ist im Hauptmenü ¦ Cadeau : {0|pièce|pièces}. La boutique est dans le menu principal ¦ Hediye: {0|para|para}. Mağaza ana menüde ¦ 礼物：{0}金币。商店在主菜单 ¦ プレゼント：{0}コイン。ショップはメインメニューに ¦ 선물: 동전 {0}개. 상점은 메인 메뉴에 있어요
Чую, Спрут пришлёт кого покрупнее… ¦ My gut says Octopus will send someone bigger… ¦ Me huele a que Pulpo mandará a alguien más grande… ¦ Aposto que o Polvo vai mandar alguém maior… ¦ Ich ahne es: Krake schickt bald was Größeres… ¦ Je sens que Poulpe va envoyer plus gros… ¦ İçime doğdu: Ahtapot daha irisini yollayacak… ¦ 我有预感，章鱼会派个更大的来…… ¦ タコのやつ、もっとでかいのを送ってくるぞ… ¦ 문어가 더 큰 놈을 보낼 것 같은데…
Первый босс придёт в {0}-й волне ¦ The first boss comes in wave {0} ¦ El primer jefe llega en la oleada {0} ¦ O primeiro chefe chega na onda {0} ¦ Der erste Boss kommt in Welle {0} ¦ Le premier boss arrive à la vague {0} ¦ İlk patron {0}. dalgada gelir ¦ 第一个首领会在第{0}波出现 ¦ 最初のボスはウェーブ{0}に登場 ¦ 첫 보스는 웨이브 {0}에 나와요
А вот и покрупнее! Гляди под ноги ¦ Here comes the big one! Watch your feet ¦ ¡Aquí viene el grande! Ojo con el suelo ¦ Aí vem o grandão! Olho no chão ¦ Da kommt der Große! Achte auf den Boden ¦ Voilà le gros ! Regarde où tu marches ¦ İşte irisi geldi! Yere dikkat et ¦ 大家伙来了！注意脚下 ¦ でかいのが来たぞ！足元に気をつけろ ¦ 큰 놈이 왔다! 발밑을 조심해
Уходите с красного. После удара босс отдыхает: стреляйте ¦ Get off the red. After a hit the boss rests: shoot ¦ Sal de lo rojo. Tras golpear, el jefe descansa: dispara ¦ Saia do vermelho. Depois do golpe o chefe descansa: atire ¦ Raus aus dem Rot. Nach dem Schlag ruht der Boss: schieß ¦ Quittez le rouge. Après son coup, le boss se repose : tirez ¦ Kırmızıdan çık. Vuruştan sonra patron dinlenir: ateş et ¦ 离开红色区域。首领攻击后会休息，趁机射击 ¦ 赤い印から離れよう。攻撃後のボスは休むので撃とう ¦ 빨간 곳에서 벗어나세요. 공격 뒤 보스가 쉴 때 쏘세요
{0} или стрелки ¦ {0} or arrow keys ¦ {0} o las flechas ¦ {0} ou as setas ¦ {0} oder Pfeiltasten ¦ {0} ou les flèches ¦ {0} ya da ok tuşları ¦ {0}或方向键 ¦ {0}または矢印キー ¦ {0} 또는 방향키
Герой сам стреляет, если зомби рядом. ¦ The hero shoots by themselves when zombies are near. ¦ El héroe dispara solo si hay zombis cerca. ¦ O herói atira sozinho se houver zumbis perto. ¦ Der Held schießt selbst, wenn Zombies nah sind. ¦ Le héros tire seul si des zombies sont près. ¦ Zombi yakındaysa kahraman kendisi ateş eder. ¦ 僵尸靠近时英雄会自动开枪。 ¦ ゾンビが近づくと自動で撃ちます。 ¦ 좀비가 가까우면 자동으로 쏴요.
Наведите мышь на зомби и держите левую кнопку ¦ Point the mouse at a zombie and hold the left button ¦ Apunta a un zombi con el ratón y mantén el botón izquierdo ¦ Aponte o mouse para um zumbi e segure o botão esquerdo ¦ Zeig mit der Maus auf einen Zombie und halte die linke Taste ¦ Pointez un zombie et maintenez le clic gauche ¦ Fareyi zombiye getir ve sol tuşu basılı tut ¦ 用鼠标指向僵尸并按住左键 ¦ マウスをゾンビに合わせて左ボタンを長押し ¦ 마우스를 좀비에 대고 왼쪽 버튼을 누르고 계세요
Соберите монеты ¦ Collect the coins ¦ Recoge las monedas ¦ Colete as moedas ¦ Sammle die Münzen ein ¦ Ramassez les pièces ¦ Paraları topla ¦ 收集金币 ¦ コインを集めよう ¦ 동전을 모으세요
Пробел ¦ Space ¦ Espacio ¦ Espaço ¦ Leertaste ¦ Espace ¦ Boşluk ¦ 空格 ¦ スペース ¦ 스페이스
Подсказка ¦ Tip ¦ Consejo ¦ Dica ¦ Tipp ¦ Astuce ¦ İpucu ¦ 提示 ¦ ヒント ¦ 도움말
В ящике сильное оружие на {0} секунд. Подбегите к нему ¦ The crate holds a strong weapon for {0} seconds. Run to it ¦ La caja trae un arma potente por {0} segundos. Corre hacia ella ¦ A caixa tem uma arma forte por {0} segundos. Corra até ela ¦ In der Kiste steckt eine starke Waffe für {0} Sekunden. Lauf hin ¦ La caisse contient une arme puissante pour {0} secondes. Courez-y ¦ Sandıkta {0} saniyelik güçlü bir silah var. Ona koş ¦ 箱子里有可用{0}秒的强力武器，快跑过去 ¦ 箱には{0}秒間使える強い武器が。駆け寄ろう ¦ 상자에 {0}초 동안 쓸 강한 무기가 있어요. 달려가세요
Красное на земле: сюда придётся удар. Уходите оттуда ¦ Red on the ground marks the next hit. Get out of there ¦ Lo rojo en el suelo marca un golpe. Sal de ahí ¦ Vermelho no chão marca um golpe. Saia daí ¦ Rot am Boden: Hier schlägt es ein. Weg da ¦ Du rouge au sol : un coup va tomber là. Partez ¦ Yerdeki kırmızı, darbenin geleceği yerdir. Oradan çık ¦ 地上的红色表示即将受到攻击，赶快离开 ¦ 地面の赤い印は攻撃の合図。すぐ離れよう ¦ 바닥의 빨간 표시는 공격이 올 자리예요. 피하세요
Подберите сердечко: оно лечит {0} здоровья ¦ Pick up the heart: it restores {0} health ¦ Recoge el corazón: cura {0} de vida ¦ Pegue o coração: ele cura {0} de vida ¦ Nimm das Herz: Es heilt {0} Leben ¦ Ramassez le cœur : il rend {0} points de vie ¦ Kalbi al: {0} can yeniler ¦ 捡起爱心可恢复{0}点生命 ¦ ハートを拾うと体力が{0}回復します ¦ 하트를 주우면 체력이 {0} 회복돼요
После удара вы секунду неуязвимы. Бегите из толпы ¦ After a hit you're safe for a second. Run out of the crowd ¦ Tras un golpe eres invulnerable un segundo. Sal de la multitud ¦ Após um golpe você fica invulnerável por um segundo. Fuja da multidão ¦ Nach einem Treffer bist du eine Sekunde unverwundbar. Raus aus der Menge ¦ Après un coup, vous êtes invulnérable une seconde. Fuyez la foule ¦ Darbeden sonra bir saniye hasar almazsın. Kalabalıktan kaç ¦ 受击后有一秒无敌，趁机冲出尸群 ¦ 攻撃を受けた後1秒間は無敵。群れから逃げよう ¦ 맞은 뒤 1초 동안 무적이에요. 무리에서 빠져나오세요
Бегайте по кругу: зомби соберутся в кучу, и попадать станет легче ¦ Run in circles: zombies bunch up and get easier to hit ¦ Corre en círculos: los zombis se juntan y es más fácil acertar ¦ Corra em círculos: os zumbis se juntam e fica mais fácil acertar ¦ Lauf im Kreis: Zombies drängen sich zusammen und sind leichter zu treffen ¦ Courez en rond : les zombies se regroupent et sont plus faciles à toucher ¦ Daire çizerek koş: zombiler toplanır, vurmak kolaylaşır ¦ 绕圈跑：僵尸会聚成一堆，更容易打中 ¦ 円を描いて走るとゾンビが固まり、当てやすくなります ¦ 빙글빙글 달리면 좀비가 뭉쳐서 맞히기 쉬워요
Герой перезаряжает оружие сам. Удар вблизи в это время работает ¦ The hero reloads automatically. You can still strike up close meanwhile ¦ El héroe recarga solo. Mientras tanto puedes golpear de cerca ¦ O herói recarrega sozinho. Enquanto isso, você pode golpear de perto ¦ Der Held lädt selbst nach. Nahkampf geht dabei trotzdem ¦ Le héros recharge tout seul. Vous pouvez frapper de près pendant ce temps ¦ Kahraman şarjörü kendisi değiştirir. Bu sırada yakın vuruş yapabilirsin ¦ 英雄会自动换弹，期间仍可近战 ¦ リロードは自動です。その間も近接攻撃は使えます ¦ 재장전은 자동이에요. 그동안에도 근접 공격을 할 수 있어요
== Бой
Победа! ¦ Victory! ¦ ¡Victoria! ¦ Vitória! ¦ Sieg! ¦ Victoire ! ¦ Zafer! ¦ 胜利！ ¦ 勝利！ ¦ 승리!
{0} повержена ¦ {0} defeated ¦ {0}: derrotada ¦ {0}: derrotada ¦ {0} besiegt ¦ {0} : vaincue ¦ {0} yenildi ¦ 已击败{0} ¦ {0}を撃破 ¦ {0} 처치
{0} повержен ¦ {0} defeated ¦ {0}: derrotado ¦ {0}: derrotado ¦ {0} besiegt ¦ {0} : vaincu ¦ {0} yenildi ¦ 已击败{0} ¦ {0}を撃破 ¦ {0} 처치
Летит ящик с оружием ¦ Weapon crate incoming ¦ Llega una caja de armas ¦ Caixa de armas a caminho ¦ Waffenkiste im Anflug ¦ Une caisse d'armes arrive ¦ Silah sandığı geliyor ¦ 武器空投来了 ¦ 武器の箱が降ってくる ¦ 무기 상자가 내려와요
Подбегите к жёлтому кругу ¦ Run to the yellow circle ¦ Corre al círculo amarillo ¦ Corra até o círculo amarelo ¦ Lauf zum gelben Kreis ¦ Courez au cercle jaune ¦ Sarı daireye koş ¦ 跑向黄圈 ¦ 黄色い円へ走ろう ¦ 노란 원으로 달려가세요
Время вышло ¦ Time's up ¦ Se acabó el tiempo ¦ Acabou o tempo ¦ Zeit abgelaufen ¦ Temps écoulé ¦ Süre doldu ¦ 时间到 ¦ 時間切れ ¦ 시간 종료
Снова ваше оружие: {0} ¦ Back to your weapon: {0} ¦ Vuelves a tu arma: {0} ¦ De volta à sua arma: {0} ¦ Wieder deine Waffe: {0} ¦ Votre arme revient : {0} ¦ Yine kendi silahın: {0} ¦ 换回你的武器：{0} ¦ 自分の武器に戻ります：{0} ¦ 원래 무기로 돌아왔어요: {0}
У вас {0} секунд ¦ You have {0} seconds ¦ Tienes {0} segundos ¦ Você tem {0} segundos ¦ Du hast {0} Sekunden ¦ Vous avez {0} secondes ¦ {0} saniyen var ¦ 你有{0}秒 ¦ 残り{0}秒 ¦ {0}초 동안 사용해요
Открыта новая карта ¦ New map unlocked ¦ Nuevo mapa abierto ¦ Novo mapa aberto ¦ Neue Karte freigeschaltet ¦ Nouvelle carte ouverte ¦ Yeni harita açıldı ¦ 新地图已解锁 ¦ 新しいマップを開放 ¦ 새 지도가 열렸어요
Волна отбита ¦ Wave cleared ¦ Oleada superada ¦ Onda vencida ¦ Welle überstanden ¦ Vague repoussée ¦ Dalga püskürtüldü ¦ 击退一波 ¦ ウェーブ撃退 ¦ 웨이브를 막아냈어요
Здоровье +{0} ¦ Health +{0} ¦ Vida +{0} ¦ Vida +{0} ¦ Leben +{0} ¦ Vie +{0} ¦ Can +{0} ¦ 生命 +{0} ¦ 体力 +{0} ¦ 체력 +{0}
Волна {0} ¦ Wave {0} ¦ Oleada {0} ¦ Onda {0} ¦ Welle {0} ¦ Vague {0} ¦ Dalga {0} ¦ 第{0}波 ¦ ウェーブ {0} ¦ 웨이브 {0}
Приближается босс ¦ A boss is coming ¦ Se acerca un jefe ¦ Um chefe se aproxima ¦ Ein Boss naht ¦ Un boss approche ¦ Bir patron yaklaşıyor ¦ 首领来袭 ¦ ボスが接近中 ¦ 보스가 다가와요
Перезарядка ¦ Reloading ¦ Recargando ¦ Recarregando ¦ Lädt nach ¦ Recharge ¦ Şarjör değişiyor ¦ 换弹中 ¦ リロード中 ¦ 재장전 중
, ещё {0} с ¦ , {0} s left ¦ , quedan {0} s ¦ , restam {0} s ¦ , noch {0} s ¦ , encore {0} s ¦ , {0} sn kaldı ¦ ，剩余{0}秒 ¦ 、残り{0}秒 ¦ , {0}초 남음
Серия {0} ¦ Streak {0} ¦ Racha {0} ¦ Série {0} ¦ Serie {0} ¦ Série {0} ¦ Seri {0} ¦ 连杀 {0} ¦ 連続 {0} ¦ 연속 {0}
включён ¦ on ¦ activado ¦ ligada ¦ an ¦ activée ¦ açık ¦ 开启 ¦ オン ¦ 켜짐
выключен ¦ off ¦ desactivado ¦ desligada ¦ aus ¦ désactivée ¦ kapalı ¦ 关闭 ¦ オフ ¦ 꺼짐
== Карты и итоги боя
Рекорд: волна {0} ¦ Best: wave {0} ¦ Récord: oleada {0} ¦ Recorde: onda {0} ¦ Rekord: Welle {0} ¦ Record : vague {0} ¦ Rekor: dalga {0} ¦ 纪录：第{0}波 ¦ 最高：ウェーブ{0} ¦ 최고: 웨이브 {0}
Ещё не играли ¦ Not played yet ¦ Aún sin jugar ¦ Ainda não jogado ¦ Noch nicht gespielt ¦ Pas encore jouée ¦ Henüz oynanmadı ¦ 尚未游玩 ¦ 未プレイ ¦ 아직 안 해봄
Отбейте {0} волн за один бой {1} ¦ Survive {0} waves in one run {1} ¦ Supera {0} oleadas en una partida {1} ¦ Sobreviva a {0} ondas em uma partida {1} ¦ Überstehe {0} Wellen in einem Kampf {1} ¦ Repoussez {0} vagues en un combat {1} ¦ {1} tek savaşta {0} dalga püskürt ¦ {1}一局击退{0}波 ¦ {1}1回のバトル中に{0}ウェーブ撃退 ¦ {1} 한 판에 웨이브 {0}개 막기
Сложность {0} ¦ Difficulty {0} ¦ Dificultad {0} ¦ Dificuldade {0} ¦ Schwierigkeit {0} ¦ Difficulté {0} ¦ Zorluk {0} ¦ 强度 {0} ¦ 難易度 {0} ¦ 난이도 {0}
Лучший бой: {0} из {1} ¦ Best run: {0} of {1} ¦ Mejor partida: {0} de {1} ¦ Melhor partida: {0} de {1} ¦ Bester Kampf: {0} von {1} ¦ Meilleur combat : {0} sur {1} ¦ En iyi savaş: {0} / {1} ¦ 最佳一局：{0}/{1} ¦ ベスト：{0}/{1} ¦ 최고 기록: {0}/{1}
Сначала откройте ту карту ¦ Unlock that map first ¦ Primero abre ese mapa ¦ Abra aquele mapa primeiro ¦ Schalte erst jene Karte frei ¦ Ouvrez d'abord cette carte ¦ Önce o haritayı aç ¦ 请先解锁那张地图 ¦ 先にそのマップを開放しよう ¦ 먼저 그 지도를 여세요
Новый рекорд! ¦ New record! ¦ ¡Nuevo récord! ¦ Novo recorde! ¦ Neuer Rekord! ¦ Nouveau record ! ¦ Yeni rekor! ¦ 新纪录！ ¦ 新記録！ ¦ 신기록!
Рекорд: {0} ¦ Record: {0} ¦ Récord: {0} ¦ Recorde: {0} ¦ Rekord: {0} ¦ Record : {0} ¦ Rekor: {0} ¦ 纪录：{0} ¦ 最高記録：{0} ¦ 최고 기록: {0}
Рекорд {0} ¦ Record {0} ¦ Récord {0} ¦ Recorde {0} ¦ Rekord {0} ¦ Record {0} ¦ Rekor {0} ¦ 纪录 {0} ¦ 最高記録 {0} ¦ 최고 기록 {0}
этот бой на {0}-м месте ¦ this run ranks #{0} ¦ esta partida: puesto {0} ¦ esta partida: {0}º lugar ¦ dieser Kampf: Platz {0} ¦ ce combat : place {0} ¦ bu savaş {0}. sırada ¦ 本局排名第{0} ¦ 今回は{0}位 ¦ 이번 전투는 {0}위
волна ¦ wave ¦ oleada ¦ onda ¦ Welle ¦ vague ¦ dalga ¦ 波数 ¦ ウェーブ ¦ 웨이브
врагов ¦ kills ¦ bajas ¦ abates ¦ Gegner ¦ ennemis ¦ düşman ¦ 击败 ¦ 撃破 ¦ 처치
вблизи ¦ melee ¦ de cerca ¦ de perto ¦ nah ¦ mêlée ¦ yakın ¦ 近战 ¦ 近接 ¦ 근접
монет ¦ coins ¦ monedas ¦ moedas ¦ Münzen ¦ pièces ¦ para ¦ 金币 ¦ コイン ¦ 동전
босс ¦ boss ¦ jefe ¦ chefe ¦ Boss ¦ boss ¦ patron ¦ 首领 ¦ ボス ¦ 보스
босса ¦ bosses ¦ jefes ¦ chefes ¦ Bosse ¦ boss ¦ patron ¦ 首领 ¦ ボス ¦ 보스
боссов ¦ bosses ¦ jefes ¦ chefes ¦ Bosse ¦ boss ¦ patron ¦ 首领 ¦ ボス ¦ 보스
время ¦ time ¦ tiempo ¦ tempo ¦ Zeit ¦ temps ¦ süre ¦ 时间 ¦ 時間 ¦ 시간
Последний удар: {0}. ¦ Final blow: {0}. ¦ Último golpe: {0}. ¦ Golpe final: {0}. ¦ Letzter Treffer: {0}. ¦ Coup fatal : {0}. ¦ Son darbe: {0}. ¦ 最后一击：{0}。 ¦ 最後の一撃：{0}。 ¦ 마지막 공격: {0}.
Открыта новая карта: {0} ¦ New map unlocked: {0} ¦ Nuevo mapa abierto: {0} ¦ Novo mapa aberto: {0} ¦ Neue Karte freigeschaltet: {0} ¦ Nouvelle carte ouverte : {0} ¦ Yeni harita açıldı: {0} ¦ 新地图已解锁：{0} ¦ 新しいマップを開放：{0} ¦ 새 지도가 열렸어요: {0}
Лучшее оружие за монеты уже у вас ¦ You own the best weapon coins can buy ¦ Ya tienes la mejor arma por monedas ¦ Você já tem a melhor arma por moedas ¦ Du hast schon die beste Waffe für Münzen ¦ Vous avez déjà la meilleure arme à pièces ¦ Parayla alınan en iyi silah zaten sende ¦ 你已拥有金币能买到的最强武器 ¦ コインで買える最強の武器を入手済み ¦ 동전으로 살 수 있는 최고의 무기를 이미 가졌어요
Монет хватает на новое оружие: {0} ¦ You can afford a new weapon: {0} ¦ Te alcanza para un arma nueva: {0} ¦ Dá para comprar uma arma nova: {0} ¦ Genug Münzen für eine neue Waffe: {0} ¦ De quoi acheter une nouvelle arme : {0} ¦ Yeni silaha paran yetiyor: {0} ¦ 金币足够购买新武器：{0} ¦ 新しい武器が買えます：{0} ¦ 새 무기를 살 수 있어요: {0}
До оружия «{0}» осталось монет: {1} ¦ Coins left until {0}: {1} ¦ Monedas que faltan para {0}: {1} ¦ Moedas que faltam para {0}: {1} ¦ Münzen bis {0}: {1} ¦ Pièces manquantes pour {0} : {1} ¦ {0} için gereken para: {1} ¦ 距离购买{0}还差金币：{1} ¦ {0}まであとコイン{1}枚 ¦ {0}까지 남은 동전: {1}
== Выход из боя
Выйти из боя? ¦ Leave the battle? ¦ ¿Salir del combate? ¦ Sair da batalha? ¦ Kampf verlassen? ¦ Quitter le combat ? ¦ Savaştan çıkılsın mı? ¦ 要离开战斗吗？ ¦ 戦いをやめますか？ ¦ 전투에서 나갈까요?
Начать бой заново? ¦ Restart the battle? ¦ ¿Reiniciar el combate? ¦ Reiniciar a batalha? ¦ Kampf neu starten? ¦ Relancer le combat ? ¦ Savaş baştan başlasın mı? ¦ 要重新开始战斗吗？ ¦ 戦いを最初からやり直しますか？ ¦ 전투를 다시 시작할까요?
Прогресс этого боя не сохранится. Монеты засчитаются, только если доиграть до гибели героя. ¦ This battle's progress will not be saved. Coins only count if you play until your hero falls. ¦ El progreso de este combate no se guardará. Las monedas solo cuentan si juegas hasta que caiga tu héroe. ¦ O progresso desta batalha não será salvo. As moedas só contam se você jogar até o herói cair. ¦ Der Fortschritt dieses Kampfes wird nicht gespeichert. Münzen zählen nur, wenn du spielst, bis dein Held fällt. ¦ La progression de ce combat ne sera pas gardée. Les pièces ne comptent que si vous jouez jusqu'à la chute du héros. ¦ Bu savaştaki ilerleme kaydedilmez. Paralar yalnızca kahraman düşene kadar oynarsan sayılır. ¦ 本场战斗的进度不会保存。只有战斗到英雄倒下，金币才会计入。 ¦ この戦いの進み具合は保存されません。コインはヒーローが倒れるまで戦うと手に入ります。 ¦ 이번 전투의 진행은 저장되지 않아요. 동전은 영웅이 쓰러질 때까지 싸워야 받을 수 있어요.
Пропадут монеты: {0} ¦ Coins you will lose: {0} ¦ Monedas que perderás: {0} ¦ Moedas que você perderá: {0} ¦ Münzen, die verloren gehen: {0} ¦ Pièces perdues : {0} ¦ Kaybedilecek para: {0} ¦ 将失去金币：{0} ¦ 失うコイン：{0} ¦ 잃게 될 동전: {0}
Успехи в заданиях и открытые карты останутся. ¦ Task progress and unlocked maps are kept. ¦ El avance de las misiones y los mapas abiertos se conservan. ¦ O avanço nas missões e os mapas abertos continuam. ¦ Aufgabenfortschritt und freigeschaltete Karten bleiben. ¦ L'avancée des missions et les cartes ouvertes restent. ¦ Görev ilerlemesi ve açılan haritalar kalır. ¦ 任务进度和已解锁的地图会保留。 ¦ ミッションの進み具合と開放したマップは残ります。 ¦ 임무 진행과 열린 지도는 그대로 남아요.
Остаться в бою ¦ Keep fighting ¦ Seguir luchando ¦ Continuar lutando ¦ Weiterkämpfen ¦ Rester au combat ¦ Savaşta kal ¦ 继续战斗 ¦ 戦いを続ける ¦ 계속 싸우기
Всё равно выйти ¦ Leave anyway ¦ Salir igualmente ¦ Sair mesmo assim ¦ Trotzdem verlassen ¦ Quitter quand même ¦ Yine de çık ¦ 仍要离开 ¦ それでもやめる ¦ 그래도 나가기
Всё равно начать ¦ Restart anyway ¦ Reiniciar igualmente ¦ Reiniciar mesmo assim ¦ Trotzdem neu starten ¦ Relancer quand même ¦ Yine de başlat ¦ 仍要重来 ¦ それでもやり直す ¦ 그래도 다시 시작
Монеты за бой ¦ Battle coins ¦ Monedas del combate ¦ Moedas da batalha ¦ Münzen aus dem Kampf ¦ Pièces de combat ¦ Savaş paraları ¦ 战斗金币 ¦ 戦いのコイン ¦ 전투 동전
Небольшое, но важное изменение. ¦ A small but important change. ¦ Un cambio pequeño, pero importante. ¦ Uma mudança pequena, mas importante. ¦ Eine kleine, aber wichtige Änderung. ¦ Un petit changement, mais important. ¦ Küçük ama önemli bir değişiklik. ¦ 一个小而重要的改动。 ¦ 小さくても大切な変更です。 ¦ 작지만 중요한 변화예요.
Монеты за бой попадают в кошелёк, когда герой погибает. ¦ Battle coins go to your wallet when your hero falls. ¦ Las monedas del combate van a tu bolsa cuando cae tu héroe. ¦ As moedas da batalha vão para a carteira quando o herói cai. ¦ Münzen aus dem Kampf landen im Beutel, wenn dein Held fällt. ¦ Les pièces du combat vont dans votre bourse quand le héros tombe. ¦ Savaş paraları, kahraman düşünce cüzdana geçer. ¦ 英雄倒下时，战斗金币会存入钱包。 ¦ 戦いのコインは、ヒーローが倒れたときに財布に入ります。 ¦ 전투 동전은 영웅이 쓰러질 때 지갑에 들어와요.
Если выйти из боя раньше, игра предупредит, что его монеты пропадут. ¦ If you leave a battle early, the game warns you that its coins will be lost. ¦ Si sales antes del combate, el juego avisa de que perderás sus monedas. ¦ Se você sair antes da batalha acabar, o jogo avisa que as moedas serão perdidas. ¦ Verlässt du einen Kampf früher, warnt dich das Spiel, dass seine Münzen verloren gehen. ¦ Si vous quittez un combat trop tôt, le jeu prévient que ses pièces seront perdues. ¦ Savaştan erken çıkarsan oyun, paraların kaybolacağı konusunda uyarır. ¦ 如果提前离开战斗，游戏会提醒你金币将会丢失。 ¦ 途中で戦いをやめるときは、コインを失うことをゲームが知らせます。 ¦ 전투에서 일찍 나가면 동전을 잃는다고 게임이 알려 줘요.
В бою видно, сколько зомби уже засчитано по заданию. ¦ In battle you can see how many zombies already count towards a task. ¦ En combate se ve cuántos zombis ya cuentan para la misión. ¦ Na batalha dá para ver quantos zumbis já contam para a missão. ¦ Im Kampf siehst du, wie viele Zombies schon für die Aufgabe zählen. ¦ Au combat, on voit combien de zombies comptent déjà pour la mission. ¦ Savaşta görev için kaç zombinin sayıldığı görünür. ¦ 战斗中可以看到任务已计入多少僵尸。 ¦ 戦闘中に、ミッションで数えたゾンビの数が見えます。 ¦ 전투 중에 임무에 반영된 좀비 수가 보여요.
Взрывуны, которые взорвались сами, теперь засчитываются в заданиях. ¦ Exploders that blow themselves up now count towards tasks. ¦ Los Reventones que explotan solos ahora cuentan en las misiones. ¦ Explosivos que explodem sozinhos agora contam nas missões. ¦ Sprenger, die sich selbst sprengen, zählen jetzt für Aufgaben. ¦ Les Exploseurs qui explosent tout seuls comptent désormais dans les missions. ¦ Kendi kendine patlayan Patlayıcılar artık görevlerde sayılıyor. ¦ 自己爆炸的自爆者现在也会计入任务。 ¦ 自分で爆発したボマーもミッションに数えられるようになりました。 ¦ 스스로 폭발한 자폭병도 이제 임무에 반영돼요.
== Почта
Почта ¦ Mail ¦ Correo ¦ Correio ¦ Post ¦ Courrier ¦ Posta ¦ 邮件 ¦ メール ¦ 우편
Почта, новых писем: {0} ¦ Mail, new letters: {0} ¦ Correo, cartas nuevas: {0} ¦ Correio, cartas novas: {0} ¦ Post, neue Briefe: {0} ¦ Courrier, nouvelles lettres : {0} ¦ Posta, yeni mektup: {0} ¦ 邮件，新信件：{0} ¦ メール、新着：{0} ¦ 우편, 새 편지: {0}
Писем пока нет ¦ No letters yet ¦ Aún no hay cartas ¦ Ainda não há cartas ¦ Noch keine Briefe ¦ Pas encore de lettres ¦ Henüz mektup yok ¦ 暂无信件 ¦ まだ手紙はありません ¦ 아직 편지가 없어요
Подарок ¦ Gift ¦ Regalo ¦ Presente ¦ Geschenk ¦ Cadeau ¦ Hediye ¦ 礼物 ¦ プレゼント ¦ 선물
Срок вышел ¦ Expired ¦ Caducado ¦ Expirou ¦ Abgelaufen ¦ Expiré ¦ Süresi doldu ¦ 已过期 ¦ 期限切れ ¦ 기간 만료
Что нового ¦ What's new ¦ Novedades ¦ Novidades ¦ Neu dabei ¦ Nouveautés ¦ Yenilikler ¦ 新内容 ¦ 新しい内容 ¦ 새로운 소식
Что исправили ¦ What we fixed ¦ Qué hemos arreglado ¦ O que corrigimos ¦ Was wir behoben haben ¦ Ce qui est corrigé ¦ Düzeltilenler ¦ 修复内容 ¦ 修正した点 ¦ 고친 점
Ваш смотритель Тихон ¦ Yours, Tikhon the Keeper ¦ Tu farero, Tijon ¦ Seu faroleiro, Tikhon ¦ Dein Wärter Tichon ¦ Votre gardien, Tikhon ¦ Fenerciniz Tihon ¦ 你的守塔人季洪 ¦ 灯台守チーホンより ¦ 등대지기 티혼 드림
Большое обновление ¦ Big update ¦ Gran actualización ¦ Grande atualização ¦ Großes Update ¦ Grande mise à jour ¦ Büyük güncelleme ¦ 重大更新 ¦ 大型アップデート ¦ 대규모 업데이트
Теперь я буду писать вам сюда о каждом обновлении. ¦ From now on I will write to you here about every update. ¦ A partir de ahora te escribiré aquí sobre cada actualización. ¦ A partir de agora vou escrever aqui sobre cada atualização. ¦ Ab jetzt schreibe ich dir hier zu jedem Update. ¦ Désormais, je vous écrirai ici à chaque mise à jour. ¦ Bundan sonra her güncellemeyi size buradan yazacağım. ¦ 从现在起，每次更新我都会在这里写信告诉你。 ¦ これからは、アップデートのたびにここへ手紙を書きます。 ¦ 이제 업데이트가 있을 때마다 여기로 편지를 보낼게요.
Начало истории: Капитан Спрут крадёт огонь маяка. ¦ The story begins: Captain Octopus steals the lighthouse fire. ¦ Empieza la historia: el Capitán Pulpo roba el fuego del faro. ¦ A história começa: o Capitão Polvo rouba o fogo do farol. ¦ Die Geschichte beginnt: Kapitän Krake stiehlt das Feuer des Leuchtturms. ¦ L'histoire commence : le Capitaine Poulpe vole le feu du phare. ¦ Hikâye başlıyor: Kaptan Ahtapot fenerin ateşini çalıyor. ¦ 故事开始了：章鱼船长偷走了灯塔的火。 ¦ 物語の始まり：タコ船長が灯台の火を盗みます。 ¦ 이야기의 시작: 문어 선장이 등대의 불을 훔쳐요.
Новое обучение с подсказками для первого боя. ¦ New training with hints for your first battle. ¦ Nuevo entrenamiento con consejos para tu primer combate. ¦ Novo treino com dicas para a primeira batalha. ¦ Neues Training mit Tipps für den ersten Kampf. ¦ Nouvel entraînement avec des conseils pour le premier combat. ¦ İlk savaş için ipuçlarıyla yeni eğitim. ¦ 全新教学，为第一场战斗提供提示。 ¦ 初めての戦いに役立つヒント付きの新しい練習。 ¦ 첫 전투를 위한 도움말이 담긴 새로운 훈련.
Чем дальше карта, тем крепче враги и тем больше монет. ¦ The further the map, the tougher the enemies and the more coins you get. ¦ Cuanto más lejos el mapa, más duros los enemigos y más monedas. ¦ Quanto mais longe o mapa, mais fortes os inimigos e mais moedas. ¦ Je weiter die Karte, desto zäher die Gegner und desto mehr Münzen. ¦ Plus la carte est loin, plus les ennemis sont coriaces et plus il y a de pièces. ¦ Harita ilerledikçe düşmanlar güçlenir, paralar artar. ¦ 地图越靠后，敌人越强，金币也越多。 ¦ 先のマップほど敵が強くなり、コインも増えます。 ¦ 뒤쪽 맵일수록 적이 강해지고 동전도 많아져요.
Сердечки и монеты обведены, их легче заметить в бою. ¦ Hearts and coins are outlined, so they are easier to spot in battle. ¦ Los corazones y las monedas tienen contorno y se ven mejor en combate. ¦ Corações e moedas têm contorno e são mais fáceis de ver na batalha. ¦ Herzen und Münzen haben einen Umriss und sind im Kampf besser zu sehen. ¦ Les cœurs et les pièces ont un contour et se voient mieux au combat. ¦ Kalpler ve paralar çerçeveli, savaşta daha kolay fark edilir. ¦ 爱心和金币加了描边，战斗中更容易看到。 ¦ ハートとコインに縁取りが付き、戦闘中に見つけやすくなりました。 ¦ 하트와 동전에 테두리가 생겨 전투 중에 더 잘 보여요.
Кнопки меню больше не перекрывают друг друга на низких экранах телефонов. ¦ Menu buttons no longer overlap on short phone screens. ¦ Los botones del menú ya no se solapan en pantallas de móvil bajas. ¦ Os botões do menu não se sobrepõem mais em telas baixas de celular. ¦ Menütasten überlappen sich auf niedrigen Handybildschirmen nicht mehr. ¦ Les boutons du menu ne se chevauchent plus sur les écrans de téléphone peu hauts. ¦ Menü düğmeleri alçak telefon ekranlarında artık üst üste binmiyor. ¦ 在较矮的手机屏幕上，菜单按钮不再重叠。 ¦ 縦の短いスマホ画面でメニューのボタンが重ならなくなりました。 ¦ 세로가 짧은 휴대폰 화면에서 메뉴 버튼이 더는 겹치지 않아요.
Зомби в главном меню больше не дёргаются. ¦ Zombies in the main menu no longer jerk around. ¦ Los zombis del menú principal ya no dan tirones. ¦ Os zumbis do menu principal não tremem mais. ¦ Zombies im Hauptmenü ruckeln nicht mehr. ¦ Les zombies du menu principal ne bougent plus par à-coups. ¦ Ana menüdeki zombiler artık titremiyor. ¦ 主菜单里的僵尸不再抽动。 ¦ メインメニューのゾンビがカクカク動かなくなりました。 ¦ 메인 메뉴의 좀비가 더는 덜컥거리지 않아요.
`;
