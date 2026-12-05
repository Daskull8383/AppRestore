# Публикация новой версии AppRestore

Сайт работает на **GitHub Pages**, а установщики публикуются только как **assets GitHub Releases**:
macOS — `.dmg`, Windows — `.exe`. Бинарники никогда не коммитятся: `.gitignore` их исключает, а workflow
и `scripts/postbuild.mjs` останавливают сборку, если `.dmg`/`.exe`/`.ipa` попал в git или в `dist/`.

Скачивание бесплатное; лицензия (990 ₽) покупается внутри приложения — сайт ничего не продаёт.

## 1. Создать релиз

Через веб-интерфейс: **Releases → Draft a new release**.

1. **Tag:** `v1.0.0` (префикс `v` убирается автоматически, на сайте будет `1.0.0`).
2. **Title:** например `AppRestore 1.0.0`.
3. **Описание:** список изменений. Каждая строка `- …` становится пунктом в «Истории версий».
   Необязательная служебная строка `Build: 42` как пункт не показывается.
4. Перетащите в **Attach binaries** настоящие файлы:
   - macOS: `AppRestore_1.0.0_aarch64.dmg` (любое имя, оканчивающееся на `.dmg`);
   - Windows: `AppRestore_1.0.0_x64-setup.exe` (любое имя на `.exe`).
   Можно опубликовать только одну платформу — кнопка второй останется неактивной с подписью
   «Файл пока не опубликован».
5. **Publish release.** Черновики и пре-релизы не показываются, если не задано `includePrereleases: true`.

Из терминала:

```bash
gh release create v1.0.0 ./AppRestore_1.0.0_aarch64.dmg ./AppRestore_1.0.0_x64-setup.exe --title "AppRestore 1.0.0" --notes-file NOTES.md
```

## 2. Что происходит дальше (автоматически)

Workflow `.github/workflows/pages.yml` срабатывает на `release: published/edited/deleted`:

1. проверяет `config/app-config.json`;
2. `scripts/sync-releases.mjs` читает публичный GitHub API и для каждой платформы из
   `releaseSource.platforms` ищет asset по маске (`\.dmg$`, `\.exe$`): прямая ссылка, размер,
   SHA-256 (считает сам GitHub), проверка ссылки HEAD-запросом (`VERIFY_ASSETS=1`);
3. записывает `public/data/releases.json`, собирает сайт и публикует его в Pages.

Посетитель видит первой кнопку своей ОС (macOS или Windows), вторую — рядом.

## 3. Проверить

- Actions → последний запуск «Build & deploy site» — зелёный, в логе `проверка https://github.com/…/….dmg: OK`.
- В разделе «Скачать» новая версия, размер, дата и SHA-256 у каждой платформы.

## Что редактировать вручную

`config/app-config.json` — единственный файл с метаданными:

| Поле | Что это |
| --- | --- |
| `releaseSource.platforms` | платформы: `id`, подпись, маска имени файла |
| `compatibility.macOS`, `compatibility.windows` | только подтверждённые версии ОС, иначе `null` → «Будет объявлено» |
| `pricing.licensePrice` | цена лицензии внутри приложения |
| `links.fallbackDownloadUrl` | резервная https-ссылка; если `null`, кнопка скрыта |
| `links.contactEmail`, `links.telegram` | контакты в подвале |
| `releaseSource.mode` | `github` (по умолчанию) или `manual` — тогда берутся `manualReleases` с `assets: { mac: {name,url}, windows: {name,url} }` |

Файл в GitHub Releases ограничен 2 ГБ; больше — во внешнее хранилище и `links.fallbackDownloadUrl`.

## Тексты, скриншоты, картинки

- Тексты секций, возможности, FAQ, демо-приложения — `src/lib/content.ts`.
- Скриншоты приложения — `public/assets/screens/*.jpg` (карта в `SCREENS`, `src/components/Phone.tsx`).
- Рендер MacBook в первом экране — `public/assets/macbook/*`; пересобрать с другим скриншотом:
  `scripts/render-macbook.py` (Blender 4+/5, см. комментарий в начале файла).
- Цвета — `src/styles/tokens.css`. Иконки — `public/brand/`.
