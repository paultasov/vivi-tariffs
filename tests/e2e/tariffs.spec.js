import { readFile } from 'node:fs/promises';
import { extractText } from 'unpdf';
import { expect, test } from '@playwright/test';

const amount = (value) =>
  new RegExp(
    `${value.toLocaleString('ru-RU').replaceAll('\u00a0', '\\s')}\\s₽`,
  );

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Вариант 1 · Архив' }).click();
});

test('собрать подписку и проверить сумму в диалоге', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Ваша практика.Ваша подписка.',
  );
  await page.getByRole('checkbox', { name: /Ринопластика/ }).check();
  await page.getByRole('checkbox', { name: /Маммопластика/ }).check();
  await page
    .getByRole('button', { name: 'Увеличить количество · Менеджер' })
    .click();
  await page.getByRole('button', { name: /\+100 ГБ/ }).click();
  await page.getByRole('checkbox', { name: /Первичная настройка/ }).check();
  await page.getByRole('button', { name: /Год/ }).click();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(12293));
  await expect(page.getByTestId('pay-now')).toHaveText(amount(157410));
  const trigger = page.getByRole('button', {
    name: 'Посмотреть состав и стоимость',
  });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText(amount(157410));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: 'Сбросить настройки' }).click();
  await expect(page.getByTestId('pay-now')).toHaveText(amount(8900));
  expect(errors).toEqual([]);
});

test('адаптивная страница, FAQ и клавиатура диалога', async ({ page }) => {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const question = page.getByText('Как работает скидка за период?');
  await question.click();
  await expect(page.getByText('При оплате за 3 месяца скидка')).toBeVisible();
  await page.getByRole('checkbox', { name: /Ринопластика/ }).check();
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Состав и стоимость подписки' }),
  ).toBeVisible();
  for (let index = 0; index < 5; index++) {
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() =>
        document.querySelector('dialog').contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await page.getByRole('button', { name: 'Закрыть окно' }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('диалог не закрывается от клика по внутреннему отступу', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: /Ринопластика/ }).check();
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.click({ position: { x: 10, y: 10 } });
  await expect(dialog).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).not.toBeVisible();
});

test('ни одно направление не навязано, типы операций входят в группу', async ({
  page,
}) => {
  const section = page.getByRole('region', { name: 'Выбор направлений' });
  const choices = section.getByRole('checkbox');
  await expect(choices).toHaveCount(6);
  await expect(section.getByRole('checkbox', { checked: true })).toHaveCount(0);
  const submit = page.getByRole('button', {
    name: 'Посмотреть состав и стоимость',
  });
  await expect(submit).toBeDisabled();
  const intimate = section.getByRole('checkbox', { name: /Интимная пластика/ });
  await intimate.check();
  await expect(submit).toBeEnabled();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(8900));
  await submit.click();
  await expect(page.getByRole('dialog')).toContainText('Интимная пластика');
  await expect(page.getByRole('dialog')).not.toContainText('Маммопластика');
  await page.keyboard.press('Escape');
  await intimate.uncheck();
  await expect(submit).toBeDisabled();
  await section.getByRole('checkbox', { name: /Лицо \/ шея/ }).check();
  await expect(section.getByText(/Верхние и нижние веки/)).toBeVisible();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(8900));
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('все разовые услуги входят в итог, попап и анимированные суммы', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: /Ринопластика/ }).check();
  await page.getByRole('checkbox', { name: /Маммопластика/ }).check();
  await page
    .getByRole('button', { name: 'Увеличить количество · Менеджер' })
    .click();
  await page.getByRole('button', { name: /\+100 ГБ/ }).click();
  await page
    .getByRole('checkbox', { name: /Инструменты для работы с фото/ })
    .check();
  await page.getByRole('button', { name: /3 месяца/ }).click();
  await page.getByRole('checkbox', { name: /Первичная настройка/ }).check();
  await expect(page.getByTestId('pay-now')).toHaveText(amount(64877));
  await expect(page.locator('.pay-now [aria-hidden="true"]')).toHaveText(
    amount(64877),
  );
  await page.getByRole('checkbox', { name: /Обучение команды/ }).check();
  await page.getByRole('checkbox', { name: /Договоры и согласия/ }).check();
  await expect(page.getByTestId('once-price')).toHaveText(amount(24700));
  await expect(page.locator('.pay-now [aria-hidden="true"]')).toHaveText(
    amount(79677),
  );
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  const dialog = page.getByRole('dialog');
  const oneTime = dialog.getByRole('region', { name: 'Разовые услуги' });
  await expect(oneTime.getByRole('listitem')).toHaveCount(3);
  await expect(oneTime).toContainText('Первичная настройка');
  await expect(oneTime).toContainText('Обучение команды');
  await expect(oneTime).toContainText('Договоры и согласия');
  await expect(dialog.locator('.dialog-total')).toContainText(amount(79677));
  await expect(
    dialog.getByRole('link', { name: 'Оформить подписку' }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Изменить выбор' }).click();
  await page.getByRole('checkbox', { name: /Обучение команды/ }).uncheck();
  await expect(page.locator('.pay-now [aria-hidden="true"]')).toHaveText(
    amount(74777),
  );
  const gap = await page.evaluate(() => {
    const savings = document
      .querySelector('.savings-row')
      .getBoundingClientRect();
    const payment = document
      .querySelector('.payment p')
      .getBoundingClientRect();
    return payment.top - savings.bottom;
  });
  expect(gap).toBeLessThanOrEqual(16);
});

