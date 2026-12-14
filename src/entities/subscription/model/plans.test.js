import { expect, it } from 'vitest';
import { calculatePlan } from './plans';

it.each([
  ['solo', 4900],
  ['team', 7900],
])('считает тариф %s без скрытых доплат', (plan, monthly) => {
  const total = calculatePlan({ plan, extra: 0, months: 1 });
  expect(total).toMatchObject({
    trialDays: 14,
    monthly,
    once: 0,
    payNow: monthly,
  });
});

it('включает троих в команду, считает дополнительных сотрудников по единой цене', () => {
  const total = calculatePlan({ plan: 'team', extra: 3, months: 12 });
  expect(total).toMatchObject({
    monthly: 12400,
    period: 111600,
    discount: 25,
    savings: 37200,
  });
  expect(total.lines).toContainEqual({
    name: 'Хирург, ассистент и менеджер',
    amount: 0,
    type: 'monthly',
  });
});

it.each([
  ['50', 390],
  ['100', 690],
  ['500', 1490],
  ['1000', 2900],
  ['2000', 4900],
])('учитывает хранение %s и скидку за год', (storage, price) => {
  const total = calculatePlan({ plan: 'solo', extra: 0, months: 12, storage });
  expect(total.monthly).toBe(4900 + price);
  expect(total.period).toBe((4900 + price) * 12 * 0.75);
  expect(total.once).toBe(0);
});
