import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';

/**
 * Shown right after "Download for macOS". The app is distributed without Apple notarization, so on first
 * launch Gatekeeper blocks it. Only Apple's own per-app override is described (Privacy & Security →
 * "Open Anyway" / Control-click → Open). Gatekeeper is never disabled system-wide.
 */
export function MacInstall({ fileUrl, fileName, sha256 }: { fileUrl?: string; fileName?: string; sha256?: string | null }) {
  return (
    <div className="doc mac-install">
      <p className="mac-lead">
        <CheckCircle2 size={18} aria-hidden /> Скачивание началось — файл{fileName ? <> <code>{fileName}</code></> : ''} появится в папке «Загрузки».
        {fileUrl && (
          <>
            {' '}Не началось?{' '}
            <a className="link" href={fileUrl} rel="noopener">Скачать ещё раз</a>
          </>
        )}
      </p>

      <div className="callout warn">
        <AlertTriangle size={18} aria-hidden />
        <p>
          При первом запуске macOS покажет окно <b>«Не удалось проверить „APP RESTORE“ на наличие вредоносного ПО»</b>. Это
          ожидаемо: приложение распространяется напрямую, без App Store и нотаризации Apple. Ниже — как разрешить запуск один раз,
          штатными средствами macOS.
        </p>
      </div>

      <ol className="mac-steps">
        <li>
          <h3>Установите приложение</h3>
          <p>Откройте скачанный <code>.dmg</code> из «Загрузок» и перетащите значок <b>APP RESTORE</b> на папку <b>«Программы»</b>.</p>
        </li>

        <li>
          <h3>Запустите и закройте предупреждение</h3>
          <p>Откройте «Программы» и дважды щёлкните APP RESTORE. Появится окно:</p>
          <div className="mac-alert" aria-hidden>
            <div className="mac-alert-icon">!</div>
            <p className="mac-alert-title">Не удалось проверить «APP RESTORE» на наличие вредоносного ПО.</p>
            <p className="mac-alert-text">Эта программа может нанести вред Mac или поставить под угрозу конфиденциальность.</p>
            <div className="mac-alert-btns">
              <span className="mac-btn hl">Готово</span>
              <span className="mac-btn">Переместить в Корзину</span>
            </div>
          </div>
          <p>Нажмите <b>«Готово»</b>. Не нажимайте «Переместить в Корзину».</p>
        </li>

        <li>
          <h3>Разрешите запуск</h3>
          <p><b>macOS 15 Sequoia и новее:</b></p>
          <ol className="sub">
            <li>Меню Apple (значок яблока в левом верхнем углу) → <b>«Системные настройки»</b> → <b>«Конфиденциальность и безопасность»</b>.</li>
            <li>Прокрутите вниз до раздела <b>«Безопасность»</b> — там будет строка про «APP RESTORE».</li>
            <li>Нажмите <b>«Всё равно открыть»</b> и подтвердите паролем Mac или Touch ID.</li>
            <li>В следующем окне нажмите <b>«Открыть»</b>.</li>
          </ol>
          <p className="muted">Кнопка «Всё равно открыть» появляется примерно на час после попытки запуска. Если её нет — снова запустите приложение (шаг 2).</p>
          <p><b>macOS 13 Ventura и 14 Sonoma:</b> в «Программах» щёлкните APP RESTORE правой кнопкой мыши (или с клавишей Control) → <b>«Открыть»</b> → в окне снова <b>«Открыть»</b>.</p>
        </li>

        <li>
          <h3>Готово</h3>
          <p>Разрешить запуск нужно только один раз — дальше APP RESTORE открывается как обычное приложение.</p>
        </li>
      </ol>

      <h3>Если macOS пишет «Приложение повреждено и не может быть открыто»</h3>
      <ul>
        <li>Чаще всего файл скачался не полностью. Удалите его, скачайте заново и сверьте контрольную сумму в Терминале:
          <pre><code>shasum -a 256 ~/Downloads/APP-RESTORE-*.dmg</code></pre>
          {sha256 && <>Должно получиться: <code className="hash">{sha256}</code></>}
        </li>
        <li>Если сумма совпала, а сообщение осталось, снимите отметку «скачано из интернета» только с этого приложения:
          <pre><code>xattr -dr com.apple.quarantine "/Applications/APP RESTORE.app"</code></pre>
          Затем запустите приложение снова.
        </li>
      </ul>

      <div className="callout">
        <ShieldCheck size={18} aria-hidden />
        <p>
          Скачивайте APP RESTORE только с этого сайта или со страницы релизов на GitHub. Никогда не отключайте защиту Mac целиком
          (команды вроде <code>spctl --master-disable</code>) — для установки это не нужно.
        </p>
      </div>
    </div>
  );
}
