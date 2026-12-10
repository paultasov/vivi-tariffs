const rubFormatter = new Intl.NumberFormat('ru-RU');

export const rub = (value) => `${rubFormatter.format(value)} ₽`;
