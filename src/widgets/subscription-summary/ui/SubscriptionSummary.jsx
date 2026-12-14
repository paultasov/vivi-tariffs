import { periods } from '../../../entities/subscription';
import { rub } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';
import { AnimatedPrice } from '../../../shared/ui/AnimatedPrice';

export function SubscriptionSummary({
  state,
  total,
  dispatch,
  onRequest,
  requiresDirection = true,
  afterTrial = false,
}) {
  const needsDirection = requiresDirection && !state.directions.length;
  const periodName = periods
    .find((period) => period.months === state.months)
    .name.toLowerCase();
  return (
    <aside
      id="subscription"
      className="summary"
      aria-labelledby="summary-title"
    >
      <div className="summary-heading">
        <span className="summary-mark">
          <Icon name="layers" size={22} />
        </span>
        <span className="eyebrow">ПОДПИСКА ПОД ВАС</span>
      </div>
      <h2 id="summary-title">Ваша формула VIVI</h2>
      <p className="muted">Только то, что нужно вашей практике.</p>
      <fieldset className="period-field">
        <legend>
          Период оплаты{' '}
          <span className="period-recommendation">Выгоднее за год</span>
        </legend>
        <div
          className="period"
          style={{
            '--period-index': periods.findIndex(
              (period) => period.months === state.months,
            ),
          }}
        >
          {periods.map((period) => (
            <button
              key={period.months}
              className={period.months === 12 ? 'annual-period' : undefined}
              aria-label={`${period.name}${period.discount ? `, скидка ${period.discount}%` : ''}`}
              aria-pressed={state.months === period.months}
              onClick={() =>
                dispatch({ type: 'period', months: period.months })
              }
            >
              <span>{period.name}</span>
              {period.discount > 0 ? (
                <strong className="period-discount">−{period.discount}%</strong>
              ) : (
                <span className="period-no-discount">Без скидки</span>
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="price-block" aria-live="polite" aria-atomic="true">
        <div className="price-comparison">
          <span
            className="comparison-discount"
            data-active={total.discount > 0}
            aria-hidden={!total.discount}
          >
            <s>{rub(total.monthly)} / мес.</s>
            <span className="discount-badge">
              −{total.discount}% за {periodName}
            </span>
          </span>
          <span
            className="comparison-monthly"
            data-active={!total.discount}
            aria-hidden={total.discount > 0}
          >
            При оплате помесячно
          </span>
        </div>
        <div className="main-price">
          <strong>
            <AnimatedPrice value={total.effective} testId="monthly-price" />
          </strong>
          <span> / мес.</span>
        </div>
        <p>
          <AnimatedPrice value={total.period} /> за {periodName}
        </p>
        <div className="savings-row">
          <span
            className="savings"
            data-active={total.savings > 0}
            aria-hidden={!total.savings}
          >
            Экономия <AnimatedPrice value={total.savings} /> за{' '}
            {state.months === 12 ? 'год' : 'период'}
          </span>
          <span
            className="monthly-payment-note"
            data-active={!total.savings}
            aria-hidden={total.savings > 0}
          >
            Без оплаты нескольких месяцев вперёд
          </span>
        </div>
      </div>
      <div className="payment" aria-live="polite" aria-atomic="true">
        {!afterTrial && (
          <p>
            <span>Разовые услуги</span>
            <b>
              <AnimatedPrice value={total.once} testId="once-price" />
            </b>
          </p>
        )}
        <p className="pay-now">
          <span>
            {afterTrial ? 'После пробного периода' : 'К оплате сейчас'}
          </span>
          <strong>
            <AnimatedPrice value={total.payNow} testId="pay-now" />
          </strong>
        </p>
        <small>
          {afterTrial
            ? '14 дней бесплатно. Затем — оплата выбранного периода.'
            : 'За выбранный период, с учётом разовых покупок'}
        </small>
      </div>
      <button
        className="primary"
        disabled={needsDirection}
        aria-describedby={
          needsDirection ? 'direction-selection-note' : undefined
        }
        onClick={() => onRequest('subscription')}
      >
        Посмотреть состав и стоимость
      </button>
      {needsDirection && (
        <p id="direction-selection-note" className="selection-note">
          <a href="#directions">Выберите хотя бы одно направление</a>, чтобы
          продолжить. Оно уже входит в стоимость.
        </p>
      )}
      <button
        className="reset-button"
        onClick={() => dispatch({ type: 'reset' })}
      >
        Сбросить настройки
      </button>
    </aside>
  );
}
