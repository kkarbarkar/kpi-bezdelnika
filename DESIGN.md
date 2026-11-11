---
version: alpha
name: KPI бездельника — Lavender Office
description: >-
  Серьёзный корпоративный дашборд для абсурдных метрик. Светлый фон, пастельные
  плитки, пилюли и лавандовый акцент; стиль по reference.png без лишних функций образца.
colors:
  # Бренд и действия
  primary: "#6A4FE0"            # Lavender Purple — ссылки, фокус, текст на лаванде
  primary-soft: "#EFEAFE"
  on-primary: "#FFFFFF"
  accent: "#FED64D"             # Sunny Yellow — одно главное действие на экране
  on-accent: "#1F2123"
  ink: "#1F2123"                # Graphite — кнопка +1, заголовки
  on-ink: "#FFFFFF"
  destructive: "#D92D20"        # «Ликвидировать», «Сбросить»
  on-destructive: "#FFFFFF"
  # Поверхности и текст
  neutral: "#F6F6F6"            # фон страницы
  surface: "#FFFFFF"            # карточки, окна, кнопка −1
  surface-muted: "#F1F1F1"      # поля ввода, трек шкалы на белом
  on-surface: "#111111"
  on-surface-muted: "#646464"   # минимум для вторичного текста (5.9:1 на белом)
  border: "#E9E9E9"
  # Пастельные плитки метрик — по кругу, как плитки отчёта в образце
  tile-blue: "#F2FAFE"
  tile-cream: "#FEF8E8"
  tile-green: "#EAF5D6"
  tile-pink: "#FDEEF5"
  gauge-track: "#1F212314"      # графит 8% — трек шкалы на любой плитке
  gauge-ok-from: "#957CF6"      # дуга ok: лаванда →
  gauge-ok-to: "#F28CC0"        # → розовый
  gauge-warning-from: "#FED64D" # дуга warning: жёлтый →
  gauge-warning-to: "#F5A524"   # → оранжевый (danger — сплошной коралл level-danger)
  # Уровни расхода лимита
  level-ok: "#957CF6"
  level-ok-soft: "#EFEAFE"
  on-level-ok-soft: "#5B3FD6"
  level-warning: "#F5A524"
  level-warning-soft: "#FFF3D6"
  on-level-warning-soft: "#8A5A00"
  level-danger: "#EB7560"
  level-danger-soft: "#FFECEC"
  on-level-danger-soft: "#B42318"
  tile-danger: "#FFE3DA"        # фон карточки при Over budget (заменяет пастель целиком)
  # График
  chart-idle: "#EBE8FB"
  chart-active: "#957CF6"
  # Пустое состояние
  hero-from: "#7558E8"          # образец #A18AFB → #7E63EE затемнён: белый текст ≥ 4.5:1
  hero-to: "#5B3FD6"
  on-hero: "#FFFFFF"
typography:
  display:
    fontFamily: Rubik
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.01em
  display-sm:
    fontFamily: Rubik
    fontSize: 26px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Onest
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Onest
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  title-md:
    fontFamily: Onest
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.3
  metric-value:
    fontFamily: Onest
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.1
    fontFeature: "'tnum'"
  body-lg:
    fontFamily: Onest
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: Onest
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: Onest
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1
  label-md:
    fontFamily: Onest
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1
  caption:
    fontFamily: Onest
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
    fontFeature: "'tnum'"
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  card-padding: 16px
  card-gap: 12px
  dialog-padding: 28px
  grid-gap: 20px
  column-gap: 24px
  aside-width: 360px
  two-column-breakpoint: 1024px
  page-max-width: 1200px
  page-margin-mobile: 16px
  page-margin-desktop: 32px
rounded:
  sm: 8px
  md: 12px
  lg: 20px
  xl: 28px
  full: 9999px
