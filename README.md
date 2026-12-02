# Bose — фінальний landing (Vite + Pug + SCSS)

Лабораторна №10: landing за макетом Figma, без JavaScript.

- **Варіант:** 3 — Bose, методологія **BEM + `@layer`**
- **Макет Figma:** https://www.figma.com/design/puref02EfE5ke8K1ujq1Vr/BOSE-New-Version--Copy-?node-id=6703-88
- **Демо:** https://nutsuldima.github.io/landing-bose/
- **Репозиторій:** https://github.com/NutsulDima/landing-bose

## Команди

| Команда           | Що робить                                                               |
| ----------------- | ----------------------------------------------------------------------- |
| `npm install`     | встановлює залежності й вмикає husky-хуки                               |
| `npm run assets`  | завантажує фото з Figma в `images-src/` і збирає SVG-спрайт іконок      |
| `npm run images`  | з `images-src/` генерує AVIF/WebP/JPEG і `src/data/images-manifest.pug` |
| `npm run dev`     | dev-сервер Vite                                                         |
| `npm run build`   | production-збірка в `dist/`                                             |
| `npm run preview` | перегляд зібраного `dist/`                                              |
| `npm run lint`    | Stylelint + перевірка Prettier                                          |
| `npm run format`  | форматування всього проєкту                                             |

## Структура

```
src/
  data/         дані сторінки (Pug): контакти, меню, товари, категорії, форма
  mixins/       picture, photo, icon, button, section-title, product-card, category, field
  includes/     meta, шрифти, SVG-спрайт
  layouts/      main.pug
  components/   header, menu, footer, sections/*
  pages/        index.pug
  styles/       reset, base, layout, components, utilities (по одному partial на блок)
scripts/        fetch-figma-assets.mjs, images.mjs
```

## BEM-декомпозиція

| Блок            | Елементи                                           | Модифікатори                   |
| --------------- | -------------------------------------------------- | ------------------------------ |
| `page`          | `main`, `section`                                  | `section--intro`               |
| `grid`          | —                                                  | `--debug`                      |
| `section-title` | —                                                  | —                              |
| `header`        | `inner`, `logo`, `actions`                         | —                              |
| `logo`          | `img`                                              | —                              |
| `phone-link`    | `number`, `icon`                                   | —                              |
| `burger`        | `icon`                                             | `icon--default`, `icon--hover` |
| `close-link`    | `icon`                                             | —                              |
| `menu`          | `body`, `list`, `link`, `contact`, `phone`, `call` | —                              |
| `hero`          | `inner`, `img`, `content`, `title`, `waves`        | —                              |
| `recommended`   | `title`, `list`, `item`                            | —                              |
| `product-card`  | `photo`, `name`, `type`, `price`                   | —                              |
| `categories`    | `title`, `list`, `item`, `more`                    | —                              |
| `category`      | `photo`, `title`                                   | —                              |
| `photo`         | `img`                                              | `--<crop>`, `img--multiply`    |
| `why-buy`       | `title`, `text`, `paragraph`                       | —                              |
| `benefits`      | `item`                                             | —                              |
| `contact-us`    | `title`, `form`, `field`, `submit`, `details`      | —                              |
| `field`         | —                                                  | `--textarea`                   |
| `contacts`      | `item`, `label`, `value`, `link`, `address`        | —                              |
| `footer`        | `photo`                                            | —                              |

Точні назви класів — у `src/components` та `src/styles/components`.

## Архітектура стилів

Методологія — **BEM + `@layer`**.

Порядок шарів оголошено один раз у `src/styles/_layers.scss` (це перший `@use` у `main.scss`, бо `@use` має бути перед іншими правилами Sass):

```scss
@layer reset, base, layout, components, utilities;
```

| Шар          | Що в ньому                                           | Папка               |
| ------------ | ---------------------------------------------------- | ------------------- |
| `reset`      | нормалізація                                         | `styles/reset`      |
| `base`       | CSS-змінні (токени), `html`/`body`, `:focus-visible` | `styles/base`       |
| `layout`     | `.grid`, `.page__section`                            | `styles/layout`     |
| `components` | один partial на кожен BEM-блок                       | `styles/components` |
| `utilities`  | `.visually-hidden`, `.text-left`, `.text-center`     | `styles/utilities`  |

Правила:

- кожен partial повністю обгорнутий у свій `@layer`; стилів поза шарами немає;
- пізніший шар перемагає ранній **незалежно від специфічності**, тому утиліти завжди сильніші за компоненти без `!important`, а специфічність у компонентах тримається на рівні одного класу;
- токени (кольори, шрифти, розміри з Figma) лежать у SCSS-мапах `abstracts/_variables.scss` і виводяться як CSS custom properties в `:root` (`base/_root.scss`); у компонентах — лише `var(--…)`;
- адаптив — mobile-first через міксин `mq(md|lg)` (744 / 1260 px);
- вкладеність ≤ 3, без `!important` та id-селекторів (Stylelint).

## Модульна сітка

| Екран   | Колонки | Gutter | Margin | Макс. ширина |
| ------- | ------- | ------ | ------ | ------------ |
| 320 px  | 2       | 20 px  | 20 px  | —            |
| 744 px  | 6       | 24 px  | 72 px  | —            |
| 1260 px | 12      | 24 px  | 120 px | 1260 px      |

Реалізація — **CSS Grid**: `.grid { display: grid; grid-template-columns: repeat(var(--grid-columns), 1fr); column-gap: var(--grid-gutter); padding-inline: var(--grid-margin); }`. Елементи ставляться через `grid-column`, вкладені списки використовують `subgrid`. Клас `.grid--debug` показує колонки поверх сторінки для звірки з макетом.

## Адаптивні зображення

- hero — `object-fit: cover` по центру, як у макеті;
- банер та фото категорій — обрізка з макета передана точно (`--crop-w/-h/-x/-y` у відсотках, `styles/abstracts/_crops.scss`);
- `headphones-wide` має art direction: різні файли для 320 / 744 / 1260 через `<source media>`;
- формати AVIF → WebP → JPEG, `srcset`, `width`/`height`, `loading="lazy"` (hero — `fetchpriority="high"`).

## Меню без JavaScript

Бургер веде на `#menu`, меню відкривається через `:target`, кнопка закриття веде на `#top`. Прокрутка фону блокується через `:root:has(.menu:target)`.

## Стани та форма

`hover`, `active`, `:focus-visible` для посилань і кнопок; поля форми — `:focus`, `:hover`, `:user-invalid`, `:not(:placeholder-shown)`. Форма доступна: `label` для кожного поля, `required`, `autocomplete`, `type="email"`; телефон — `tel:`, пошта — `mailto:`.

## Pixel perfect (PerfectPixel)

Допуск ≤ 5 px.

| 320 px                  | 744 px                  | 1260 px                   |
| ----------------------- | ----------------------- | ------------------------- |
| ![320](docs/pp-320.png) | ![744](docs/pp-744.png) | ![1260](docs/pp-1260.png) |

## Валідація та швидкодія

- W3C Validator: ![W3C](docs/w3c.png)
- PageSpeed Insights, mobile: ![mobile](docs/pagespeed-mobile.png)
- PageSpeed Insights, desktop: ![desktop](docs/pagespeed-desktop.png)

## Відмінності та припущення

- Gutter 744-макета в Info-фреймі вказано 64 px, але прямокутники сітки в макеті мають 24 px — використано 24 px.
- Прихований шар Layer 51 у макеті проігноровано.
- Логотип у Figma растровий, тому підключений як зображення, а не SVG.
- Посилання «View all» веде на `#categories`.
