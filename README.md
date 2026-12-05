# AppRestore — сайт проекта

Лендинг AppRestore: **«Приложения, которые вы считали потерянными»**.
React + TypeScript + Vite, публикуется в **GitHub Pages**; IPA-файлы распространяются только через **GitHub Releases**.

> AppRestore — независимый проект, не связанный с Apple Inc. Apple и App Store являются товарными знаками Apple Inc.

## Архитектура

```
config/app-config.json     ← единый источник метаданных (название, совместимость, ссылки)
GitHub Releases (.ipa)     ← файлы приложения, только как release assets
        │
        ▼  scripts/sync-releases.mjs (в GitHub Actions)
public/data/releases.json  ← сгенерированные данные: версия, дата, размер, SHA-256, прямая ссылка
        │
        ▼  Vite build → dist/ → GitHub Pages
```

- IPA **не хранится** в репозитории: `.gitignore`, проверка `git ls-files` в workflow и `scripts/postbuild.mjs`
  останавливают сборку, если IPA или другой бинарник попал в git или в `dist/`.
- Кнопка «Скачать» активна только если у последнего релиза есть настоящий `.ipa` asset. Иначе она показывает
  «Файл пока не опубликован».
- Токены в клиентский код не попадают: сайт читает статический `releases.json`, а `GITHUB_TOKEN` используется
  только в Actions, чтобы поднять лимит запросов к API.

## Команды

```bash
npm ci
npm run dev        # локально, http://localhost:5190/AppRestore/
npm run build      # validate → sync-releases → tsc → vite build → postbuild
npm run preview    # просмотр собранного dist/
npm run validate   # проверка config/app-config.json и releases.json
```

Прогнать конвейер на чужом публичном репозитории (только для проверки, без коммита результата):

```bash
RELEASES_REPO=owner/repo VERIFY_ASSETS=1 node scripts/sync-releases.mjs
```

## Настройки GitHub (один раз)

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Settings → Actions → General → Workflow permissions:** достаточно «Read repository contents»
   (права на Pages workflow запрашивает сам).
3. Если используется свой домен: добавьте `public/CNAME` и задайте `BASE_PATH=/` в шаге сборки.

Workflow `.github/workflows/pages.yml` запускается при push в `main`, при публикации, изменении или удалении
релиза и вручную (Run workflow).

## Новый релиз

См. [docs/RELEASING.md](docs/RELEASING.md): создать релиз с тегом `vX.Y.Z` → прикрепить `AppRestore.ipa` →
сайт пересоберётся сам → проверить кнопку.

## Структура

```
src/
  App.tsx                 композиция секций и модальных окон (#install, #privacy, #terms)
  sections/               Header, Hero, Features, HowItWorks, Showcase, Download, Changelog,
                          InstallGuide, Rest (Security, FAQ, CTA, Footer, юридические тексты)
  components/ui.tsx       Logo, Reveal, SectionHead, Accordion, Modal
  components/Phone.tsx    демонстрационные HTML/CSS-макеты экранов (подписаны как демо)
  lib/config.ts           типизированный доступ к app-config.json
  lib/releases.ts         загрузка и проверка releases.json, форматирование
  lib/content.ts          тексты: возможности, шаги, FAQ
  lib/motion.ts           reveal при прокрутке, активный пункт меню
  lib/parallax.ts         parallax scrolling (data-speed), отключается при prefers-reduced-motion
  styles/                 tokens, base, sections, phone
public/brand/             временный логотип, иконка, favicon, og-image (заменяемые)
public/assets/screens/    место для настоящих скриншотов
scripts/                  sync-releases, validate-config, postbuild
```
