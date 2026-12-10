import { describe, expect, it } from 'vitest';
import { calculateSubscription } from './calculate';
import { directions } from './catalog';
const createInitialState = () => ({
  directions: [],
  counts: { manager: 0, assistant: 0, admin: 0, smm: 0, surgeon: 0 },
  storage: 'base',
  months: 1,
  addons: [],
});

describe('Расчёт подписки', () => {
  it('включает одно направление, хирурга и 50 ГБ в базу', () => {
    const total = calculateSubscription(createInitialState());
    expect(total).toMatchObject({
      monthly: 8900,
      effective: 8900,
      once: 0,
      period: 8900,
      payNow: 8900,
    });
    expect(total.lines).toHaveLength(3);
    expect(total.lines.filter((line) => line.amount === 0)).toHaveLength(2);
  });

  it.each(directions)(
    'включает любое направление $name по одной цене',
    ({ id, name }) => {
      const total = calculateSubscription({
        ...createInitialState(),
        directions: [id],
      });
      expect(total.monthly).toBe(8900);
      expect(total.lines).toContainEqual({ name, amount: 0, type: 'monthly' });
      expect(
        total.lines.some((line) => line.name === 'Направление на выбор'),
      ).toBe(false);
    },
  );

  it('оставляет первое выбранное направление включённым независимо от порядка каталога', () => {
    const total = calculateSubscription({
      ...createInitialState(),
      directions: ['body', 'nose'],
    });
    expect(total.lines).toContainEqual({
      name: 'Тело',
      amount: 0,
      type: 'monthly',
    });
    expect(total.lines).toContainEqual({
      name: 'Ринопластика',
      amount: 4000,
      type: 'monthly',
    });
    expect(total.monthly).toBe(12900);
  });

  it.each([
    [1, 0, 8900],
    [3, 5, 25365],
    [6, 15, 45390],
    [12, 25, 80100],
  ])('рассчитывает период %s месяцев', (months, discount, period) => {
    const total = calculateSubscription({ ...createInitialState(), months });
    expect(total).toMatchObject({ discount, period, payNow: period });
    expect(total.savings).toBe(8900 * months - period);
  });

  it('учитывает направления, все роли, хранилище и ежемесячный модуль', () => {
    const state = {
      ...createInitialState(),
      directions: ['breast', 'body', 'nose'],
      counts: { manager: 2, assistant: 1, admin: 1, smm: 1, surgeon: 1 },
      storage: '100',
      addons: ['portfolio'],
    };
    expect(calculateSubscription(state).monthly).toBe(36190);
  });

  it('применяет годовую скидку к AI-помощнику и другим регулярным модулям, но не к разовым услугам', () => {
    const state = {
      ...createInitialState(),
      months: 12,
      addons: ['setup', 'training', 'ai', 'knowledge', 'legal', 'portfolio'],
    };
    const total = calculateSubscription(state);
    expect(total.monthly).toBe(21600);
    expect(total.once).toBe(24700);
    expect(total.period).toBe(194400);
    expect(total.payNow).toBe(219100);
    expect(total.effective).toBe(16200);
  });

  it.each([
    ['50', 9890],
    ['100', 10390],
    ['500', 14800],
    ['1000', 18800],
    ['5000', 53800],
  ])('добавляет стоимость хранилища %s', (storage, monthly) => {
    expect(
      calculateSubscription({ ...createInitialState(), storage }).monthly,
    ).toBe(monthly);
  });

  describe.each([
    [1, 8900],
    [3, 25365],
    [6, 45390],
    [12, 80100],
  ])('Разовые услуги при оплате за %s месяцев', (months, period) => {
    it.each([
      [[], 0],
      [['setup'], 9900],
      [['training'], 4900],
      [['legal'], 9900],
      [['setup', 'training'], 14800],
      [['setup', 'legal'], 19800],
      [['training', 'legal'], 14800],
      [['setup', 'training', 'legal'], 24700],
    ])('считает состав %j без скидки на разовые услуги', (addons, once) => {
      const total = calculateSubscription({
        ...createInitialState(),
        months,
        addons,
      });
      expect(total).toMatchObject({
        monthly: 8900,
        period,
        once,
        payNow: period + once,
      });
    });
  });

  it('воспроизводит расчёт со скриншота с округлением скидки', () => {
    const total = calculateSubscription({
      ...createInitialState(),
      directions: ['nose', 'breast'],
      counts: { ...createInitialState().counts, manager: 1 },
      storage: '100',
      months: 3,
      addons: ['portfolio', 'setup'],
    });
    expect(total).toMatchObject({
      monthly: 19290,
      savings: 2893,
      period: 54977,
      once: 9900,
      payNow: 64877,
    });
  });
});
