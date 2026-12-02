# Лаба 10 — Bose: що робити далі

## 1. Запуск локально (по порядку)

```bash
npm install
npm run assets      # фото з Figma -> images-src/, іконки -> src/includes/sprite.svg
npm run images      # AVIF/WebP/JPEG + src/data/images-manifest.pug
npm run format
npm run lint
npm run dev
npm run build
```

Посилання на ресурси Figma діють 7 днів. Якщо `npm run assets` дає 403/404 — експортуй ті ж шари з Figma вручну в `images-src/` з назвами зі `scripts/fetch-figma-assets.mjs` (іконки — в SVG, покладіть як `<symbol>` у `src/includes/sprite.svg`), і запусти `npm run images`.

## 2. Репозиторій і історія комітів

Створи порожній репозиторій `landing-bose` на GitHub (без README), далі в папці проєкту:

```bash
git init -b main
git add package.json package-lock.json .gitignore .gitattributes .browserslistrc vite.config.js postcss.config.js
git commit -m "chore: init vite project"
git add .prettierrc .prettierignore .stylelintrc.json .husky
git commit -m "chore: add prettier, stylelint and husky"
git add src/data src/mixins src/includes src/layouts src/pages src/components public
git commit -m "feat: add pug templates and page data"
git add src/styles/_layers.scss src/styles/main.scss src/styles/abstracts src/styles/reset src/styles/base src/styles/layout src/styles/utilities
git commit -m "feat: add layers, tokens, reset, base and grid"
git add src/styles/components
git commit -m "feat: add bem components"
git add scripts images-src src/assets
git commit -m "feat: add images pipeline and assets"
git add .github
git commit -m "ci: deploy to github pages"
git add README.md INSTRUCTIONS.md docs
git commit -m "docs: add readme"
git remote add origin https://github.com/NutsulDima/landing-bose.git
git push -u origin main
```

(`src/data/images-manifest.pug` і `src/includes/sprite.svg` потрапляють у коміт із `src/data` та `src/includes` — запускай команди після `npm run assets` та `npm run images`.)

## 3. GitHub Pages

Settings → Pages → Source: **GitHub Actions**. Після push воркфлоу збере й опублікує сайт: https://nutsuldima.github.io/landing-bose/. `base` у `vite.config.js` — `/landing-bose/`.

## 4. Скріншоти для README

Покладіть у `docs/` з іменами з README:

- `pp-320.png`, `pp-744.png`, `pp-1260.png` — PerfectPixel (макет Figma поверх сторінки, розбіжність ≤ 5 px);
- `w3c.png` — https://validator.w3.org (0 помилок);
- `pagespeed-mobile.png`, `pagespeed-desktop.png` — https://pagespeed.web.dev для опублікованого сайту (90–100).

## 5. Що не перевірено в моєму середовищі

Немає доступу до npm і figma.com, тому я не запускав `sass`, `pug`, `stylelint`, `vite build` і завантаження фото. Перевірено лише Prettier для SCSS і власні перевірки. Якщо `npm run lint` або `build` дасть помилку — надішли скріншот, виправлю.

## 6. Відхилення від завдання / рішення

- `@layer` порядок оголошено в `_layers.scss` через `@use 'layers'` (у Sass `@use` має бути першим).
- Прихований Layer 51 у макеті проігноровано.
- Gutter 744: Info-фрейм каже 64 px, прямокутники сітки — 24 px; використано 24.
- Логотип у Figma растровий — підключений як зображення.
- Alt-тексти фото — мої, перегляньте їх.
- «View all» веде на `#categories`.
