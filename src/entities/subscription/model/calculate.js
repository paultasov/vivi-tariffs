import {
  addons,
  directions,
  periods,
  prices,
  roles,
  storageOptions,
} from './catalog';

export function calculateSubscription(state) {
  const storage = storageOptions.find((item) => item.id === state.storage);
  const selectedDirections = state.directions.map((id) =>
    directions.find((item) => item.id === id),
  );
  const selectedAddons = addons.filter((item) =>
    state.addons.includes(item.id),
  );
  const lines = [
    { name: 'Основа · 1 хирург', amount: prices.base, type: 'monthly' },
    ...(selectedDirections.length
      ? []
      : [{ name: 'Направление на выбор', amount: 0, type: 'monthly' }]),
    ...selectedDirections.map((item, index) => ({
      name: item.name,
      amount: index ? prices.direction : 0,
      type: 'monthly',
    })),
    ...roles
      .filter((item) => state.counts[item.id] > 0)
      .map((item) => ({
        name: `${item.name} × ${state.counts[item.id]}`,
        amount:
          state.counts[item.id] *
          (item.id === 'surgeon' ? prices.surgeon : prices.seat),
        type: 'monthly',
      })),
    {
      name:
        storage.id === 'base'
          ? 'Хранилище · 50 ГБ'
          : `Хранилище · 50 ГБ ${storage.name}`,
      amount: storage.amount,
      type: 'monthly',
    },
    ...selectedAddons.map(({ name, amount, type }) => ({ name, amount, type })),
  ];
  const monthly = lines
    .filter((item) => item.type === 'monthly')
    .reduce((sum, item) => sum + item.amount, 0);
  const once = lines
    .filter((item) => item.type !== 'monthly')
    .reduce((sum, item) => sum + item.amount, 0);
  const { discount } = periods.find((item) => item.months === state.months);
  const period = Math.round((monthly * state.months * (100 - discount)) / 100);
  return {
    lines,
    monthly,
    once,
    discount,
    period,
    effective: Math.round(period / state.months),
    savings: monthly * state.months - period,
    payNow: period + once,
  };
}