components:
  page:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-lg}"
  header-title:
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-lg}"
  header-emoji:
    size: 40px
  status-badge-ok:
    backgroundColor: "{colors.level-ok-soft}"
    textColor: "{colors.on-level-ok-soft}"
    rounded: "{rounded.full}"
    typography: "{typography.label-md}"
    padding: 12px
  status-badge-warning:
    backgroundColor: "{colors.level-warning-soft}"
    textColor: "{colors.on-level-warning-soft}"
  status-badge-danger:
    backgroundColor: "{colors.level-danger-soft}"
    textColor: "{colors.on-level-danger-soft}"
  metric-card:
    backgroundColor: "{colors.tile-blue}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
  metric-card-cream:
    backgroundColor: "{colors.tile-cream}"
  metric-card-green:
    backgroundColor: "{colors.tile-green}"
  metric-card-pink:
    backgroundColor: "{colors.tile-pink}"
  metric-card-danger:
    backgroundColor: "{colors.tile-danger}"
    borderColor: "{colors.level-danger}"
    borderWidth: 2px
  metric-title:
    typography: "{typography.title-md}"
  metric-count:
    typography: "{typography.metric-value}"
  gauge:
    width: 140px
    height: 77px
    strokeWidth: 12px
    trackColor: "{colors.gauge-track}"
    rounded: "{rounded.full}"
  gauge-ok:
    fillFrom: "{colors.gauge-ok-from}"
    fillTo: "{colors.gauge-ok-to}"
  gauge-warning:
    fillFrom: "{colors.gauge-warning-from}"
    fillTo: "{colors.gauge-warning-to}"
  gauge-danger:
    fillColor: "{colors.level-danger}"
  gauge-zero-dot:
    size: 12px
    rounded: "{rounded.full}"
  usage-badge-ok:
    backgroundColor: "{colors.level-ok-soft}"
    textColor: "{colors.on-level-ok-soft}"
    rounded: "{rounded.full}"
    typography: "{typography.label-md}"
    padding: 10px
  usage-badge-warning:
    backgroundColor: "{colors.level-warning-soft}"
    textColor: "{colors.on-level-warning-soft}"
  usage-badge-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-level-danger-soft}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.full}"
    height: 44px
    padding: 20px
    typography: "{typography.label-lg}"
  button-primary-hover:
    backgroundColor: "#F5CB3A"
  button-increment:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.full}"
    height: 44px
    typography: "{typography.label-lg}"
  button-increment-hover:
    backgroundColor: "#34373A"
  button-decrement:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: 1px
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
    height: 44px
    typography: "{typography.label-lg}"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "{colors.on-destructive}"
    rounded: "{rounded.full}"
    height: 44px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.full}"
    height: 44px
  button-link:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-md}"
  button-icon:
    size: 40px
    rounded: "{rounded.full}"
    textColor: "{colors.on-surface-muted}"
  input:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 14px
  input-error:
    borderColor: "{colors.destructive}"
    textColor: "{colors.on-level-danger-soft}"
  weekly-report:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
    width: "{spacing.aside-width}"
  chart-bar:
    backgroundColor: "{colors.chart-idle}"
    rounded: "{rounded.full}"
    width: 28px
    height: 160px
  chart-bar-today:
    backgroundColor: "{colors.chart-active}"
  chart-value:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.caption}"
  chart-value-today:
    textColor: "{colors.primary}"
  empty-hero:
    backgroundColor: "{colors.hero-to}"
    textColor: "{colors.on-hero}"
    rounded: "{rounded.xl}"
    padding: 40px
  empty-hero-title:
    typography: "{typography.display}"
  empty-hero-emoji:
    size: 96px
  metric-icon:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    size: 40px
  metric-icon-emoji:
    size: 24px
  mascot:
    size: 140px
  promo-card:
    backgroundColor: "{colors.hero-to}"
    textColor: "{colors.on-hero}"
    rounded: "{rounded.xl}"
    padding: "{spacing.xl}"
  promo-card-title:
    typography: "{typography.display-sm}"
  dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.dialog-padding}"
  dialog-title:
    typography: "{typography.headline-md}"
---

# DESIGN.md — KPI бездельника

Целевая дизайн-система этапа «DESIGN.md и стиль по reference.png». Формат — [DESIGN.md spec (alpha)](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md): токены во front matter нормативны, проза объясняет, как их применять. Функции и тексты задаёт [PRD.md](PRD.md); этот файл задаёт только внешний вид.

