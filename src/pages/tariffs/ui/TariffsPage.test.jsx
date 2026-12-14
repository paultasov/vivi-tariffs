import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TariffsPage } from './TariffsPage';
const rub = (value) =>
  `${value.toLocaleString('ru-RU').replaceAll('\u00a0', ' ')} ₽`;

describe('Конструктор тарифов', () => {
  it('пересчитывает состав, скидку и сбрасывает настройки', async () => {
    const user = userEvent.setup();
    render(<TariffsPage initialVersion="archive" />);
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(8900));
    const directionChoices = within(
      screen.getByRole('region', { name: 'Выбор направлений' }),
    ).getAllByRole('checkbox');
    expect(directionChoices).toHaveLength(6);
    expect(directionChoices.every((input) => !input.checked)).toBe(true);
    await user.click(screen.getByRole('checkbox', { name: /Маммопластика/ }));
    await user.click(screen.getByRole('checkbox', { name: /Ринопластика/ }));
    await user.click(
      screen.getByRole('button', { name: 'Увеличить количество · Менеджер' }),
    );
    await user.click(screen.getByRole('button', { name: /\+100 ГБ/ }));
    await user.click(screen.getByRole('button', { name: /Год/ }));
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(12293));
    expect(screen.getByTestId('pay-now')).toHaveTextContent(rub(147510));
    await user.click(
      screen.getByRole('button', { name: 'Сбросить настройки' }),
    );
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(8900));
    expect(
      screen.getByRole('spinbutton', { name: 'Менеджер · количество' }),
    ).toHaveValue(0);
    expect(
      screen.getByRole('button', { name: 'Месяц', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('позволяет начать с любого направления и продолжить только после выбора', async () => {
    const user = userEvent.setup();
    render(<TariffsPage initialVersion="archive" />);
    const submit = screen.getByRole('button', {
      name: 'Посмотреть состав и стоимость',
    });
    expect(submit).toBeDisabled();
    expect(
      screen.getByRole('link', { name: 'Выберите хотя бы одно направление' }),
    ).toBeVisible();
    const body = screen.getByRole('checkbox', { name: /^Тело/ });
    await user.click(body);
    expect(submit).toBeEnabled();
    expect(body.closest('label')).toHaveTextContent('Включено');
    await user.click(screen.getByRole('checkbox', { name: /Ринопластика/ }));
    expect(body.closest('label')).toHaveTextContent('Включено');
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(12900));
    await user.click(body);
    const nose = screen.getByRole('checkbox', { name: /Ринопластика/ });
    expect(nose.closest('label')).toHaveTextContent('Включено');
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(8900));
    await user.click(nose);
    expect(submit).toBeDisabled();
    expect(
      screen.getByRole('link', { name: 'Выберите хотя бы одно направление' }),
    ).toBeVisible();
  });

  it('учитывает AI-помощника и фотоинструменты ежемесячно, а настройку разово', async () => {
    const user = userEvent.setup();
    render(<TariffsPage initialVersion="archive" />);
    await user.click(screen.getByRole('checkbox', { name: /Ринопластика/ }));
    await user.click(
      screen.getByRole('checkbox', { name: /Первичная настройка/ }),
    );
    await user.click(screen.getByRole('checkbox', { name: /AI-помощник/ }));
    await user.click(
      screen.getByRole('checkbox', { name: /Инструменты для работы с фото/ }),
    );
    expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(16700));
    expect(screen.getByTestId('pay-now')).toHaveTextContent(rub(26600));
    await user.click(
      screen.getByRole('button', { name: 'Посмотреть состав и стоимость' }),
    );
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', {
        name: 'Состав и стоимость подписки',
      }),
    ).toBeVisible();
    expect(within(dialog).getByText(rub(26600))).toBeVisible();
    await user.click(
      within(dialog).getByRole('button', { name: 'Изменить выбор' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('добавляет все разовые услуги и удаляет их из итога без изменения месячной цены', async () => {
    const user = userEvent.setup();
    render(<TariffsPage initialVersion="archive" />);
    await user.click(screen.getByRole('checkbox', { name: /Ринопластика/ }));
    await user.click(screen.getByRole('button', { name: /Год/ }));
    for (const [name, once, payNow] of [
      [/Первичная настройка/, 9900, 90000],
      [/Обучение команды/, 14800, 94900],
      [/Договоры и согласия/, 24700, 104800],
      [/Обучение команды/, 19800, 99900],
      [/Первичная настройка/, 9900, 90000],
      [/Договоры и согласия/, 0, 80100],
    ]) {
      await user.click(screen.getByRole('checkbox', { name }));
      expect(screen.getByTestId('once-price')).toHaveTextContent(rub(once));
      expect(screen.getByTestId('pay-now')).toHaveTextContent(rub(payNow));
      expect(screen.getByTestId('monthly-price')).toHaveTextContent(rub(6675));
    }
  });
});
