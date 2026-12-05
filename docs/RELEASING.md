# Публикация новой версии AppRestore

Сайт работает на **GitHub Pages**, а IPA-файлы публикуются только как **assets GitHub Releases**.
IPA никогда не коммитится в репозиторий: `.gitignore` его исключает, а workflow и `scripts/postbuild.mjs`
останавливают сборку, если IPA попал в git или в `dist/`.

## 1. Создать релиз с IPA

Через веб-интерфейс: **Releases → Draft a new release**.

1. **Tag:** `v1.0.0` (префикс `v` убирается автоматически, на сайте будет `1.0.0`).
2. **Title:** например `AppRestore 1.0.0`.
3. **Описание:** список изменений. Каждая строка `- …` становится пунктом в «Истории версий».
   Необязательные служебные строки (на сайте как пункты не показываются):
   ```
   Build: 42
   Minimum iOS: 15.0
   ```
4. Перетащите настоящий файл `AppRestore.ipa` в блок **Attach binaries**.
5. Нажмите **Publish release**. Черновики (draft) и пре-релизы на сайте не показываются,
   если в конфиге не задано `includePrereleases: true`.

Или из терминала:

```bash
gh release create v1.0.0 ./AppRestore.ipa --title "AppRestore 1.0.0" --notes-file NOTES.md
```

## 2. Что происходит дальше (автоматически)

Workflow `.github/workflows/pages.yml` срабатывает на событие `release: published/edited/deleted`:

1. проверяет `config/app-config.json`;
2. `scripts/sync-releases.mjs` читает публичный GitHub API, находит у каждого релиза asset по маске
   `assetPattern` (`\.ipa$`), берёт его прямую ссылку `browser_download_url`, размер, дату и SHA-256
   (GitHub считает её сам), и проверяет ссылку HEAD-запросом (`VERIFY_ASSETS=1`);
3. записывает `public/data/releases.json`, собирает сайт и публикует его в Pages.

Кнопка «Скачать AppRestore» становится активной, только если у последнего релиза есть IPA-asset.

## 3. Проверить

- Actions → последний запуск «Build & deploy site» — зелёный, в логе есть `проверка https://github.com/.../AppRestore.ipa: OK`.
- На сайте в разделе «Скачать» указаны новая версия, размер и дата; кнопка ведёт на
  `https://github.com/<owner>/AppRestore/releases/download/v1.0.0/AppRestore.ipa`.

## Что редактировать вручную

`config/app-config.json` — единственный файл с метаданными:

| Поле | Что это |
| --- | --- |
| `compatibility.minimumIOS` | только подтверждённая минимальная iOS, иначе `null` → «Будет объявлено» |
| `compatibility.devices` | только подтверждённые устройства, например `["iPhone"]` |
| `links.fallbackDownloadUrl` | резервная ссылка (https). Если `null`, кнопка «Альтернативная загрузка» скрыта |
| `links.contactEmail`, `links.telegram` | контакты в подвале |
| `releaseSource.mode` | `github` (по умолчанию) или `manual` — тогда берутся `manualReleases` |

Если IPA больше 2 ГБ (лимит на файл в GitHub Releases), загрузите его во внешнее хранилище с прямой
https-ссылкой и укажите её в `links.fallbackDownloadUrl` (или используйте `manual`-режим с `ipaUrl`).

## Логотип, иконка и скриншоты

- `public/brand/logo-mark.svg` — знак в шапке и подвале; `public/brand/app-icon.svg` — иконка в карточке загрузки
  (путь задаётся в `app.iconPath`); `public/brand/favicon.svg`.
- Настоящие скриншоты: положите PNG в `public/assets/screens/` и пропишите их в `SCREEN_IMAGES`
  в `src/components/Phone.tsx` (например, `{ home: 'assets/screens/home.png' }`). Подпись
  «Демонстрационный макет» у такого экрана исчезнет.
- Возможности: в `src/lib/content.ts` у каждой карточки есть `status: 'concept'`. Поменяйте на `'available'`,
  когда функция действительно есть в релизе.