## Overview

**Lavender Office** — «очень серьёзный» корпоративный дашборд, который выглядит дружелюбно и мягко. Юмор держится на контрасте: деловые формулировки («80% Used», «Over budget», «Ликвидировать KPI») в уютной пастельной оболочке. Интерфейс просторный, светлый, без резких линий: белые и пастельные плитки на светло-сером фоне, крупные полужирные числа, пилюли вместо прямоугольников.

Источник стиля — `reference.png` (дашборд FlavorFit). Из образца берём: светлый фон, пастельные плитки отчёта, полукруглые шкалы, график из скруглённых столбцов, жёлтую главную кнопку, графитовые пилюли, лавандовый акцент, фиолетовую промо-карточку, 3D-персонажей. **Не берём:** фиолетовый фон презентации, окно браузера, меню разделов, поиск, расписание, список покупок, карточку рецепта, приветствие с аватаром, наклон и «парящие» тени.

Персонажи образца заменены 3D-эмодзи **Microsoft Fluent Emoji 3D** (лицензия MIT, © Microsoft Corporation): 🥱 «Yawning Face» в шапке, 😴 «Sleeping Face» в пустом состоянии, большой ленивец 🦥 «Sloth» — маскот, выглядывающий из-за колонки Weekly report (как кукуруза в образце), и иконки метрик в белых кругах (как иконки в плитках образца). Файлы PNG хранятся локально в `public/emoji/`, внешних запросов нет. Источник: [github.com/microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) — `assets/<Name>/3D/<name>_3d.png` для Yawning face, Sleeping face, Sloth, Ice, Face exhaling, Brick, Alarm clock, Mobile phone, Pushpin; лицензия MIT, Copyright (c) Microsoft Corporation.

## Colors

Палитра — светлая нейтральная основа, лавандовый бренд, один жёлтый акцент и четыре пастели для плиток.

