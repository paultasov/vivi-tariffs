import {
  periods,
  plans,
  planStorageOptions,
} from '../../../entities/subscription';

export const createPlanState = () => ({
  plan: 'solo',
  storage: 'base',
  extra: 0,
  months: 1,
});

export function planReducer(state, action) {
  if (
    action.type === 'storage' &&
    planStorageOptions.some((item) => item.id === action.id)
  )
    return { ...state, storage: action.id };
  if (action.type === 'reset') return createPlanState();
  if (action.type === 'plan' && plans.some((item) => item.id === action.id))
    return { ...state, plan: action.id };
  if (
    action.type === 'period' &&
    periods.some((item) => item.months === action.months)
  )
    return { ...state, months: action.months };
  if (action.type === 'count' && action.id === 'extra') {
    const number = Number(action.value);
    return {
      ...state,
      [action.id]: Number.isFinite(number)
        ? Math.min(100, Math.max(0, Math.floor(number)))
        : 0,
    };
  }
  return state;
}
