import {
  addons,
  directions,
  periods,
  roles,
  storageOptions,
} from '../../../entities/subscription';

export const createInitialState = () => ({
  directions: [],
  counts: Object.fromEntries(roles.map(({ id }) => [id, 0])),
  storage: 'base',
  months: 1,
  addons: [],
});

export function subscriptionReducer(state, action) {
  switch (action.type) {
    case 'direction': {
      if (!directions.some(({ id }) => id === action.id)) return state;
      const selected = state.directions.includes(action.id);
      return {
        ...state,
        directions: selected
          ? state.directions.filter((id) => id !== action.id)
          : [...state.directions, action.id],
      };
    }
    case 'count': {
      if (!roles.some(({ id }) => id === action.id)) return state;
      const value = Number(action.value);
      return {
        ...state,
        counts: {
          ...state.counts,
          [action.id]: Number.isFinite(value)
            ? Math.min(100, Math.max(0, Math.floor(value)))
            : 0,
        },
      };
    }
    case 'storage':
      return storageOptions.some(({ id }) => id === action.id)
        ? { ...state, storage: action.id }
        : state;
    case 'period':
      return periods.some(({ months }) => months === action.months)
        ? { ...state, months: action.months }
        : state;
    case 'addon':
      return addons.some(({ id }) => id === action.id)
        ? {
            ...state,
            addons: state.addons.includes(action.id)
              ? state.addons.filter((id) => id !== action.id)
              : [...state.addons, action.id],
          }
        : state;
    case 'reset':
      return createInitialState();
    default:
      return state;
  }
}