- **Light Fog (`neutral` #F6F6F6):** фон страницы. Всё содержимое лежит на нём в белых или пастельных плитках.
- **Paper White (`surface` #FFFFFF):** Weekly report, окна, кнопка −1, плашка Over budget.
- **Graphite (`ink` #1F2123):** кнопка +1 и основной цвет заголовков; почти чёрный, мягче чистого чёрного.
- **Sunny Yellow (`accent` #FED64D):** только одно главное действие на экране — «+ Новая метрика» (или «Назначить первый KPI» в пустом состоянии). Модальное окно считается отдельным экраном: в нём главное действие («Утвердить») тоже жёлтое. Текст на жёлтом — графитовый (13.4:1).
- **Lavender Purple (`primary` #6A4FE0):** ссылки, кольцо фокуса, число сегодняшнего дня на графике. Светлая лаванда образца `#957CF6` (`level-ok`, `chart-active`) используется только для графики — белый текст на ней не проходит AA (3.2:1).
- **Пастельные плитки:** голубой `tile-blue` #F2FAFE, кремовый `tile-cream` #FEF8E8, зелёный `tile-green` #EAF5D6, розовый `tile-pink` #FDEEF5 — сняты с плиток Water / Weight / BPM / Calories образца.
- **Уровни расхода лимита:** ok — лавандовый `level-ok` #957CF6, warning — янтарный `level-warning` #F5A524, danger — коралловый `level-danger` #EB7560. Для текста плашек — тёмные пары `on-level-*-soft` на светлых `level-*-soft` (все ≥ 4.5:1).
- **Destructive (#D92D20):** кнопки «Ликвидировать» и «Сбросить» в окнах подтверждения (белый текст 4.8:1).
- **Hero Gradient (`hero-from` #7558E8 → `hero-to` #5B3FD6):** фон пустого состояния и промо-карточки под Weekly report, по диагонали сверху-слева вниз-вправо. Это затемнённый вариант промо-карточки образца (#A18AFB → #7E63EE): на оригинале белый текст даёт 2.8–4.3:1, на затемнённом — 4.9–6.7:1.

- **Градиенты дуги шкалы:** ok — лаванда → розовый (`gauge-ok-from` #957CF6 → `gauge-ok-to` #F28CC0), warning — жёлтый → оранжевый (`gauge-warning-from` #FED64D → `gauge-warning-to` #F5A524), danger — сплошной коралл `level-danger`. Градиент идёт вдоль дуги слева направо, как у Weight в образце.

### Правило цвета карточек метрик

1. **Пастель — по кругу, по позиции метрики в списке:** 1-я — голубая, 2-я — кремовая, 3-я — зелёная, 4-я — розовая, 5-я снова голубая и т. д. Пастель ничего не означает, это только ритм сетки. После удаления метрики цвета следующих карточек сдвигаются — это допустимо.
2. **Уровень расхода показывают плашка и шкала**, не фон: ok / warning — цвет дуги шкалы и плашки `XX% Used`.
3. **Over budget перекрашивает карточку целиком:** фон `tile-danger` #FFE3DA вместо пастели, рамка 2 px `level-danger`, дуга шкалы `level-danger`, плашка «Over budget · XX%» — белая с тёмно-красным текстом. Рамка обязательна: она отличает danger от розовой пастели `tile-pink`.
4. Когда счётчик опускается обратно до лимита, карточка возвращается к своей пастели.

## Typography

Шрифты подключаются локально через npm, без запросов к Google Fonts; оба поддерживают кириллицу.

- **Onest** (`@fontsource-variable/onest`, вариативный 100–900) — весь интерфейс: заголовки, текст, кнопки, числа. Геометрический гротеск, близкий к шрифту образца, но с кириллицей.
- **Rubik ExtraBold Italic** (`@fontsource/rubik`, начертание 800 italic, подмножества latin + cyrillic) — только дисплейные заголовки: `display` в пустом состоянии и `display-sm` в промо-карточке, как «Got a Recipe That Rocks?» в образце. Курсив задаётся в CSS (`font-style: italic`), в токенах спецификации его нет.
- Числа счётчиков и графика — табличные цифры (`tnum`), чтобы не прыгали при +1.
- На одном экране — не больше трёх начертаний Onest: 400, 600, 700.

| Токен | Где |
|---|---|
| `headline-lg` 32/700 | «KPI бездельника» в шапке (на мобильных — 26 px) |
| `headline-md` 20/600 | «KPI на сегодня», «Weekly report», заголовки окон |
| `title-md` 16/600 | название метрики на карточке |
| `metric-value` 28/700 | «8» в «8 / 10» (« / 10» — `body-lg`, `on-surface-muted`) |
| `body-lg` 16/400 | «Сегодня: N действий», описание пустого состояния |
| `body-md` 14/400 | подзаголовок шапки, ссылки, тексты ошибок |
| `label-lg` 15/600 | кнопки |
| `label-md` 13/600 | плашки уровня и статуса |
| `caption` 12/400 | дни недели и числа над столбцами графика (сегодня — 700) |
| `display` 32/800 italic | «KPI не назначены» в пустом состоянии |
| `display-sm` 26/800 italic | заголовок промо-карточки «Перевыполняете план по безделью?» |

## Layout

Сетка на 4-пиксельной шкале (`xs` 4 … `2xl` 32). Максимальная ширина страницы — 1200 px, поля — 16 px на мобильных и 32 px от 1024 px.

**Порядок блоков** (по PRD): шапка → «KPI на сегодня» → Weekly report → подвал со ссылкой «Сбросить данные».

- **От 1024 px — две колонки**, как в образце: слева секция «KPI на сегодня» (заголовок с кнопкой «+ Новая метрика» и сетка карточек), справа колонка шириной 360 px: Weekly report, под ним промо-карточка (промежуток 20 px), над правым верхним краем Weekly report выглядывает ленивец. Расстояние между колонками — 24 px. Колонки выровнены по верху; правая колонка не «прилипает» при прокрутке.
- **До 1024 px — одна колонка:** Weekly report и промо-карточка под сеткой карточек на всю ширину; ленивец скрыт (иначе он наезжает на карточки над графиком).
- **Шапка** — на фоне страницы, без карточки (как приветствие в образце): слева заголовок с 🥱 и подзаголовок, справа дата; ниже строка «Сегодня: N действий · Status: [плашка]».
- **Сетка карточек:** `repeat(auto-fill, minmax(230px, 1fr))`, промежуток 20 px. Карточка компактная: внутренний отступ 16 px, промежуток между блоками 12 px.
- **Карточка метрики сверху вниз:** иконка-эмодзи в белом круге 40 px, название и × (справа) → полукруглая шкала по центру → плашка `XX% Used` под шкалой по центру → «8 / 10» → кнопки −1 и +1 на всю ширину, по 50%.
- **Подвал** — тонкая линия `border` и ссылка «Сбросить данные» под всеми колонками.

## Elevation & Depth

Дизайн плоский, глубина — тоном, а не тенью:

- страница `neutral` → плитки пастельные или белые, **без рамок и теней**;
- единственная рамка у карточек — 2 px `level-danger` в состоянии Over budget;
- тень есть только у модальных окон: `0 24px 48px -12px rgba(31, 33, 35, 0.18)` и затемнение `rgba(31, 33, 35, 0.45)` под ними;
- наведение на карточку не поднимает её и не добавляет тень.

## Shapes

Язык форм — **мягкие пилюли**:

- карточки, Weekly report, пустое состояние, окна — `rounded.xl` 28 px;
- внутренние области — `rounded.lg` 20 px;
- поля ввода — `rounded.md` 12 px;
- все кнопки, плашки, столбцы графика, концы дуги шкалы — `rounded.full`.

Углы не смешиваются: никаких прямоугольных кнопок рядом со скруглёнными карточками.

## Components

Компоненты — shadcn/ui (стиль new-york) с токенами из этого файла. Цвета задаются CSS-переменными в `src/index.css`.

- **Полукруглая шкала (`gauge`)** — свой SVG-компонент, как Weight / Calories в образце: дуга 180°, 140 × 77 px, толщина 12 px, скруглённые концы. Трек `gauge-track`, заполнение — градиент уровня (ok, warning) или сплошной коралл (danger); заливка от 0 до 100% (при превышении дуга полная и коралловая). При 0 в начале дуги — цветная точка 12 px цвета начала градиента ok, чтобы шкала не выглядела пустой. Плашка `XX% Used` — под шкалой по центру. Доступность: `role="progressbar"`, `aria-valuenow` / `aria-valuemin` / `aria-valuemax`, `aria-label` с названием метрики. Анимация заполнения — 200 мс, отключается при `prefers-reduced-motion`.
- **Кнопки:**
  - `button-increment` (+1) — графитовая пилюля, высота 44;
  - `button-decrement` (−1) — белая пилюля с рамкой 1 px `border`; неактивная при 0 — прозрачность 60% (остальные кнопки — 40%);
  - `button-primary` («+ Новая метрика», «Утвердить», «Назначить первый KPI») — жёлтая пилюля;
  - `button-destructive` («Ликвидировать», «Сбросить») — красная пилюля;
  - `button-secondary` («Отмена») — белая с рамкой `border`;
  - `button-link` («Сбросить данные», «Вернуть стартовый набор») — серый текст с подчёркиванием;
  - `button-icon` (×) — круг 40 × 40, иконка lucide `X`, при наведении фон `surface` 70%.
- **Плашки:** `status-badge-*` (статус дня в шапке) и `usage-badge-*` (расход на карточке) — пилюли `label-md`, текст всегда словами: «80% Used», «Over budget · 134%».
- **Weekly report:** белая карточка; столбцы-пилюли шириной 28 px в области высотой 160 px; прошлые дни — `chart-idle`, сегодня — `chart-active`. Числа над столбцами — `caption`, сегодня — `primary` и 700. Подписи дней — `caption`, `on-surface-muted`, «сегодня» — `on-surface`, 600. Без данных за неделю — текст «Отчётность за неделю отсутствует.» по центру.
- **Пустое состояние (`empty-hero`):** градиент `hero-from` → `hero-to`, по центру 😴 96 px, заголовок «KPI не назначены» шрифтом `display` (белый, курсив), описание белым 90%, жёлтая кнопка «Назначить первый KPI» и белая ссылка «Вернуть стартовый набор».
- **Окна (Dialog, AlertDialog):** белые, `rounded.xl`, отступ 28, заголовок `headline-md`, кнопки-пилюли справа (на мобильных — на всю ширину, основная сверху).
- **Поля ввода:** фон `surface-muted`, без рамки, `rounded.md`, высота 44; при ошибке — рамка 1.5 px `destructive` и текст ошибки под полем (`body-md`, `on-level-danger-soft`).
- **Фокус:** у всех интерактивных элементов кольцо 3 px `primary` с прозрачностью 40% и отступом 2 px; не убирать.
- **Иконки:** lucide, контурные, 20 px, цвет `on-surface-muted`.
- **3D-эмодзи:** `<img alt="" aria-hidden="true">` из `public/emoji/`; 🥱 40 px в шапке справа от заголовка, 😴 96 px в пустом состоянии.
- **Иконка метрики (`metric-icon`):** белый круг 40 px слева от названия, внутри эмодзи 24 px. Стартовые метрики: «Открыла холодильник» — 🧊, «Вздохнула» — 😮‍💨, «Посмотрела в стену» — 🧱, «Ещё 5 минут» — ⏰, «Проверила телефон без причины» — 📱; свои метрики — 📌. Иконка выбирается по `id` метрики, в данных не хранится.
- **Маскот (`mascot`):** ленивец 🦥 140 px выглядывает из-за правого верхнего края Weekly report (нижняя часть скрыта за карточкой). Только от 1024 px, только декор: `aria-hidden`, не перехватывает клики (`pointer-events: none`).
- **Промо-карточка (`promo-card`):** под Weekly report, градиент `hero-from` → `hero-to`, заголовок «Перевыполняете план по безделью?» шрифтом `display-sm` (белый, курсив), подпись «Отдел KPI гордится вами» белым 90%. Без кнопок и ссылок — декор, не функция. Показывается только когда есть хотя бы одна метрика: в пустом состоянии промо противоречит «KPI не назначены» и дублирует фиолетовый блок.

## Do's and Don'ts

- **Do:** жёлтый `accent` — только для одного главного действия на экране.
- **Do:** уровень расхода всегда подписан словами (плашка «XX% Used» / «Over budget · XX%»), а не только цветом дуги или фона.
- **Do:** Over budget — всегда три признака сразу: коралловый фон, рамка 2 px, плашка с текстом.
- **Do:** контраст текста не ниже 4.5:1 (WCAG AA). Графика, которая сама по себе несёт смысл, — не ниже 3:1 к фону (WCAG 1.4.11). Дуга шкалы и столбцы графика под это правило не попадают и сохраняют цвета образца: смысл шкалы дублирует текст плашки «XX% Used», высоту столбца — число над ним. Если такой дубль исчезает — графику нужно затемнить до 3:1.
- **Do:** уважать `prefers-reduced-motion` — без анимации шкал и окон.
- **Do:** сохранять тексты и корпоративные английские вставки из PRD.
- **Don't:** переносить из образца поиск, расписание, список покупок, карточку рецепта, меню разделов, приветствие с аватаром, уведомления.
- **Don't:** заливать фиолетовым всю страницу — это фон презентации образца, а не приложения.
- **Don't:** использовать градиенты где-либо, кроме пустого состояния, промо-карточки и дуги шкалы.
- **Don't:** давать карточкам тени, наклон или «парение»; тень — только у окон.
- **Don't:** использовать `#8C8C8C` для текста и белый текст на `#957CF6` — оба не проходят AA.
- **Don't:** придавать смысл пастели плиток (голубая ≠ «хорошо», розовая ≠ «плохо»).
- **Do:** эмодзи — только иконки метрик (в белом круге), маскот-ленивец, 🥱 в шапке и 😴 в пустом состоянии; всегда `aria-hidden="true"` и `alt=""`.
- **Don't:** ставить эмодзи внутрь кнопок, в текст и плашки, использовать их как единственный носитель смысла; не добавлять новые эмодзи-украшения сверх перечисленных.
- **Don't:** смешивать прямые и скруглённые углы, добавлять тёмную тему и новые chart-библиотеки без согласования.
