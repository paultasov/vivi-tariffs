import { useEffect, useRef, useState } from 'react';
import { periods } from '../../../entities/subscription';
import { downloadSubscriptionPdf } from '../../../features/export-subscription';
import { Icon } from '../../../shared/ui/Icon';
import { rub } from '../../../shared/lib/format';

export function RequestDialog({
  request,
  onClose,
  total,
  months,
  afterTrial = false,
}) {
  const dialogRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoSubmitted, setPromoSubmitted] = useState(false);
  const bodyRef = useRef(null);
  const periodName = periods
    .find((period) => period.months === months)
    .name.toLowerCase();
  const recurring = total.lines.filter((line) => line.type === 'monthly');
  const oneTime = total.lines.filter((line) => line.type !== 'monthly');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (request && !dialog.open) {
      bodyRef.current.scrollTop = 0;
      setExportError('');
      dialog.showModal();
    }
    if (!request && dialog.open) dialog.close();
  }, [request]);

  async function exportPdf() {
    if (exporting) return;
    setExporting(true);
    setExportError('');
    try {
      await downloadSubscriptionPdf(total, months);
    } catch {
      setExportError('Не удалось скачать PDF. Попробуйте ещё раз.');
    } finally {
      setExporting(false);
    }
  }

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    const controls = [
      ...event.currentTarget.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]',
      ),
    ];
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function closeOnBackdrop(event) {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } =
      event.currentTarget.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    )
      onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="request-dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onKeyDown={trapFocus}
      onClick={closeOnBackdrop}
    >
      <header className="dialog-header">
        <div className="dialog-heading-mark">
          <Icon name="layers" size={22} />
          <span>ВАША КОНФИГУРАЦИЯ</span>
        </div>
        <button
          className="icon-button dialog-close"
          aria-label="Закрыть окно"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
        <h2 id="dialog-title">Состав и стоимость подписки</h2>
        <p>
          {afterTrial
            ? '14 дней бесплатно. Ниже — состав и стоимость после пробного периода.'
            : 'Всё, что вы выбрали для своей практики.'}
        </p>
        <div className="dialog-period">
          <span>Оплата за {periodName}</span>
          <b>{rub(total.effective)} / мес.</b>
          {total.discount > 0 && (
            <span className="dialog-discount">Скидка {total.discount}%</span>
          )}
        </div>
      </header>
      <div
        ref={bodyRef}
        className="dialog-body"
        tabIndex={0}
        role="region"
        aria-label="Подробности подписки"
      >
        <section className="dialog-section" aria-labelledby="recurring-title">
          <h3 id="recurring-title">
            Ваша подписка<span>В месяц, до скидки</span>
          </h3>
          <ul className="dialog-lines">
            {recurring.map((line) => (
              <li key={line.name}>
                <span>{line.name}</span>
                {line.amount ? (
                  <b>{rub(line.amount)}</b>
                ) : (
                  <span className="dialog-included">
                    <Icon name="check" size={14} />
                    Включено
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
        {oneTime.length > 0 && (
          <section className="dialog-section" aria-labelledby="one-time-title">
            <h3 id="one-time-title">
              Разовые услуги<span>Без повторных списаний</span>
            </h3>
            <ul className="dialog-lines">
              {oneTime.map((line) => (
                <li key={line.name}>
                  <span>{line.name}</span>
                  <b>{rub(line.amount)}</b>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <footer className="dialog-footer">
        <div className="dialog-breakdown">
          <p>
            <span>
              Подписка за {periodName}
              {total.discount > 0 ? `, со скидкой ${total.discount}%` : ''}
            </span>
            <b>{rub(total.period)}</b>
          </p>
          {total.once > 0 && (
            <p>
              <span>Разовые услуги</span>
              <b>{rub(total.once)}</b>
            </p>
          )}
          {total.savings > 0 && (
            <p className="dialog-savings">
              <span>Ваша экономия за период</span>
              <b>{rub(total.savings)}</b>
            </p>
          )}
        </div>
        <div className="dialog-total">
          <span>{afterTrial ? 'После 14 бесплатных дней' : 'К оплате'}</span>
          <strong>{rub(total.payNow)}</strong>
        </div>
        <div className="dialog-promo">
          <button
            className="promo-toggle"
            aria-expanded={promoOpen}
            aria-controls="promo-form"
            onClick={() => setPromoOpen(!promoOpen)}
          >
            {promoOpen ? 'Скрыть промокод' : 'Есть промокод?'}
          </button>
          {promoOpen && (
            <form
              id="promo-form"
              className="promo-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (promoCode.trim()) setPromoSubmitted(true);
              }}
            >
              <label htmlFor="promo-code">Промокод</label>
              <div className="promo-controls">
                <input
                  id="promo-code"
                  name="promoCode"
                  value={promoCode}
                  onChange={(event) => {
                    setPromoCode(event.target.value);
                    setPromoSubmitted(false);
                  }}
                  placeholder="Введите код"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={64}
                  required
                  aria-describedby={promoSubmitted ? 'promo-status' : undefined}
                />
                <button type="submit" disabled={!promoCode.trim()}>
                  Применить
                </button>
              </div>
              {promoSubmitted && (
                <p id="promo-status" role="status">
                  Промокод будет проверен при оформлении подписки.
                </p>
              )}
            </form>
          )}
        </div>
        {exportError && (
          <p className="pdf-error" role="alert">
            {exportError}
          </p>
        )}
        <div className="dialog-actions">
          <a
            className="primary dialog-checkout"
            href="#"
            onClick={(event) => event.preventDefault()}
          >
            Оформить подписку
          </a>
          <button
            className="dialog-download"
            onClick={exportPdf}
            disabled={exporting}
            aria-busy={exporting}
          >
            <Icon name="download" size={17} />
            {exporting ? 'Создаём PDF…' : 'Скачать PDF'}
          </button>
        </div>
        <button className="dialog-edit" onClick={onClose}>
          Изменить выбор
        </button>
      </footer>
    </dialog>
  );
}
