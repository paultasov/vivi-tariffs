export const prices = {
  base: 8900,
  direction: 4000,
  seat: 2000,
  surgeon: 4900,
};

export const directions = [
  {
    id: 'breast',
    name: 'Маммопластика',
    operations: [
      'Увеличение',
      'Подтяжка',
      'Уменьшение',
      'Подтяжка с имплантами',
      'Замена имплантов',
      'Гинекомастия',
    ],
  },
  {
    id: 'nose',
    name: 'Ринопластика',
    operations: ['Первичная ринопластика', 'Вторичная ринопластика'],
  },
  {
    id: 'lipo-abdomino',
    name: 'Липо / абдомино / бодилифт',
    operations: ['Липосакция', 'Абдоминопластика', 'Нижний бодилифт'],
  },
  {
    id: 'face',
    name: 'Лицо / шея',
    operations: [
      'Подтяжка лица',
      'Подтяжка висков',
      'Подтяжка бровей',
      'Верхние и нижние веки',
      'Лисьи глаза',
      'Уши',
    ],
  },
  {
    id: 'body',
    name: 'Тело',
    operations: [
      'Брахиопластика',
      'Феморопластика',
      'Круропластика',
      'Подтяжка ягодиц и бёдер',
      'Верхний бодилифт',
      'Гинекомастия',
    ],
  },
  {
    id: 'intimate',
    name: 'Интимная пластика',
    operations: [],
  },
];

export const roles = [
  {
    id: 'manager',
    name: 'Менеджер',
    description: 'Запись и сопровождение пациентов',
  },
  {
    id: 'assistant',
    name: 'Ассистент',
    description: 'Подготовка и сопровождение операций',
  },
  {
    id: 'admin',
    name: 'Администратор',
    description: 'Организация работы практики',
  },
  {
    id: 'smm',
    name: 'SMM-менеджер',
    description: 'Работа с фото и материалами для соцсетей',
  },
  {
    id: 'surgeon',
    name: 'Дополнительный хирург',
    description: 'Совместная работа в команде',
  },
];

export const storageOptions = [
  { id: 'base', name: '50 ГБ', amount: 0 },
  { id: '50', name: '+50 ГБ', amount: 990 },
  { id: '100', name: '+100 ГБ', amount: 1490 },
  { id: '500', name: '+500 ГБ', amount: 5900 },
  { id: '1000', name: '+1 ТБ', amount: 9900 },
  { id: '5000', name: '+5 ТБ', amount: 44900 },
];

export const addons = [
  {
    id: 'setup',
    name: 'Первичная настройка',
    description:
      'Поможем перенести документы, настроить прайс-лист, роли и уведомления под вашу практику.',
    category: 'launch',
    amount: 9900,
    type: 'once',
  },
  {
    id: 'training',
    name: 'Обучение команды',
    description:
      'Разберём рабочие сценарии вашей команды на онлайн-встрече до 90 минут.',
    category: 'launch',
    amount: 4900,
    type: 'once',
  },
  {
    id: 'ai',
    name: 'AI-помощник',
    description:
      'Помогает общаться с пациентами в мессенджере и поддерживает команду в ежедневной работе.',
    category: 'practice',
    amount: 4900,
    type: 'monthly',
  },
  {
    id: 'knowledge',
    name: 'База знаний для хирурга',
    description:
      'Изучайте видеозаписи операций, разборы техник, кейсы до/после и обучающие материалы по направлениям вашей практики.',
    category: 'materials',
    amount: 4900,
    type: 'monthly',
  },
  {
    id: 'legal',
    name: 'Договоры и согласия',
    description:
      'Пакет документов для одного направления: договоры, информированные согласия и согласия на обработку персональных данных.',
    category: 'materials',
    amount: 9900,
    type: 'once',
  },
  {
    id: 'portfolio',
    name: 'Инструменты для работы с фото',
    description:
      'Работайте с фото, создавайте коллажи до/после, отбирайте кейсы и готовьте снимки для сайта и соцсетей.',
    category: 'practice',
    amount: 2900,
    type: 'monthly',
  },
];

export const periods = [
  { months: 1, name: 'Месяц', discount: 0 },
  { months: 3, name: '3 месяца', discount: 5 },
  { months: 6, name: '6 месяцев', discount: 15 },
  { months: 12, name: 'Год', discount: 25 },
];

export const includedFeatures = [
  'Календарь и запись',
  'Консультации и операции',
  'Карточка пациента',
  'Галерея и документы',
  'Мессенджер',
  'Базовая аналитика',
];
