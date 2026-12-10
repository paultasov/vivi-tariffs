import {
  addons,
  directions,
  includedFeatures,
  prices,
  roles,
  storageOptions,
} from '../../../entities/subscription';
import { rub } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

const addonGroups = [
  {
    id: 'practice',
    title: 'Для ежедневной работы',
    description: 'Меньше времени на оформление. Больше внимания результатам.',
  },
  {
    id: 'materials',
    title: 'Знания и документы для практики',
    description:
      'Разборы операций для обучения и готовые документы для работы.',
  },
  {
    id: 'launch',
    title: 'Для спокойного старта',
    description: 'Поможем настроить пространство и освоиться всей командой.',
  },
];

function SectionHeading({ icon, title, children }) {
  return (
    <div className="section-heading">
      <span className="section-icon">
        <Icon name={icon} />
      </span>
      <div>
        <h2>{title}</h2>
        {children && <p className="muted">{children}</p>}
      </div>
    </div>
  );
}

export function SubscriptionConfigurator({ state, dispatch }) {
  const includedDirection = state.directions[0];
  return (
    <div className="configurator">
      <section className="panel base-panel" aria-labelledby="base-title">
        <div className="base-heading">
          <span className="eyebrow">ВСЁ НАЧИНАЕТСЯ С ОСНОВЫ</span>
          <span className="tag">Всегда включено</span>
        </div>
        <div className="base-price">
          <h2 id="base-title">Ваша личная практика</h2>
          <p>
            <strong>{rub(prices.base)}</strong>
            <span> / месяц</span>
          </p>
        </div>
        <p className="muted">
          Один хирург, любое одно направление на выбор и 50 ГБ для ваших файлов.
        </p>
        <div className="features">
          {includedFeatures.map((feature) => (
            <span key={feature}>
              <Icon name="check" size={17} />
              {feature}
            </span>
          ))}
        </div>
        <details className="base-details">
          <summary>Что входит в направление?</summary>
          <p className="muted">
            Профильные шаблоны консультаций, протоколов, согласий, рекомендаций
            и карты предпочтений хирурга для типов операций внутри выбранного
            направления.
          </p>
        </details>
      </section>
      <section id="directions" className="panel" aria-label="Выбор направлений">
        <SectionHeading icon="layers" title="Какие направления вам нужны?">
          Любое одно входит в основу. Каждое дополнительное —{' '}
          {rub(prices.direction)} / мес.
        </SectionHeading>
        <div className="directions">
          {directions.map((item) => {
            const selected = state.directions.includes(item.id);
            const included = includedDirection === item.id;
            return (
              <label
                className={`direction option ${selected ? 'selected' : ''}`}
                key={item.id}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => dispatch({ type: 'direction', id: item.id })}
                />
                <span className="check-box">
                  <Icon name="check" size={14} />
                </span>
                <span className="option-copy">
                  <b>{item.name}</b>
                  {item.operations.length > 0 && (
                    <small>{item.operations.join(', ')}.</small>
                  )}
                </span>
                <span className="option-price">
                  {included
                    ? 'Включено'
                    : !state.directions.length
                      ? 'На выбор'
                      : `+ ${rub(prices.direction)}`}
                </span>
              </label>
            );
          })}
        </div>
        <p className="hint">
          Выбирайте направления, в которых работаете. Типы операций входят в
          своё направление и отдельно не оплачиваются.
        </p>
      </section>
      <section className="panel">
        <SectionHeading icon="team" title="Ваша команда">
          Добавьте тех, с кем работаете каждый день.
        </SectionHeading>
        <div className="roles">
          {roles.map((role) => (
            <div className="role" key={role.id}>
              <label htmlFor={role.id}>
                <b>{role.name}</b>
                <small>{role.description}</small>
                <span className="role-price">
                  {rub(role.id === 'surgeon' ? prices.surgeon : prices.seat)} /
                  мес.
                </span>
              </label>
              <div className="stepper">
                <button
                  aria-label={`Уменьшить количество · ${role.name}`}
                  disabled={!state.counts[role.id]}
                  onClick={() =>
                    dispatch({
                      type: 'count',
                      id: role.id,
                      value: state.counts[role.id] - 1,
                    })
                  }
                >
                  −
                </button>
                <input
                  id={role.id}
                  aria-label={`${role.name} · количество`}
                  type="number"
                  min="0"
                  max="100"
                  value={state.counts[role.id]}
                  onChange={(event) =>
                    dispatch({
                      type: 'count',
                      id: role.id,
                      value: event.target.value,
                    })
                  }
                />
                <button
                  aria-label={`Увеличить количество · ${role.name}`}
                  disabled={state.counts[role.id] === 100}
                  onClick={() =>
                    dispatch({
                      type: 'count',
                      id: role.id,
                      value: state.counts[role.id] + 1,
                    })
                  }
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="hint">
          Права доступа к пациентам и финансам настраиваются отдельно.
        </p>
      </section>
      <section className="panel">
        <SectionHeading icon="storage" title="Место для важных деталей">
          Фото, видео и документы. Первые 50 ГБ уже в подписке.
        </SectionHeading>
        <div
          className="storage"
          role="group"
          aria-label="Дополнительное хранилище"
        >
          {storageOptions.map((item) => (
            <button
              key={item.id}
              aria-pressed={state.storage === item.id}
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
          Дополнительный объём прибавляется к базовым 50 ГБ.
        </p>
      </section>
      <section className="panel addons-panel" aria-labelledby="addons-title">
        <div className="addons-intro">
          <span className="section-icon">
            <Icon name="spark" />
          </span>
          <div>
            <h2 id="addons-title">Больше возможностей</h2>
            <p className="muted">
              Добавьте то, что сделает вашу работу удобнее.
            </p>
          </div>
        </div>
        <p className="addons-note">
          Базовые инструменты уже в подписке. Эти возможности можно выбрать
          сейчас или подключить позже.
        </p>
        <div className="addon-groups">
          {addonGroups.map((group) => (
            <div className="addon-group" key={group.id}>
              <h3>{group.title}</h3>
              <p className="addon-group-description">{group.description}</p>
              <div className="addons">
                {addons
                  .filter((item) => item.category === group.id)
                  .map((item) => {
                    const selected = state.addons.includes(item.id);
                    return (
                      <label
                        className={`addon option ${selected ? 'selected' : ''}`}
                        key={item.id}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() =>
                            dispatch({ type: 'addon', id: item.id })
                          }
                        />
                        <span className="addon-heading">
                          <b>{item.name}</b>
                          <span className="check-box">
                            <Icon name="check" size={14} />
                          </span>
                        </span>
                        <span className="addon-description">
                          {item.description}
                        </span>
                        <span className="addon-footer">
                          <span className="addon-price">
                            {rub(item.amount)}
                            <small>
                              {item.type === 'monthly'
                                ? ' / мес.'
                                : item.type === 'pack'
                                  ? ' / пакет'
                                  : ' · разово'}
                            </small>
                          </span>
                          <span className="addon-state">
                            {selected ? 'Добавлено' : 'Добавить'}
                          </span>
                        </span>
                      </label>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