test('скачать PDF с кириллицей, всеми услугами и актуальной суммой', async ({
  page,
}) => {
  await page.getByRole('checkbox', { name: /Ринопластика/ }).check();
  for (const name of [
    /Первичная настройка/,
    /Обучение команды/,
    /Договоры и согласия/,
    /AI-помощник/,
    /База знаний для хирурга/,
    /Инструменты для работы с фото/,
  ]) {
    await page.getByRole('checkbox', { name }).check();
  }
  await page.getByRole('button', { name: /Год/ }).click();
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  const dialog = page.getByRole('dialog');
  const exportPdf = async () => {
    const downloadPromise = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Скачать PDF' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('vivi-subscription.pdf');
    expect(await download.failure()).toBeNull();
    const bytes = await readFile(await download.path());
    expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
    const { text } = await extractText(new Uint8Array(bytes), {
      mergePages: true,
    });
    return text.replaceAll('\u00a0', ' ');
  };
  const text = await exportPdf();
  for (const name of [
    'Ринопластика',
    'Первичная настройка',
    'Обучение команды',
    'Договоры и согласия',
    'AI-помощник',
    'База знаний для хирурга',
    'Инструменты для работы с фото',
  ])
    expect(text).toContain(name);
  for (const amount of ['194 400', '24 700', '64 800', '219 100'])
    expect(text).toContain(amount);
  expect(text).toContain('Скидка 25%');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Изменить выбор' }).click();
  await page.getByRole('checkbox', { name: /Обучение команды/ }).uncheck();
  await page.getByRole('button', { name: 'Месяц', exact: true }).click();
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  const updated = await exportPdf();
  expect(updated).not.toContain('Обучение команды');
  expect(updated).not.toContain('Скидка 25%');
  expect(updated).toContain('41 400');
});

test('новая модель: пробный период, два тарифа, команда и сохранение архива', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Вариант 2 · Простой старт' }).click();
  await expect(
    page.getByText('14 дней бесплатного доступа к платформе.'),
  ).toBeVisible();
  await expect(page.getByText(/Ваши данные можно скачать —/)).toBeVisible();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(4900));
  await page.getByRole('button', { name: /С командой/ }).click();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(7900));
  await page
    .getByRole('button', {
      name: 'Увеличить количество · Дополнительный сотрудник',
    })
    .click();
  await page
    .getByRole('button', {
      name: 'Увеличить количество · Дополнительный сотрудник',
    })
    .click();
  await expect(page.getByTestId('pay-now')).toHaveText(amount(10900));
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  await expect(page.getByRole('dialog')).toContainText(
    'Хирург, ассистент и менеджер',
  );
  await expect(page.getByRole('dialog')).toContainText(
    'Дополнительный сотрудник × 2',
  );
  await expect(page.getByRole('dialog')).toContainText(
    'После 14 бесплатных дней',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Вариант 1 · Архив' }).click();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(8900));
  await page.getByRole('checkbox', { name: /Маммопластика/ }).check();
  await page.getByRole('button', { name: 'Вариант 2 · Простой старт' }).click();
  await expect(page.getByTestId('monthly-price')).toHaveText(amount(10900));
  await page.getByRole('button', { name: 'Вариант 1 · Архив' }).click();
  await expect(
    page.getByRole('checkbox', { name: /Маммопластика/ }),
  ).toBeChecked();
});

test('промокод раскрывается у итога и не меняет цену без проверки', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Вариант 2 · Простой старт' }).click();
  await page
    .getByRole('button', { name: 'Посмотреть состав и стоимость' })
    .click();
  const dialog = page.getByRole('dialog');
  const footer = dialog.locator('.dialog-footer');
  const price = await footer.locator('.dialog-total strong').innerText();
  await expect(dialog.getByRole('textbox', { name: 'Промокод' })).toHaveCount(
    0,
  );
  await footer.getByRole('button', { name: 'Есть промокод?' }).click();
  const input = footer.getByRole('textbox', { name: 'Промокод' });
  await expect(input).toBeInViewport();
  await expect(
    footer.getByRole('button', { name: 'Применить' }),
  ).toBeDisabled();
  await input.fill('PARTNER');
  await footer.getByRole('button', { name: 'Применить' }).click();
  await expect(footer.getByRole('status')).toContainText(
    'будет проверен при оформлении',
  );
  await expect(footer.locator('.dialog-total strong')).toHaveText(price);
  await input.fill('OTHER');
  await expect(footer.getByRole('status')).toHaveCount(0);
  await footer.getByRole('button', { name: 'Скрыть промокод' }).click();
  await expect(input).toHaveCount(0);
});
