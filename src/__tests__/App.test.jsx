import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import { register } from '../auth.js';

function mockWeatherFetch({ temperature = -3, weatherCode = 71 } = {}) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      current: { temperature_2m: temperature, weather_code: weatherCode },
    }),
  });
}

describe('KPI бездельника — ключевые сценарии UI', () => {
  beforeEach(() => {
    mockWeatherFetch();
  });

  it('registers a user, tracks +1/-1 into Over budget, adds/edits/deletes a KPI, and isolates users', async () => {
    const user = userEvent.setup();
    await register({ name: 'Анна', email: 'anna@office.ru', password: 'password123' }, { delayMs: 0 });

    const { unmount } = render(<App />);

    // 1. Дашборд загрузился с приветствием и стартовыми метриками
    expect(screen.getByText('Привет, Анна!')).toBeInTheDocument();
    const plusFiveMore = screen.getByRole('button', { name: 'Плюс один: Ещё 5 минут' });
    const minusFiveMore = screen.getByRole('button', { name: 'Минус один: Ещё 5 минут' });
    expect(minusFiveMore).toBeDisabled();

    // 2. 4 клика по «Ещё 5 минут» (лимит 3) -> Over budget · 134%
    for (let i = 0; i < 4; i += 1) {
      await user.click(plusFiveMore);
    }
    expect(screen.getByText('Over budget · 134%')).toBeInTheDocument();
    expect(minusFiveMore).toBeEnabled();

    // 3. Погодная амнистия (+50% к лимитам): 3 -> 5, 4/5 = 80% Used (больше не Over budget)
    const amnestyBtn = await screen.findByRole('button', {
      name: /Применить амнистию/i,
    });
    await user.click(amnestyBtn);
    expect(screen.queryByText('Over budget · 134%')).not.toBeInTheDocument();
    expect(screen.getByText('80% Used')).toBeInTheDocument();

    // Отключаем амнистию обратно -> базовый лимит 3 на месте
    await user.click(screen.getByRole('button', { name: /Отключить погодную амнистию/i }));
    expect(screen.getByText('Over budget · 134%')).toBeInTheDocument();

    // 4. Добавление новой метрики + проверка валидации дубля и некорректного лимита
    await user.click(screen.getByRole('button', { name: '+ Новая метрика' }));
    const nameInput = screen.getByLabelText('Название');
    const limitInput = screen.getByLabelText('Дневной лимит');

    await user.type(nameInput, 'ещё 5 МИНУТ');
    await user.type(limitInput, '5');
    await user.click(screen.getByRole('button', { name: 'Утвердить' }));
    expect(screen.getByText(/уже существует/i)).toBeInTheDocument();

    await user.clear(nameInput);
    await user.type(nameInput, 'Сказала начну с понедельника');
    await user.clear(limitInput);
    await user.type(limitInput, '1000');
    await user.click(screen.getByRole('button', { name: 'Утвердить' }));
    expect(screen.getByText(/от 1 до 999/i)).toBeInTheDocument();

    await user.clear(limitInput);
    await user.type(limitInput, '2');
    await user.click(screen.getByRole('button', { name: 'Утвердить' }));
    expect(screen.getByText('Сказала начну с понедельника')).toBeInTheDocument();

    // 5. Редактирование существующей метрики (доп. функция)
    await user.click(
      screen.getByRole('button', { name: 'Редактировать KPI „Сказала начну с понедельника“' }),
    );
    const editName = screen.getByLabelText('Название');
    await user.clear(editName);
    await user.type(editName, 'Понедельник перенесён');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getByText('Понедельник перенесён')).toBeInTheDocument();

    // 6. Перемонтирование (аналог перезагрузки страницы) — сессия и новая метрика сохранились
    unmount();
    render(<App />);
    expect(screen.getByText('Привет, Анна!')).toBeInTheDocument();
    expect(screen.getByText('Понедельник перенесён')).toBeInTheDocument();

    // 7. Удаление метрики через окно подтверждения: «Отмена» оставляет, «Ликвидировать» удаляет
    await user.click(screen.getByRole('button', { name: 'Удалить KPI „Понедельник перенесён“' }));
    expect(screen.getByText(/Ликвидировать KPI „Понедельник перенесён“\?/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(screen.getByText('Понедельник перенесён')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Удалить KPI „Понедельник перенесён“' }));
    await user.click(screen.getByRole('button', { name: 'Ликвидировать' }));
    expect(screen.queryByText('Понедельник перенесён')).not.toBeInTheDocument();

    // Добавим метрику для проверки изоляции с пользователем Б
    await user.click(screen.getByRole('button', { name: '+ Новая метрика' }));
    await user.type(screen.getByLabelText('Название'), 'Секретный KPI Анны');
    await user.type(screen.getByLabelText('Дневной лимит'), '4');
    await user.click(screen.getByRole('button', { name: 'Утвердить' }));
    expect(screen.getByText('Секретный KPI Анны')).toBeInTheDocument();

    // 8. Выход и вход второго пользователя — данные Анны не видны
    await user.click(screen.getByRole('button', { name: 'Выйти' }));
    expect(screen.getByText('Отдел мониторинга безделья')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Регистрация' }));
    await user.type(screen.getByLabelText('Имя'), 'Борис');
    await user.type(screen.getByLabelText('Email'), 'boris@office.ru');
    await user.type(screen.getByLabelText('Пароль'), 'secret789');
    await user.click(screen.getByRole('button', { name: 'Оформиться в штат' }));

    await waitFor(() => expect(screen.getByText('Привет, Борис!')).toBeInTheDocument(), {
      timeout: 3000,
    });
    expect(screen.queryByText('Секретный KPI Анны')).not.toBeInTheDocument();
  });

  it('logs out automatically when session is cleared in another browser tab', async () => {
    await register({ name: 'Таня', email: 'tanya@office.ru', password: 'password123' }, { delayMs: 0 });
    render(<App />);
    expect(screen.getByText('Привет, Таня!')).toBeInTheDocument();

    window.localStorage.removeItem('kpi-bezdelnika:session');
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'kpi-bezdelnika:session', newValue: null }),
      );
    });

    expect(await screen.findByText('Отдел мониторинга безделья')).toBeInTheDocument();
  });

  it('shows graceful fallback when weather API fails', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network down'));
    await register({ name: 'Олег', email: 'oleg@office.ru', password: 'password123' }, { delayMs: 0 });
    render(<App />);

    expect(
      await screen.findByText(/Не удалось получить погоду\. Действуют стандартные лимиты\./),
    ).toBeInTheDocument();
  });
});
