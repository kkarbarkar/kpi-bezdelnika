import { expect, test } from '@playwright/test';

test.describe('KPI бездельника — smoke-проверка опубликованной версии', () => {
  test('основной сценарий, сохранение после перезагрузки, редактирование и изоляция аккаунтов', async ({
    page,
  }) => {
    const pageErrors = [];
    const consoleErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Сетевые сбои внешнего погодного API в изолированной среде не должны валить smoke-тест.
        if (!text.includes('open-meteo.com')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.goto('./');
    await expect(page).toHaveTitle(/KPI бездельника/);
    await expect(page.getByText('Отдел мониторинга безделья')).toBeVisible();

    // 1. Регистрация тестового аккаунта А
    await page.getByRole('tab', { name: 'Регистрация' }).click();
    await page.getByLabel('Имя').fill('Анна Тест');
    await page.getByLabel('Email').fill('smoke-a@example.test');
    await page.getByLabel('Пароль').fill('TestPass123');
    await page.getByRole('button', { name: 'Оформиться в штат' }).click();

    await expect(page.getByText('Привет, Анна Тест!')).toBeVisible();

    // Проверяем, что 3D-эмодзи загрузились (нет сломанных относительных путей на GitHub Pages)
    const brokenImages = await page.evaluate(() =>
      Array.from(document.images)
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src),
    );
    expect(brokenImages).toEqual([]);

    // Проверяем, что блок «Погодная амнистия» отображается
    await expect(page.getByRole('heading', { name: 'Погодная амнистия' })).toBeVisible();

    // 2. +1 до Over budget на метрике «Ещё 5 минут» (лимит 3)
    const plusBtn = page.getByRole('button', { name: 'Плюс один: Ещё 5 минут' });
    for (let i = 0; i < 4; i += 1) {
      await plusBtn.click();
    }
    await expect(page.getByText('Over budget · 134%')).toBeVisible();

    // 3. Добавление и редактирование собственной метрики
    await page.getByRole('button', { name: '+ Новая метрика' }).click();
    await page.getByLabel('Название').fill('Сказала начну завтра');
    await page.getByLabel('Дневной лимит').fill('2');
    await page.getByRole('button', { name: 'Утвердить' }).click();
    await expect(page.getByText('Сказала начну завтра')).toBeVisible();

    await page.getByRole('button', { name: 'Редактировать KPI „Сказала начну завтра“' }).click();
    await page.getByLabel('Название').fill('Начну с понедельника');
    await page.getByRole('button', { name: 'Сохранить' }).click();
    await expect(page.getByText('Начну с понедельника')).toBeVisible();

    // 4. Перезагрузка страницы — сессия, новая метрика и счётчик сохраняются
    await page.reload();
    await expect(page.getByText('Привет, Анна Тест!')).toBeVisible();
    await expect(page.getByText('Начну с понедельника')).toBeVisible();
    await expect(page.getByText('Over budget · 134%')).toBeVisible();

    // 5. Выход и вход вторым тестовым аккаунтом Б — чужие записи не видны
    await page.getByRole('button', { name: 'Выйти' }).click();
    await expect(page.getByText('Отдел мониторинга безделья')).toBeVisible();

    await page.getByRole('tab', { name: 'Регистрация' }).click();
    await page.getByLabel('Имя').fill('Борис Тест');
    await page.getByLabel('Email').fill('smoke-b@example.test');
    await page.getByLabel('Пароль').fill('OtherPass456');
    await page.getByRole('button', { name: 'Оформиться в штат' }).click();

    await expect(page.getByText('Привет, Борис Тест!')).toBeVisible();
    await expect(page.getByText('Начну с понедельника')).toHaveCount(0);
    await expect(page.getByText('Over budget · 134%')).toHaveCount(0);

    // 6. Проверка единой ошибки входа при неверном пароле (анти-перебор)
    await page.getByRole('button', { name: 'Выйти' }).click();
    await page.getByLabel('Email').fill('smoke-a@example.test');
    await page.getByLabel('Пароль').fill('WrongPass999');
    await page.getByRole('button', { name: 'Пройти проверку' }).click();
    await expect(page.getByText('Неверный email или пароль.')).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
