# Bose — landing page (Vite + Pug + SCSS)

Лабораторна робота 10, **варіант 3: Bose, BEM + CSS `@layer`**. Адаптивний mobile-first лендінг з
макета Figma, без JavaScript і UI-фреймворків. Побудований на інфраструктурі лаби 9.

- **Макет:** https://www.figma.com/design/xIVUXiPZ3hdpEFiIC0qbTL/BOSE-New-Version?node-id=6703-88&p=f&t=FuvfExmdRVPlZnT0-0
- **Шрифт:** Inter (Google Fonts).
- **Демо:** https://shemchukadeliia-spec.github.io/landing-bose/

## Команди

Node.js LTS 20.19+ або 22+, npm.

| Команда           | Призначення                                    |
| ----------------- | ---------------------------------------------- |
| `npm install`     | залежності + git-хуки husky                    |
| `npm run dev`     | dev-сервер Vite (`http://localhost:5173`)      |
| `npm run build`   | продакшн-збірка в `dist/`                      |
| `npm run preview` | перегляд зібраного `dist/`                     |
| `npm run images`  | генерує AVIF/WebP/JPEG з `images-src/` (sharp) |
| `npm run lint`    | Stylelint + Prettier                           |

## Архітектура стилів — BEM + `@layer`

Порядок каскадних шарів оголошено один раз у `src/styles/_layers.scss`:

```scss
@layer reset, base, layout, components, utilities;
```

Каскад порівнює шари **раніше** за специфічність: правило в пізнішому шарі перемагає правило в ранішому
навіть зі слабшим селектором. Кожен partial загортає свій CSS у відповідний `@layer`, тож перемагає не
специфічність селектора, а порядок шарів. У `main.scss` шари підключаються `@use` у тому ж порядку.

```
src/styles/
├── _layers.scss        # порядок шарів
├── abstracts/          # токени, функції, міксини (CSS не генерують)
│   ├── _variables.scss #   кольори, шрифт, брейкпоінти, сітка, hero/header
│   ├── _functions.scss #   rem()
│   └── _mixins.scss    #   mq(), visually-hidden, focus-ring, cols()
├── reset/              # @layer reset — нормалізація
├── base/               # @layer base — :root-токени, типографіка
├── layout/             # @layer layout — container, grid, section, header, footer
├── components/         # @layer components — по одному BEM-блоку на partial
├── utilities/          # @layer utilities — visually-hidden, debug-сітка
└── main.scss           # точка входу
```

Правила: класи за BEM (`block__element--modifier`), **один BEM-блок — один partial**, без ID-селекторів
(чекбокси мають `id` лише для `label[for]`, а стилі чіпляються за клас), без тегових селекторів усередині
блоків, вкладеність ≤ 3, без `!important`.

## Декомпозиція на блоки

| Шар           | Блоки                                                                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout/`     | `container`, `grid`, `section`, `header`, `footer`                                                                                                              |
| `components/` | `logo`, `icon-button`, `burger`, `nav`, `hero`, `section-heading`, `product-card`, `recommended`, `button`, `category`, `categories`, `why`, `field`, `contact` |
| `utilities/`  | `visually-hidden`, `grid-debug`                                                                                                                                 |

Секції сторінки (Pug, `src/components/sections/`): `hero`, `recommended`, `categories`, `why`, `contact`;
окремо `header` і `footer` у `src/components/`.

## Сітка

CSS Grid, параметри керуються CSS-змінними за брейкпоінтами (`.grid` + `.container`):

| Брейкпоінт | Колонки | Ширина колонки | Gutter | Поля  | Max-width |
| ---------- | ------- | -------------- | ------ | ----- | --------- |
| 320        | 2       | 130px          | 20px   | 20px  | —         |
| 744        | 6       | 80px           | 24px   | 72px  | —         |
| 1260       | 12      | 63px           | 24px   | 120px | 1020px    |

Елементи розставляються по колонках через `grid-column: span N` (наприклад, картки Recommended — 4
колонки на десктопі; у Browse by category широке фото займає 8 колонок, вузьке — 4).

**Debug-режим:** кнопка **grid** унизу праворуч — чекбокс, що вмикає накладання колонок сітки (без JS).

## Pug

- `layouts/main.pug` — базовий макет з блоками `meta`, `title`, `styles`, `content`. Після `doctype`
  підключає міксини й дані.
- `pages/index.pug` наслідує макет (`extends`), доповнює `meta` (`block append`) і підключає шрифти
  (`block prepend styles`), далі підключає секції через `include`.
- Повторюваний вміст — масиви об'єктів у `src/data/` (`site`, `products`, `categories`, `contact`),
  виводиться через `each`.
- Міксини: `+picture` (AVIF → WebP → JPEG, `srcset`/`sizes`, lazy або `fetchpriority` для LCP), `+icon`.

## Доступність і без-JS

- Один `h1` (заголовок hero), далі `h2`/`h3`; landmark-и `header` / `main` / `footer`; `lang`, `<title>`,
  meta-теги, favicon.
- Мобільне меню — Popover-подібний overlay на **чекбоксі** (`.nav-toggle:checked ~ .nav`), без JavaScript.
- Стани: `:hover`, `:focus-visible` (видимий контур), стани полів форми (`:focus`, `:user-invalid`).
- Контакти — посилання `tel:` і `mailto:`.
- У `dist/index.html` немає власних скриптів — лише стильовий бандл Vite.

## Зображення

- Сучасні формати (AVIF, WebP, JPEG-fallback) через `<picture>` + `srcset`/`sizes`, із `width`/`height` і
  `loading="lazy"` для всього нижче першого екрана; hero — `fetchpriority="high"`.
- `npm run images` генерує розміри зі `src/images-src/` у `src/assets/images/` (sharp).

## Стек

Vite + Vituum + `@vituum/vite-plugin-pug`, Sass, PostCSS + Autoprefixer (Browserslist), sharp,
Prettier (+ `@prettier/plugin-pug`), Stylelint (`stylelint-config-standard-scss`), husky + lint-staged,
GitHub Actions → GitHub Pages.

## Цільові браузери

`.browserslistrc`: останні 2 версії Chrome, Firefox, Edge, Safari, iOS Safari, `not dead`.

## Що лишилося зробити після деплою

Ці пункти потребують запущеного/опублікованого сайту (виконуються окремо):

- Pixel-perfect: накладання PerfectPixel на 320 / 744 / 1260, відхилення ≤ 5px, три скріншоти в README.
- W3C-валідатор: 0 помилок (скрін).
- PageSpeed Insights (Mobile / Desktop): Performance / Accessibility / Best Practices / SEO 90–100 (скріни).
- Вписати демо-URL вище.
