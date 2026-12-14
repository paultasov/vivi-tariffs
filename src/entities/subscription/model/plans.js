import { periods } from './catalog';

export const planPrices = { solo: 4900, team: 7900, extra: 1500 };
export const planStorageOptions = [
  { id: 'base', name: '50 ГБ', amount: 0 },
  { id: '50', name: '+50 ГБ', amount: 390 },
  { id: '100', name: '+100 ГБ', amount: 690 },
  { id: '500', name: '+500 ГБ', amount: 1490 },
  { id: '1000', name: '+1 ТБ', amount: 2900 },
  { id: '2000', name: '+2 ТБ', amount: 4900 },
];

export const plans = [
  {
    id: 'solo',
    name: 'Самостоятельно',
    description: 'Для хирурга, который ведёт практику сам.',
    people: '1 хирург',
    amount: planPrices.solo,
  },
  {
    id: 'team',
    name: 'С командой',
    description: 'Для совместной работы с пациентами.',
    people: 'Хирург, ассистент и менеджер',
    amount: planPrices.team,
  },
];

export function calculatePlan(state) {
  const plan = plans.find((item) => item.id === state.plan);
  const storage = planStorageOptions.find(
    (item) => item.id === (state.storage ?? 'base'),
  );
  const lines = [
    { name: `Тариф «${plan.name}»`, amount: plan.amount, type: 'monthly' },
    { name: plan.people, amount: 0, type: 'monthly' },
    { name: 'Направления вашей практики', amount: 0, type: 'monthly' },
    {
      name:
        storage.id === 'base'
          ? 'Хранилище · 50 ГБ'
          : `Хранилище · 50 ГБ ${storage.name}`,
      amount: storage.amount,
      type: 'monthly',
    },
    ...(state.extra
      ? [
          {
            name: `Дополнительный сотрудник × ${state.extra}`,
            amount: state.extra * planPrices.extra,
            type: 'monthly',
          },
        ]
      : []),
  ];
  const monthly = lines.reduce((sum, item) => sum + item.amount, 0);
  const { discount } = periods.find((item) => item.months === state.months);
  const period = Math.round((monthly * state.months * (100 - discount)) / 100);
  return {
    trialDays: 14,
    lines,
    monthly,
    once: 0,
    discount,
    period,
    effective: Math.round(period / state.months),
    savings: monthly * state.months - period,
    payNow: period,
  };
}
