# KPI бездельника

**Опубликованная версия (HTTPS):** https://kkarbarkar.github.io/kpi-bezdelnika/

«Очень серьёзный корпоративный дашборд» для шуточных метрик прокрастинации: учёт дневных лимитов, переход в `Over budget`, недельный отчёт, рейтинг «Топ безделья недели», внешняя «Погодная амнистия» (Open-Meteo API) и раздельные профили пользователей.

## Возможности
- **Вход и регистрация пользователей** с раздельным хранением данных (`kpi-bezdelnika:v1:<userId>`) — второй аккаунт не видит записи первого.
- **Учёт KPI на сегодня:** отметки `+1` / `−1`, полукруглая шкала расхода, статусы `On track` / `At risk` / `Over budget`, фильтры-пилюли по уровню расхода.
- **Управление метриками:** добавление новых KPI, **редактирование** существующих (название и лимит с сохранением истории), удаление и сброс с подтверждением (`AlertDialog`).
- **Погодная амнистия (внешний API Open-Meteo):** запрашивает актуальную погоду для выбранного города (без API-ключей) и при осадках, морозе или пасмурности позволяет включить временный модификатор **+50% к дневным лимитам**, не меняя базовые значения в хранилище.
- **Недельная аналитика:** столбчатый график «Отчёт за неделю» за 7 дней и «Топ безделья недели».
- **Синхронизация между вкладками браузера:** выход и изменения метрик синхронизируются через `storage`-события.

## Быстрый старт (локально)

Требуется **Node.js 20+** и **npm**.

```bash
npm install
npm run dev
```

Приложение откроется на `http://localhost:5173`. Переменные окружения для запуска не обязательны (опциональные параметры без секретов перечислены в [.env.example](.env.example)).

## Сборка и запуск тестов

```bash
# Сборка production-версии в dist/
npm run build

# Локальный предпросмотр production-сборки
npm run preview

# Unit- и компонентные тесты (Vitest + React Testing Library)
npm test

# Smoke-тест в реальном браузере (Playwright) против локальной сборки
npx playwright install chromium
npm run test:smoke

# Smoke-тест против опубликованной HTTPS-версии
PLAYWRIGHT_BASE_URL=https://kkarbarkar.github.io/kpi-bezdelnika/ npm run test:smoke
```

## CI/CD и публикация

Настроен пайплайн GitHub Actions ([.github/workflows/ci-deploy.yml](.github/workflows/ci-deploy.yml)) из трёх этапов:
1. **Tests, Security Audit & Build (`test-and-build`)** — запускается на PR и `push` в `main`: `npm ci`, `npm audit --audit-level=high`, `npm test` (Vitest + React Testing Library) и `npm run build` с путём под GitHub Pages.
2. **Deploy to GitHub Pages (`deploy`)** — автоматическая публикация проверенной сборки по HTTPS при `push` в `main`.
3. **Post-Deploy Playwright Smoke Test (`smoke`)** — автоматически открывает опубликованный HTTPS-адрес в Chromium, проходит регистрацию аккаунта А, `+1` до `Over budget`, добавление и редактирование метрики, проверяет сохранение после перезагрузки страницы, изоляцию данных аккаунта Б и единое сообщение ошибки входа.

## Безопасность

Полный отчёт аудита, найденные проблемы и внесённые исправления описаны в [SECURITY_AUDIT.md](SECURITY_AUDIT.md):
- переход с несолёного `SHA-256` на **PBKDF2-HMAC-SHA256** (100 000 итераций + уникальная 16-байтная соль);
- защита от перебора email (единое сообщение ошибки + throttling после 5 неудачных попыток);
- строгая санитизация `localStorage` (защита от prototype pollution и битых данных);
- строгий `Content-Security-Policy` (`script-src 'self'`) в production-сборке и `referrer="no-referrer"`;
- генерация ID через `crypto.randomUUID()`;
- проверка истории Git на отсутствие секретов и личных данных.

## Документация проекта
- [PRD.md](PRD.md) — продуктовые требования и журнал этапов
- [DESIGN.md](DESIGN.md) — дизайн-система Lavender Office
- [ARCHITECTURE.md](ARCHITECTURE.md) — архитектура и схема данных
- [SECURITY_AUDIT.md](SECURITY_AUDIT.md) — отчёт аудита безопасности
