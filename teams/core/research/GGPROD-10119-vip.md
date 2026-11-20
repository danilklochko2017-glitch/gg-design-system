# GGPROD-10119 — дослідження VIP-дашбордів

Задача: [GGPROD-10119](https://ggbet.atlassian.net/browse/GGPROD-10119) «VIP-дашборд» (епік GGBET-6971). Ескізи — Figma `8a0Bjtsbu6tWIuzVFdtm4Y`, `6178:4952` («Concept 3 — big personalization»).
Кешбек — [GGPROD-13422](https://ggbet.atlassian.net/browse/GGPROD-13422) (UPD 28.09.2026), макети Promo-pages `WqQNSaS98gdBgY6WwfrFWb` `16363:74505` / `16431:215722`.
Дата: 17.11.2026. Більшість даних про конкурентів — з оглядів і довідок, а не з живих продуктів; перед фінальними рішеннями варто звірити в самих продуктах.

## Що в нас

Блоки з Jira й ескізу: персональний менеджер (A), динамічний кешбек (B, лише BET; на UA немає), поточний і наступний рівень з перевагами (C), матриця рівнів (D), заклик до дії (E). Рівні статичні (без живого прогресу), динамічний лише кешбек: % за день циклу 2 / 3.5 / 5 / 6.5 / 8 / 9 / 10, клейм раз на тиждень — 100% накопиченого, далі нарахування з понеділка; не забрав — автоматично в неділю.

## Конкуренти коротко

| Продукт | Рівні | Наступний рівень | Кешбек / rakeback | Менеджер | Не-VIP бачить |
| --- | --- | --- | --- | --- | --- |
| Stake | 5 або 15+ (джерела розходяться) | за оборотом | % росте з рівнем, без «claim now»-екрана | хост з Platinum IV, Telegram-канал / email; багато самозванців | запрошення |
| Rollbit | Bronze → Vibranium | ранг, оборот і «до наступного» в профілі | 5% кожні 30 хв + календар бустів | «персональніша» підтримка на топі | дашборд нагород |
| Roobet | приховані | немає | Roowards: 30 хв / день / тиждень / місяць, нагороди згорають | email, за запрошенням | лише Roowards |
| BC.Game | 8 × ~140 підрівнів | багато мікрокроків | з ~VIP 14 | на топі | сторінка програми |
| Duelbits | — | — | 4 «Bits» з окремими Claim, згорають після скидання | для топу | увесь екран Bits |
| bet365 | 5 (покер-клуб) | Status Points за місяць | через Coins, без таймера | — | так |
| Parimatch | 3 за запрошенням або 23 авто | за оборотом | щотижня від 2% | на топі | нижні рівні |
| Betano | 2 (лише казино) | монети в акаунті | milestones | — | так |

Висновки:
- Механіка «накопичуй → забери сам» поширена (Rollbit, Roobet, Duelbits), але подається через тиск: «Claim before they expire», згоряння, клейми кожні 30 хв. Саму механіку беремо, тиск — ні.
- Менеджер у Stake — лише через канал у кабінеті: публічний номер «менеджера» породжує самозванців.
- Parimatch в Україні під санкціями з 2023 — UA-референсом не беремо.

## Інші галузі

- **Marriott Bonvoy** — переваги наростають: кожен рівень «усе з попереднього + …».
- **Starbucks Rewards** (3 рівні, 2026) — точний залишок до наступного рівня; витрата балів не знижує статус (окремі лічильники).
- **Sephora Beauty Insider** — офіційна сторінка скромна, матриці роблять треті сторони: порівняльної таблиці бракує.
- **Delta Medallion** — «Choice Benefits» (гравець обирає приз) — на майбутнє, не MVP.
- **Revolut** — матриця «Plans at a glance»: рівні — колонки, переваги — рядки.

## Рекомендації для нашого дизайну

1. **A. Менеджер.** Telegram — головна дія (дослідження VIP 2024: 18 проти 1–2 за інші), Viber і WhatsApp — поруч. Номер у ескізі показано — лишаємо (рішення користувача: «як у Figma»), але підписуємо як спільну VIP-лінію, не особистий номер, і посилання лише з кабінету.
2. **B. Кешбек — за логікою GGPROD-13422, а не ескізу.** Ескіз ще з «You earned (75%)» / «Get 75% cashback»; тепер — сума накопиченого, % сьогодні й шкала 7 днів (2 → 10%), «Claim» без підтвердження → тост «Success!», після клейму — «0 UAH · New charges will start next week», кнопка недоступна.
3. **B. Без тиску.** Ні таймерів до неділі, ні червоного, ні «встигніть». Автоклейм у неділю — перевага: «Не заберете — зарахуємо в неділю самі».
4. **B. Шкала днів** — дискретна драбинка з 7 сегментів, сьогодні підсвічено; поруч «Today: 6.5%» і «Sunday: 10%». Показувати в грошах лише накопичене — прогноз на неділю залежить від гри, його не обіцяємо.
5. **B. UA і BET до запуску** — блоку немає взагалі (не disabled-заглушка); менеджер займає ширину.
6. **B. Нуль за тиждень** — «0.00 UAH» нейтрально, без закликів «догравати» (loss-chasing).
7. **C. Наступний рівень без псевдопрогресу.** Ескіз: «Spent $30 000 more on your games to reach Gold» — статичне число допустиме, але без смуги й відсотків; дія — «Upgrade to Gold» веде на гру / депозит (E), а не обіцяє апгрейд.
8. **D. Матриця** — конкретні числа в кожній картці, бейджі Reached / Active / Locked (ескіз); поточний рівень — виділено.
9. **D. Mobile** — рівні вкладками або горизонтальною каруселлю карток (не таблицею з горизонтальним скролом).
10. **E. Одна дія.** Баланс < 100 UAH — «Deposit» (зелена finance), інакше — «Play» у розділ за PGT. Дві кнопки одночасно не ставимо.
11. **Статус у меню й шапці** — бейдж рівня біля імені й пункт «VIP club» у меню кабінету.
12. **Відповідальна гра** — поруч із кешбеком і CTA не використовувати таймери, дефіцит, приховані умови; умови кешбеку — у підказці «i» (тексти з макета GGPROD-13422).

## Доповнення: інші iGaming-продукти й український ринок

| Продукт | Рівні | Менеджер | Модель | Що варте уваги |
| --- | --- | --- | --- | --- |
| Gamdom | 24 рівні в 8 тирах | верхні | rakeback + кешбек, 3 окремі Claim | дрібні рівні — близький прогрес, але три кнопки клейму плутають |
| Shuffle | ~10 (джерела розходяться) | з Sapphire | XP → rakeback | менеджер — статус, а не ранній перк |
| Thunderpick | Bronze+ / Silver+ / Gold+ | — | gift cards + кіберспортивні перки | boosted odds, квитки на турніри — близько до аудиторії GGBET |
| Cloudbet | 8 + Blue Diamond | верхні | rakeback 10 → 25% | прозорі тири, «no rollover» |
| 1xBet | 8 (Copper → VIP) | VIP | кешбек драбинкою | останній рівень якісно інший, а не «+2%» |
| Vavada | 6–7 | з Platinum | кешбек 5 → 10% раз на місяць | пороги відіграшу видно |
| GGPoker | Fish Buffet → Ocean Rewards (2026) | — | rakeback до 80% | незабрані нагороди зараховуються автоматично |
| Caesars / Hard Rock / DraftKings | 4–6 + рівень за запрошенням | з Diamond | дві шкали: статус і витрати | DraftKings — кейс ProPublica: запрошення у VIP після великого програшу |
| LeoVegas, BitStarz | закриті | усім VIP | за запрошенням | непрозорість — низька довіра, слабкий тизер |

**Україна.**
- З 1.04.2025 регулятор — PlayCity (замість КРАІЛ); Pin-Up позбавили ліцензії у 2025.
- Правила відповідальної гри забороняють бонуси, прямо чи опосередковано залежні від програшу гравця. Наша формула кешбеку `(ставки − виграші − бонусні трансфери) × %` — по суті від програшу, тож відсутність кешбеку на UA (вимога Jira) має регуляторну причину. На BET — інша ліцензія, але формулювання варто звірити з юристами.
- UA-оператори: Favbet пішов у гейміфікацію (FAVCOIN, місії, магазин призів), Cosmolot / BETKING / VBet публічно показують лише депозитні бонуси. Окремий VIP-кабінет на UA-ринку майже не зайнятий.

## Доповнення: CS2-кейси, loot boxes і reward tracks

| Продукт | Рівні | Прогрес | Нагорода | Клейм |
| --- | --- | --- | --- | --- |
| CSGORoll (довідка оператора) | ранги, Ascension | XP bar | ключі за rank-up, щоденний кейс (Picklock) | вручну |
| Hellcase | 100 рівнів / 4 тири | progress bar | щоденні кейси за рівнем | доступні автоматично |
| Key-Drop | числові рівні | progress bar | щоденний кейс + денна гонка топ-25 | вручну; кейс закрито депозитом на високому рівні — скарги |
| CSGOEmpire | VIP-тири (Rust → Diamond) | бейдж рангу | щоденний кейс за тиром | щодня |
| Clash.gg | рівні 5 / 10 / 20… | прогрес на головній | кейс + rakeback | вручну |
| CSGO500 / DatDrop / Skin.Club | 9 тирів / L1–L10 / місії | бейдж | rakeback, lossback | сторінка нагород |
| Genshin (HoYoLab) | календар 7 днів | рядок днів | 7-й день — найбільша нагорода | клік по дню; make-up cards для пропущених |
| Battle pass (Unity, LoL) | 30–100 тирів | лінійний трек | нагорода за тир | locked → claimable → owned |

Офіційні довідки є лише в CSGORoll; решта — огляди, цифри перевірити в самих продуктах. Бельгія й Нідерланди визнали платні loot boxes азартною грою (Valve вимкнула відкриття кейсів у цих країнах) — лексика «кейсів», «майже ніж» і таймерів для регульованого бренду ризикова.

**Що беремо:**
- **Шкала кешбеку як 7 днів у рядку** (Genshin): кожен день зі своїм %, минулі заповнені, сьогодні підсвічено, 7-й (10%) — найбільший. Підтверджує рекомендацію 4.
- **Три чіткі стани клейму** з battle pass: накопичується → можна забрати → забрано (owned, без повторної дії). У нас: «Claim» активна → після клейму «0.00 UAH · New charges will start next week» і недоступна.
- **Рівні як трек з 4 вузлів** (Bronze → Platinum): reached / active / locked — так і в ескізі; на mobile — горизонтальна стрічка карток.
- **Перевірка менеджера** (BC.Game «Verify your host»): посилання на менеджера — лише з кабінету; у майбутньому — підказка, як переконатися, що пише справжній менеджер.
- **Кіберспортивні перки** (Thunderpick) — можлива відмінність GGBET у матриці (boosted odds, квитки на мейджори) — пропозиція продукту, не для прототипу.

**Чого уникаємо:** таймерів зі зворотним відліком і «згорить»; кількох кнопок клейму; нагород, закритих депозитом; прогнозу «буде Y UAH до неділі» (залежить від гри, обіцяти не можемо); «майже рідкісний скін»-тизерів; VIP-офферів після програшу.

**Нові рекомендації:**
13. **B.** Автоклейм — підписом «Not claimed by Sunday? We'll credit it automatically», без відліку часу.
14. **B.** Після клейму — тост «Success!» і посилання, куди зараховано (реальний баланс).
15. **E.** Кешбек доступний, а баланс < 100 UAH — головна дія все одно одна («Deposit»); про кешбек нагадує сам блок вище.
16. **Загальне.** Не показувати VIP-банер «наступний рівень» і заклик до гри одразу після великого програшу — правило для продукту (тригери показу), у прототипі — нотаткою.

## Візуал: чому перша версія «плоска» і як роблять інші (18.11.2026)

Перша збірка повторює ескіз 6178:4952: сірі панелі `Panel`, однакові плитки, профіль-картка згори — виглядає як ще одна сторінка налаштувань кабінету, а не «клуб». Рівень гравця — головне на сторінці — показано маленьким бейджем.

Референси (Dribbble; живі сторінки Stake, Rollbit та ін. браузер не відкриває):
- **Bang Studio — VIP Program: Web Casino**: героїчний блок з великою 3D-емблемою рівня (корона в кристалі), поруч — «Your current level: Silver» і прогрес-бар до Gold з іконками обох рівнів; нижче — вкладки рівнів (Bronze … Diamond) з підрівнями Silver 1/2/3 і переліком переваг вибраного.
- **Piplz — CrazyBet VIP Club**: банер-герой на всю ширину в кольорі бренду з емблемою; «як це працює» трьома кроками; доріжка рівнів (вузли Bronze → Silver → Gold з лінією між ними) поруч із прогресом; картки рівнів з емблемами й галочками переваг; маскот.
- **Flatstudio — BoxBet VIP Program**: темна сторінка з одним теплим акцентом (жовтий); «Your VIP progress» — картка профілю з прогресом і очками; картки рівнів — персонаж-маскот, що «вдягається» дорожче з рівнем (No level → Silver → Gold).
- **Yaroslav Isakov — Rakeback rain**: кешбек як подія — таймер, сума великим акцентним шрифтом, одна яскрава кнопка, персонаж.
- Поза iGaming: Revolut (Standard → Metal → Ultra — статус передає матеріал картки), статусні картки авіаліній (колір рівня на всю картку), battle pass (горизонтальна доріжка винагород, поточний вузол світиться, наступні — приглушені).

Спільні прийоми:
1. **Рівень — герой сторінки.** Велика емблема рівня (ілюстрація) і колір рівня на тлі героя; профіль гравця — дрібно або в шапці, не окремою карткою.
2. **Прогрес — одна велика річ.** Смуга чи кільце «до Gold — 50 000 UAH» прямо в герої, з емблемами поточного й наступного рівня по краях.
3. **Колір рівня як матеріал.** Bronze / Silver / Gold / Platinum — свій відтінок (тонований градієнт згори вниз до тла), як металеві картки банків і статусні картки авіаліній.
4. **Рівні — доріжка, а не таблиця.** Горизонтальний трек з вузлами-емблемами: пройдені — яскраві, поточний — підсвічений, майбутні — приглушені з замком. Переваги вибраного вузла — під треком.
5. **Кешбек — подія, а не таблиця.** Сума великим шрифтом, одна яскрава дія, святковий стан після «Claim» (ілюстрація монет), денна ставка — графікою (кільце / сходинки), не підписом.
6. **Переваги — ілюстровані.** Іконка-ілюстрація замість гліфа; переваги наступного рівня — тьмяні з «Unlock at Gold» (видно, чого бракує).
7. **Менеджер — людина.** Фото чи ілюстрований портрет, «Online», контакти — чіпами. Без фото краще ілюстрація, ніж іконка-силует.
8. **Маскот / персонаж** (CrazyBet, BoxBet, Panda) — додає «клубу» характер; для GGBET — радше емблеми, ніж маскот.

Чого не брати (див. «Темні патерни» вище): таймери-тиск на кешбек, конфеті за програш, «ще трохи — і Gold» як заклик ставити. Святковість — лише на отримання вигоди, не на ставку.

Що це означає для бібліотеки (токени лише з теми):
- Тоновані градієнти вже є: `effects.gradient.*` (bottom-sheet-gradient: betting, casino, avatar, frame, bonuses-for-real — акцент 20% → тло). Кольорів рівнів (bronze/silver/gold/platinum) у токенах немає — їх має дати дизайнер у «🧩 Components», інакше беремо найближчі з наявних (bonuses-for-real ≈ gold, frame ≈ platinum).
- Емблем рівнів і ілюстрацій переваг у бібліотеці немає — це ассети від дизайнера/ілюстратора (`src/assets/vip/*`), до того — плейсхолдери.
- Нові частини (герой рівня, доріжка рівнів, картка кешбеку-події) — окремі молекули з історіями, коли з'явиться макет.

## Джерела

- Stake: [insider-gaming.com](https://insider-gaming.com/stake-com/vip), [strafe.com](https://www.strafe.com/esports-betting/reviews/stake/vip-levels/), [thespike.gg — Telegram](https://www.thespike.gg/reviews/stake-us/telegram) (довідка Stake intercom — 404)
- Rollbit: [thespike.gg](https://www.thespike.gg/reviews/rollbit/vip), [tech-insider.org](https://tech-insider.org/crypto-casino/platforms/rollbit-review/), [ccn.com](https://www.ccn.com/rollbit-com-review/)
- Roobet: [thegamehaus.com](https://thegamehaus.com/igaming/reviews/roobet/vip/), [strafe.com](https://www.strafe.com/esports-betting/reviews/roobet/rewards/), [sportsgambler.com](https://www.sportsgambler.com/review/roobet/vip/)
- BC.Game: [bitcoin.com](https://www.bitcoin.com/gambling/guides/bonuses-and-promotions/bcgame-vip-loyalty-benefits/), [win.gg](https://win.gg/reviews/bc-game/vip/)
- Duelbits: [довідка Duelbits](https://intercom.help/duelbits-help/en/articles/12547694-rakeback-bits-at-duelbits), [coin360.com](https://coin360.com/review/duelbits)
- bet365: [pokernews.com](https://www.pokernews.com/news/promotions/2021/10/bet365-loyalty-club-breakdown-40100.htm)
- Parimatch: [casino.org — санкції](https://www.casino.org/news/exclusive-how-parimatch-vip-players-were-moved-after-ukraines-2023-sanctions/), [casino.org — огляд](https://www.casino.org/reviews/parimatchwin-casino/)
- Betano: [gambling.com](https://www.gambling.com/br/estrategia/clube-betano-programa-fidelidade)
- Marriott: [upgradedpoints.com](https://upgradedpoints.com/travel/hotels/marriott-elite-status-benefits/), [princeoftravel.com](https://princeoftravel.com/blog/marriott-bonvoy-elite-status-guide-to-qualifying-and-privileges/)
- Starbucks: [about.starbucks.com](https://about.starbucks.com/press/2026/starbucks-unveils-reimagined-loyalty-program-to-deliver-more-meaningful-value-personalization-and-engagement-to-members/), [milesopedia.com](https://milesopedia.com/en/news/starbucks-rewards-new-3-tier-program/)
- Sephora: [thepointsguy.com](https://thepointsguy.com/loyalty-programs/sephora-beauty-insider/), [sephora.com — умови](https://www.sephora.com/about/BITermsAndConditions)
- Delta: [thepointsguy.com](https://thepointsguy.com/guide/what-is-delta-elite-status-worth/), [awardwallet.com](https://awardwallet.com/airlines/delta-skymiles/medallion-status/)
- Revolut: [revolut.com](https://www.revolut.com/en-GB/pricing/), [revoptimize.fr](https://revoptimize.fr/en/comparatif-offres-revolut/)
- Gamdom: [strafe.com](https://www.strafe.com/esports-betting/reviews/gamdom/vip/), [thespike.gg](https://www.thespike.gg/reviews/gamdom/vip), [sportsgambler.com](https://www.sportsgambler.com/review/gamdom/vip/)
- Shuffle: [thespike.gg](https://www.thespike.gg/reviews/shuffle/vip-program), [thegamehaus.com](https://thegamehaus.com/igaming/reviews/shuffle/vip/)
- Thunderpick: [strafe.com](https://www.strafe.com/esports-betting/reviews/thunderpick/gift-card/), [dotesports.com](https://dotesports.com/gambling/news/thunderpick-world-championship-options)
- Cloudbet: [thespike.gg](https://www.thespike.gg/reviews/cloudbet/vip), [deucescracked.com](https://www.deucescracked.com/crypto-gambling/casino/vip-programs)
- BitStarz: [thespike.gg](https://www.thespike.gg/reviews/bitstarz/vip); 1xBet: [standardmedia.co.ke](https://www.standardmedia.co.ke/counties/article/2001494657/feel-chosen-with-the-vip-cashback-program); Vavada, Pin-Up: [sigma.world](https://sigma.world/play/online-casinos/vavada-casino-review/), [sigma.world](https://sigma.world/play/online-casinos/pin-up-casino/)
- GGPoker: [pokernews.com](https://www.pokernews.com/news/2026/01/ggpoker-ocean-rewards-new-loyalty-program-50498.htm), [pokerfuse.com](https://pokerfuse.com/latest-news/2025/12/ggpoker-revamps-loyalty-system-ocean-rewards/)
- Caesars: [caesars.com](https://www.caesars.com/myrewards/sevenstars), [nerdwallet.com](https://www.nerdwallet.com/article/travel/your-guide-to-the-caesars-rewards-program); Hard Rock: [unity.hardrock.com](https://unity.hardrock.com/hard-rock-rewards); DraftKings: [bettingusa.com](https://www.bettingusa.com/draftkings-dynasty/), [propublica.org](https://www.propublica.org/article/draftkings-sports-gambling-problem-vip-fanduel)
- Україна: [altenar.com — PlayCity](https://altenar.com/ru/blog/ukraine-s-regulatory-reset-why-playcity-replaced-krail-and-what-it-signals/), [igamingbusiness.com — обмеження бонусів](https://igamingbusiness.com/ukraine-to-restrict-bonuses-in-new-responsible-gambling-regulations/), [ggbnews.com](https://ggbnews.com/article/ukraine-ukrainian-responsible-gaming-regs-restrict-bonuses), [ua-football.com — Favbet «Прокачай гру»](https://www.ua-football.com/ua/ukrainian/news/1756231082-favbet-zapuskaye-rozdil-prokachay-gru-z-misiyami-favcoin-ta-magazinom-priziv.html), [sport.ua — Cosmolot](https://sport.ua/uk/casino/cosmolot)
- CS2-кейси: [CSGORoll — довідка](https://intercom.help/csgoroll/en/articles/11070038-how-do-daily-free-rewards-work), [prosettings — Hellcase](https://prosettings.net/reviews/hellcase), [csdb.gg — Hellcase](https://csdb.gg/hellcase/review), [csdb.gg — KeyDrop](https://csdb.gg/promo-codes/keydrop), [Trustpilot — KeyDrop](https://uk.trustpilot.com/review/keydrop.com), [blockonomi — CSGOEmpire](https://blockonomi.com/csgoempire-review/), [prosettings — Clash.gg](https://prosettings.net/reviews/clash-gg/), [csdb.gg — DatDrop](https://csdb.gg/datdrop/review), [europeangaming — CSGO500](https://europeangaming.eu/portal/latest-news/2021/10/21/102186/csgo-gambling-csgo500-offers-players-vip-rewards-and-lots-of-exciting-games/)
- Reward tracks: [Unity — Battle Passes](https://docs.unity.com/ja-jp/services/solutions/battle-passes), [LoL wiki — Battle Pass](https://wiki.leagueoflegends.com/en-us/Battle_Pass_XP), [Pocket Tactics — Genshin check-in](https://www.pockettactics.com/genshin-impact/daily-check-in), [BC.Game — Verify your host](https://intercom.help/87-f40cbd/en/articles/10766949-verify-your-host)
- Loot boxes: [PCGamer — Бельгія](https://www.pcgamer.com/belgiums-gambling-commission-rules-against-loot-boxes-in-overwatch-fifa-18-and-csgo/), [Simmons & Simmons — ЄС](https://www.simmons-simmons.com/en/publications/clgm1i0ko0020upv4ipezwfz4/status-of-loot-box-regulations-in-europe-q1-2023)
- Візуал (Dribbble): [Bang Studio — VIP Program: Web Casino](https://dribbble.com/shots/23707957-VIP-Program-Web-Casino), [Piplz — CrazyBet VIP Club](https://dribbble.com/shots/24335610-CrazyBet-Casino-VIP-Club), [Flatstudio — BoxBet VIP Program](https://dribbble.com/shots/27792146-BoxBet-VIP-Program), [Yaroslav Isakov — Rakeback rain](https://dribbble.com/shots/24656667-Casino-Panda-Rakeback-chat-rain), [пошук «casino vip program»](https://dribbble.com/search/casino-vip-program); battle pass — [Game Developer](https://www.gamedeveloper.com/game-platforms/let-s-talk-battle-passes-part-1); Revolut — [тарифи](https://www.revolut.com/en-IE/pricing/)
- Темні патерни в гемблінгу: [deceptive.design](https://www.deceptive.design/articles/dark-patterns-in-online-gambling-a-scoping-review-and-classification-of-deceptive-design-practices), [cms.law](https://cms.law/en/gbr/legal-updates/dark-patterns-in-gambling), [scientificamerican.com](https://www.scientificamerican.com/article/how-sports-betting-apps-use-psychology-to-keep-users-gambling/), [scoping review (PDF)](https://real.mtak.hu/237479/1/2006-article-p99.pdf), [vzbv (PDF)](https://www.vzbv.de/sites/default/files/2025-04/25-03-11_Additional_information_vzbv_manipulative_design_online-games.pdf)
