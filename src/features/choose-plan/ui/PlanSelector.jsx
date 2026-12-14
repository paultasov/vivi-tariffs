import {
  includedFeatures,
  planPrices,
  planStorageOptions,
  plans,
} from '../../../entities/subscription';
import { rub } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function PlanSelector({ state, dispatch }) {
  return (
    <div className="plan-selector">
      <div className="plan-options" role="group" aria-label="Выбор тарифа">
        {plans.map((plan) => (
          <button
            key={plan.id}
            className="plan-card"
            aria-pressed={state.plan === plan.id}
            onClick={() => dispatch({ type: 'plan', id: plan.id })}
          >
            <span className="plan-card-top">
              <span>
                {plan.id === 'solo' ? 'ЛИЧНАЯ ПРАКТИКА' : 'СОВМЕСТНАЯ РАБОТА'}
              </span>
              <span className="plan-radio">
                {state.plan === plan.id && <Icon name="check" size={14} />}
              </span>
            </span>
            <h3>{plan.name}</h3>
            <p>{plan.description}</p>
            <div className="plan-price">
              <strong>{rub(plan.amount)}</strong>
              <span> / мес.</span>
            </div>
            <div className="plan-people">
              <Icon name={plan.id === 'solo' ? 'person' : 'team'} size={18} />
              <span>{plan.people}</span>
            </div>
            <span className="plan-selected-label">
              {state.plan === plan.id ? 'Тариф выбран' : 'Выбрать тариф'}
            </span>
          </button>
        ))}
      </div>
      <section className="panel plan-included">
        <h2>Главное уже в подписке</h2>
        <p className="muted">
          В обоих тарифах — инструменты для ежедневной работы, направления вашей
          практики и 50 ГБ хранилища.
        </p>
        <div className="features">
          {includedFeatures.map((feature) => (
            <span key={feature}>
              <Icon name="check" size={17} />
              {feature}
            </span>
          ))}
        </div>
        <p className="hint">
          В тарифе «С командой» включены три человека: хирург, ассистент и
          менеджер.
        </p>
      </section>
      <section className="panel plan-team">
        <h2>Нужен ещё кто-то в команде?</h2>
        <p className="muted">
          Добавьте только необходимые места. Они оплачиваются отдельно от
          тарифа.
        </p>
        {[
          {
            id: 'extra',
            name: 'Дополнительный сотрудник',
            description: 'Роль сотрудника вы выбираете сами',
            amount: planPrices.extra,
          },
        ].map((item) => (
          <div className="role" key={item.id}>
            <label htmlFor={`plan-${item.id}`}>
              <b>{item.name}</b>
              <small>{item.description}</small>
              <span className="role-price">{rub(item.amount)} / мес.</span>
            </label>
            <div className="stepper">
              <button
                aria-label={`Уменьшить количество · ${item.name}`}
                disabled={!state[item.id]}
                onClick={() =>
                  dispatch({
                    type: 'count',
                    id: item.id,
                    value: state[item.id] - 1,
                  })
                }
              >
                −
              </button>
              <input
                id={`plan-${item.id}`}
                aria-label={`${item.name} · количество`}
                type="number"
                min="0"
                max="100"
                value={state[item.id]}
                onChange={(event) =>
                  dispatch({
                    type: 'count',
                    id: item.id,
                    value: event.target.value,
                  })
                }
              />
              <button
                aria-label={`Увеличить количество · ${item.name}`}
                disabled={state[item.id] === 100}
                onClick={() =>
                  dispatch({
                    type: 'count',
                    id: item.id,
                    value: state[item.id] + 1,
                  })
                }
              >
                +
              </button>
            </div>
          </div>
        ))}
      </section>
      <section
        className="panel plan-storage"
        aria-labelledby="plan-storage-title"
      >
        <div className="section-heading">
          <span className="section-icon">
            <Icon name="storage" />
          </span>
          <div>
            <h2 id="plan-storage-title">Место для важных деталей</h2>
            <p className="muted">
              Фото, видео и документы. Первые 50 ГБ уже в подписке.
            </p>
          </div>
        </div>
        <div
          className="storage"
          role="group"
          aria-label="Дополнительное хранилище"
        >
          {planStorageOptions.map((item) => (
            <button
              key={item.id}
              aria-pressed={(state.storage ?? 'base') === item.id}
              onClick={() => dispatch({ type: 'storage', id: item.id })}
            >
              <b>{item.name}</b>
              <small>
                {item.amount ? `${rub(item.amount)} / мес.` : 'Включено'}
              </small>
            </button>
          ))}
        </div>
        <p className="hint">
          Дополнительный объём прибавляется к базовым 50 ГБ. На него действует
          скидка за выбранный период.
        </p>
      </section>
    </div>
  );
}
