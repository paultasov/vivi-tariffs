import { describe, expect, it } from 'vitest';
import { createInitialState, subscriptionReducer } from './subscription';

const reduce = (action, state = createInitialState()) =>
  subscriptionReducer(state, action);

describe('Выбор состава', () => {
  it('начинает без направления и позволяет снять любой выбор', () => {
    const state = createInitialState();
    expect(state.directions).toEqual([]);
    const added = reduce({ type: 'direction', id: 'nose' }, state);
    expect(added.directions).toEqual(['nose']);
    expect(reduce({ type: 'direction', id: 'nose' }, added).directions).toEqual(
      [],
    );
    expect(state.directions).toEqual([]);
  });

  it('сохраняет порядок выбора направлений', () => {
    const first = reduce({ type: 'direction', id: 'body' });
    const second = reduce({ type: 'direction', id: 'nose' }, first);
    expect(second.directions).toEqual(['body', 'nose']);
    expect(
      reduce({ type: 'direction', id: 'body' }, second).directions,
    ).toEqual(['nose']);
  });

  it.each([
    [-1, 0],
    [101, 100],
    [3.9, 3],
    ['', 0],
    ['bad', 0],
    [Infinity, 0],
  ])('нормализует количество %s до %s', (value, expected) => {
    expect(reduce({ type: 'count', id: 'manager', value }).counts.manager).toBe(
      expected,
    );
  });

  it('добавляет и убирает модуль', () => {
    const added = reduce({ type: 'addon', id: 'setup' });
    expect(added.addons).toEqual(['setup']);
    expect(reduce({ type: 'addon', id: 'setup' }, added).addons).toEqual([]);
  });

  it.each([
    { type: 'storage', id: 'unknown' },
    { type: 'direction', id: 'unknown' },
    { type: 'addon', id: 'unknown' },
    { type: 'count', id: 'unknown', value: 5 },
    { type: 'period', months: 2 },
  ])('игнорирует неизвестную опцию $type', (action) => {
    const state = createInitialState();
    expect(reduce(action, state)).toBe(state);
  });

  it('сбрасывает весь состав', () => {
    const state = {
      directions: ['nose'],
      counts: { manager: 5 },
      storage: '500',
      months: 12,
      addons: ['setup'],
    };
    expect(reduce({ type: 'reset' }, state)).toEqual(createInitialState());
  });
});
