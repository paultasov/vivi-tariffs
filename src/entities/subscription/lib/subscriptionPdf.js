import { periods } from '../model/catalog';
import { rub } from '../../../shared/lib/format';

function section(title, rows) {
  return [
    { text: title, style: 'section', margin: [0, 20, 0, 8] },
    {
      table: {
        widths: ['*', 'auto'],
        dontBreakRows: true,
        body: rows.map((line) => [
          { text: line.name, margin: [0, 8, 12, 8] },
          {
            text: line.amount ? rub(line.amount) : 'Включено',
            alignment: 'right',
            color: line.amount ? '#1f1817' : '#81745e',
            margin: [0, 8, 0, 8],
          },
        ]),
      },
      layout: {
        hLineWidth: () => 0.5,
        vLineWidth: () => 0,
        hLineColor: () => '#e8e1dc',
        paddingLeft: () => 0,
        paddingRight: () => 0,
      },
    },
  ];
}

export function createSubscriptionDocument(total, months) {
  const periodName = periods
    .find((period) => period.months === months)
    .name.toLowerCase();
  const recurring = total.lines.filter((line) => line.type === 'monthly');
  const oneTime = total.lines.filter((line) => line.type !== 'monthly');
  const breakdown = [
    [
      `Подписка за ${periodName}${total.discount ? `, со скидкой ${total.discount}%` : ''}`,
      rub(total.period),
    ],
    ...(!total.trialDays || total.once > 0
      ? [['Разовые услуги', rub(total.once)]]
      : []),
    ...(total.savings ? [['Экономия за период', rub(total.savings)]] : []),
  ];
  return {
    pageSize: 'A4',
    pageMargins: [44, 40, 44, 46],
    info: {
      title: 'Состав и стоимость подписки',
      author: 'VIVI',
      subject: 'Выбранная конфигурация подписки',
    },
    defaultStyle: {
      font: 'Roboto',
      fontSize: 10,
      lineHeight: 1.25,
      color: '#1f1817',
    },
    styles: {
      section: { fontSize: 13, bold: true },
      muted: { color: '#746d68' },
    },
    content: [
      { text: 'VIVI', fontSize: 30, bold: true, color: '#ff5c46' },
      {
        text: 'Состав и стоимость подписки',
        fontSize: 22,
        bold: true,
        margin: [0, 16, 0, 8],
      },
      {
        text: `Оплата за ${periodName} · ${rub(total.effective)} / мес.`,
        fontSize: 12,
      },
      ...(total.discount
        ? [
            {
              text: `Скидка ${total.discount}% на регулярные позиции`,
              style: 'muted',
              margin: [0, 4, 0, 0],
            },
          ]
        : []),
      ...(total.trialDays
        ? [
            {
              text: '14 дней бесплатно. Указанная стоимость действует после пробного периода.',
              style: 'muted',
              margin: [0, 8, 0, 0],
            },
          ]
        : []),
      ...section('Ваша подписка · в месяц, до скидки', recurring),
      ...(oneTime.length ? section('Разовые услуги', oneTime) : []),
      {
        unbreakable: true,
        margin: [0, 24, 0, 0],
        stack: [
          {
            table: {
              widths: ['*', 'auto'],
              body: breakdown.map(([name, value]) => [
                { text: name, style: 'muted', margin: [0, 4, 10, 4] },
                { text: value, alignment: 'right', margin: [0, 4, 0, 4] },
              ]),
            },
            layout: 'noBorders',
          },
          {
            columns: [
              {
                text: total.trialDays ? 'После пробного периода' : 'К оплате',
                fontSize: 16,
                margin: [0, 6, 0, 0],
              },
              {
                text: rub(total.payNow),
                alignment: 'right',
                fontSize: 25,
                bold: true,
              },
            ],
            margin: [0, 14, 0, 0],
          },
        ],
      },
    ],
    footer: (currentPage, pageCount) => ({
      columns: [
        { text: 'Состав подписки', color: '#9a8b80' },
        {
          text: `${currentPage} / ${pageCount}`,
          alignment: 'right',
          color: '#9a8b80',
        },
      ],
      margin: [44, 16, 44, 0],
      fontSize: 8,
    }),
  };
}
