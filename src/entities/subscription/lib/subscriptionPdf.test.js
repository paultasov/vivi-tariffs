import { calculatePlan } from '../model/plans';
import { describe, expect, it } from 'vitest';
import { calculateSubscription } from '../model/calculate';
import { createSubscriptionDocument } from './subscriptionPdf';

const base = {
  directions: ['nose'],
  counts: { manager: 0, assistant: 0, admin: 0, smm: 0, surgeon: 0 },
  storage: 'base',
  months: 1,
  addons: [],
};
const documentText = (definition) =>
  JSON.stringify(definition.content).replaceAll('\u00a0', ' ');

describe('Содержимое PDF подписки', () => {
  it('показывает базовый состав без лишних услуг и скидки', () => {
    const text = documentText(
      createSubscriptionDocument(calculateSubscription(base), 1),
    );
    expect(text).toContain('Ринопластика');
    expect(text).toContain('Включено');
    expect(text).toContain('8 900 ₽');
    expect(text).not.toContain('Скидка');
    expect(text).not.toContain('Обучение команды');
  });

  it('сохраняет все позиции, годовую скидку, разовые услуги и итог', () => {
    const state = {
      ...base,
      months: 12,
      addons: ['setup', 'training', 'legal', 'ai', 'knowledge', 'portfolio'],
      counts: { ...base.counts, smm: 2 },
    };
    const text = documentText(
      createSubscriptionDocument(calculateSubscription(state), 12),
    );
    for (const name of [
      'SMM-менеджер × 2',
      'Первичная настройка',
      'Обучение команды',
      'Договоры и согласия',
      'AI-помощник',
      'База знаний для хирурга',
      'Инструменты для работы с фото',
    ])
      expect(text).toContain(name);
    expect(text).toContain('Скидка 25%');
    expect(text).toContain('230 400 ₽');
    expect(text).toContain('24 700 ₽');
    expect(text).toContain('76 800 ₽');
    expect(text).toContain('255 100 ₽');
  });
});

it('указывает в PDF новой модели бесплатный период и последующую стоимость', () => {
  const total = calculatePlan({ plan: 'team', extra: 2, months: 1 });
  const text = documentText(createSubscriptionDocument(total, 1));
  expect(text).toContain('14 дней бесплатно');
  expect(text).toContain('После пробного периода');
  expect(text).toContain('10 900 ₽');
  expect(text).not.toContain('К оплате');
});
