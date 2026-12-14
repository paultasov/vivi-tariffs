import { useReducer, useState } from 'react';
import {
  calculatePlan,
  calculateSubscription,
} from '../../../entities/subscription';
import {
  PlanSelector,
  createPlanState,
  planReducer,
} from '../../../features/choose-plan';
import {
  createInitialState,
  subscriptionReducer,
  SubscriptionConfigurator,
} from '../../../features/configure-subscription';
import {
  RequestDialog,
  SubscriptionSummary,
} from '../../../widgets/subscription-summary';
import { Icon } from '../../../shared/ui/Icon';

const questions = [
  [
    'Что входит в стоимость?',
    'Основа подписки включает одного хирурга, любое одно направление на выбор, 50 ГБ хранилища и базовые инструменты для работы с пациентами. Дополнительные направления, сотрудники и модули оплачиваются отдельно.',
  ],
  [
    'Как работает скидка за период?',
    'При оплате за 3 месяца скидка на регулярные позиции составляет 5%, за 6 месяцев — 15%, за год — 25%. При помесячной оплате скидки нет. Разовые услуги и пакеты оплачиваются отдельно, без скидки.',
  ],
  [
    'Можно ли начать без команды?',
    'Да. В основе уже есть доступ для одного хирурга. Добавляйте сотрудников, когда появится такая необходимость. Права доступа к пациентам и финансовым данным настраиваются отдельно.',
  ],
  [
    'Кто поможет с запуском?',
    'В дополнениях можно выбрать первичную настройку и обучение команды. Выберите нужную помощь в блоке дополнений.',
  ],
];

const newQuestions = [
  [
    'Как работает пробный период?',
    'Первые 14 дней можно пользоваться платформой бесплатно. После пробного периода выберите подписку, чтобы продолжить работу. Стоимость тарифов показана заранее.',
  ],
  [
    'Что будет с моими данными?',
    'Ваши данные можно скачать, в том числе если вы решите не продолжать подписку. Возможность выгрузки сохраняется после окончания пробного периода.',
  ],
  [
    'Кто входит в тариф с командой?',
    'Три человека: хирург, ассистент и менеджер. Любой дополнительный сотрудник — 1 500 ₽ в месяц. Его роль хирург выбирает самостоятельно.',
  ],
  [
    'Нужно ли доплачивать за направления?',
    'В новой модели направления вашей практики входят в тариф. Доплачивать за каждое направление не нужно. В обоих тарифах также включены 50 ГБ хранилища.',
  ],
];

export function TariffsPage({ initialVersion = 'new' }) {
  const [version, setVersion] = useState(initialVersion);
  const [planState, planDispatch] = useReducer(
    planReducer,
    undefined,
    createPlanState,
  );
  const isNew = version === 'new';
  const [state, dispatch] = useReducer(
    subscriptionReducer,
    undefined,
    createInitialState,
  );
  const [request, setRequest] = useState(null);
  const activeState = isNew ? planState : state;
  const activeDispatch = isNew ? planDispatch : dispatch;
  const total = isNew ? calculatePlan(planState) : calculateSubscription(state);
  return (
    <>
      <a className="skip-link" href="#constructor">
        Перейти к настройке подписки
      </a>
      <header className="site-header">
        <div className="container nav">
          <a href="#top" className="wordmark" aria-label="VIVI — на главную">
            vivi<span className="brand-dot">®</span>
          </a>
          <span className="nav-caption">Пространство вашей практики</span>
          <nav aria-label="Основная навигация">
            <a href="#constructor">Тарифы</a>
            <a href="#questions">Вопросы</a>
            <a className="nav-cta" href="#constructor">
              Собрать подписку
            </a>
          </nav>
        </div>
      </header>
      <main id="top" className="container">
        <div
          className="version-switch"
          role="group"
          aria-label="Версия тарифов"
          style={{ '--version-index': isNew ? 0 : 1 }}
        >
          <button
            aria-pressed={isNew}
            onClick={() => {
              setVersion('new');
              setRequest(null);
            }}
          >
            Вариант 2 · Простой старт
          </button>
          <button
            aria-pressed={!isNew}
            onClick={() => {
              setVersion('archive');
              setRequest(null);
            }}
          >
            Вариант 1 · Архив
          </button>
        </div>
        <section className="hero" aria-labelledby="tariffs-title">
          <h1 id="tariffs-title">
            {isNew ? 'Сначала попробуйте.' : 'Ваша практика.'}
            <br />
            <span>{isNew ? 'Потом решайте.' : 'Ваша подписка.'}</span>
          </h1>
          <p>
            {isNew ? (
              <>
                14 дней бесплатного доступа к платформе.
                <br />
                Поработайте с пациентами и командой, затем выберите подписку.
              </>
            ) : (
              <>
                Больше внимания пациентам. Меньше рутины.
                <br className="desktop-break" /> Соберите VIVI под себя — и
                развивайтесь в своём ритме.
              </>
            )}
          </p>
          {isNew && (
            <div className="trial-intro">
              <a
                className="primary trial-cta"
                href="#"
                onClick={(event) => event.preventDefault()}
              >
                Попробовать бесплатно
              </a>
              <p>
                <Icon name="storage" size={16} />
                Ваши данные можно скачать — даже если решите не продолжать.
              </p>
              <a className="trial-pricing-link" href="#constructor">
                Посмотреть тарифы после пробного периода
              </a>
            </div>
          )}
          <div className="hero-benefits">
            <span>
              <Icon name="check" size={16} />
              Понятная основа
            </span>
            <span>
              <Icon name="check" size={16} />
              Гибкий состав
            </span>
            <span>
              <Icon name="check" size={16} />
              Прозрачный расчёт
            </span>
          </div>
        </section>
        <section
          id="constructor"
          className="constructor"
          aria-labelledby="constructor-title"
        >
          <div className="constructor-intro">
            <div>
              <span className="eyebrow">НИЧЕГО ЛИШНЕГО</span>
              <h2 id="constructor-title">
                {isNew ? 'Два тарифа. Всё понятно.' : 'Соберите свою подписку'}
              </h2>
            </div>
            <a className="mobile-jump" href="#subscription">
              Посмотреть расчёт
            </a>
            <p className="muted">
              {isNew ? (
                <>
                  Самостоятельно или с командой.
                  <br />
                  Оплата — после 14 бесплатных дней.
                </>
              ) : (
                <>
                  Начните с основы.
                  <br />
                  Остальное — под вашу практику.
                </>
              )}
            </p>
          </div>
          <div className="pricing-layout">
            {isNew ? (
              <PlanSelector state={planState} dispatch={planDispatch} />
            ) : (
              <SubscriptionConfigurator state={state} dispatch={dispatch} />
            )}
            <SubscriptionSummary
              state={activeState}
              total={total}
              dispatch={activeDispatch}
              requiresDirection={!isNew}
              afterTrial={isNew}
              onRequest={setRequest}
            />
          </div>
        </section>
        <section id="questions" className="faq" aria-labelledby="faq-title">
          <div>
            <span className="eyebrow">ПРОСТО О ВАЖНОМ</span>
            <h2 id="faq-title">Остались вопросы?</h2>
            <p className="muted">Несколько деталей о подписке.</p>
          </div>
          <div className="faq-list">
            {(isNew ? newQuestions : questions).map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Icon name="plus" size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="container footer">
        <a className="wordmark" href="#top" aria-label="VIVI — наверх">
          vivi<span className="brand-dot">®</span>
        </a>
        <span>Для вашей практики. С вниманием к деталям.</span>
        <span className="prototype-badge">Концепт тарифов · 2026</span>
      </footer>
      <RequestDialog
        request={request}
        onClose={() => setRequest(null)}
        total={total}
        months={activeState.months}
        afterTrial={isNew}
      />
    </>
  );
}
