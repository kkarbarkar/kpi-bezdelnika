import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Separator } from '@/components/ui/separator';
import {
  SESSION_KEY,
  createDemoState,
  createMetricId,
  getStateKey,
  loadState,
  loadWeatherPrefs,
  saveState,
  saveWeatherPrefs,
} from './storage.js';
import { assetUrl } from './assets.js';
import { dateKey } from './dates.js';
import Header from './components/Header.jsx';
import MetricCard from './components/MetricCard.jsx';
import AddMetricModal from './components/AddMetricModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import WeeklyChart from './components/WeeklyChart.jsx';
import PromoCard from './components/PromoCard.jsx';
import HeroCard from './components/HeroCard.jsx';
import StatTiles from './components/StatTiles.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import WeatherAmnestyCard from './components/WeatherAmnestyCard.jsx';
import { countOverBudget, getDayStatus, getTodayTotal, getWeeklyByMetric } from './summary.js';
import LoginScreen from './components/LoginScreen.jsx';
import LevelFilter from './components/LevelFilter.jsx';
import { getUsage } from './usage.js';
import { getCurrentUser, logout } from './auth.js';
import { fetchCityWeather, getEffectiveLimit } from './weather.js';

function setCount(state, day, metricId, value) {
  const dayCounts = state.counts[day] ?? {};
  return {
    ...state,
    counts: { ...state.counts, [day]: { ...dayCounts, [metricId]: value } },
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'increment': {
      const current = state.counts[action.day]?.[action.metricId] ?? 0;
      return setCount(state, action.day, action.metricId, current + 1);
    }
    case 'decrement': {
      const current = state.counts[action.day]?.[action.metricId] ?? 0;
      if (current <= 0) return state;
      return setCount(state, action.day, action.metricId, current - 1);
    }
    case 'addMetric':
      return { ...state, metrics: [...state.metrics, action.metric] };
    case 'editMetric':
      return {
        ...state,
        metrics: state.metrics.map((m) =>
          m.id === action.metricId ? { ...m, name: action.name, limit: action.limit } : m,
        ),
      };
    case 'deleteMetric': {
      // Вместе с метрикой удаляется её история.
      const counts = {};
      for (const [day, values] of Object.entries(state.counts)) {
        const rest = { ...values };
        delete rest[action.metricId];
        counts[day] = rest;
      }
      return {
        ...state,
        metrics: state.metrics.filter((m) => m.id !== action.metricId),
        counts,
      };
    }
    case 'syncExternal':
    case 'reset':
      return action.state;
    default:
      return state;
  }
}

// Корень: нет сессии — экран входа, есть — дашборд этого пользователя.
// key={user.id}: при смене пользователя дашборд монтируется заново со своими данными.
export default function App() {
  const [user, setUser] = useState(getCurrentUser);

  // Синхронизация сессии между вкладками браузера (выход/смена аккаунта в другой вкладке).
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === SESSION_KEY || event.key === null) {
        setUser(getCurrentUser());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  if (!user) return <LoginScreen onSignedIn={setUser} />;

  return (
    <Dashboard
      key={user.id}
      user={user}
      onLogout={() => {
        logout();
        setUser(null);
      }}
    />
  );
}

function Dashboard({ user, onLogout }) {
  const [state, dispatch] = useReducer(reducer, user.id, loadState);
  // Карточки, которые были при открытии дашборда, появляются без анимации; новые — fade + scale.
  const initialMetricIds = useRef(new Set(state.metrics.map((m) => m.id)));
  // Фильтр по уровню расхода — только отображение, не сохраняется. После первой смены фильтра
  // карточки появляются с fade + scale (сетка перемонтируется по key).
  const [levelFilter, setLevelFilter] = useState('all');
  const [filterTouched, setFilterTouched] = useState(false);
  // Модалка метрики: null (закрыта), { mode: 'add' } или { mode: 'edit', metric }.
  const [metricModal, setMetricModal] = useState(null);
  // Что ждёт подтверждения: { kind: 'delete', metric } или { kind: 'reset' }.
  const [confirmRequest, setConfirmRequest] = useState(null);
  // Последний запрос нужен, чтобы текст окна не пропадал во время анимации закрытия.
  const lastConfirmRef = useRef(null);
  if (confirmRequest) lastConfirmRef.current = confirmRequest;
  const shownConfirm = confirmRequest ?? lastConfirmRef.current;
  // Кнопка, которая открыла окно: после закрытия фокус возвращается на неё.
  const openerRef = useRef(null);
  // Текущий день. Сам обновляется после полуночи, даже если ничего не нажимать.
  const [today, setToday] = useState(() => dateKey());

  // Погодная амнистия (внешний API Open-Meteo).
  const [weatherPrefs, setWeatherPrefs] = useState(loadWeatherPrefs);
  const [weather, setWeather] = useState(null);
  const [weatherStatus, setWeatherStatus] = useState('loading');
  const [weatherNonce, setWeatherNonce] = useState(0);

  const loadWeather = useCallback(() => {
    setWeatherNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    saveWeatherPrefs(weatherPrefs);
  }, [weatherPrefs]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setWeatherStatus('loading');
    fetchCityWeather(weatherPrefs.cityId, { signal: controller.signal })
      .then((result) => {
        if (cancelled) return;
        setWeather(result);
        setWeatherStatus('ready');
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setWeatherStatus('error');
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [weatherPrefs.cityId, weatherNonce]);

  const limitMultiplier =
    weather?.amnesty?.eligible && weatherPrefs.amnestyEnabled ? weather.amnesty.multiplier : 1;

  const todayCounts = state.counts[today] ?? {};
  const hasMetrics = state.metrics.length > 0;
  const todayTotal = getTodayTotal(state.metrics, todayCounts);
  const weekly = getWeeklyByMetric(state.metrics, state.counts);
  const weekTotal = weekly.reduce((sum, row) => sum + row.total, 0);
  const cards = state.metrics.map((metric, index) => {
    const count = todayCounts[metric.id] ?? 0;
    const effectiveLimit = getEffectiveLimit(metric.limit, limitMultiplier);
    return { metric, effectiveLimit, index, count, level: getUsage(count, effectiveLimit).level };
  });
  const filterCounts = { all: cards.length, ok: 0, warning: 0, danger: 0 };
  for (const card of cards) filterCounts[card.level] += 1;
  const visibleCards =
    levelFilter === 'all' ? cards : cards.filter((card) => card.level === levelFilter);

  const skipNextSaveRef = useRef(false);

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    saveState(user.id, state);
  }, [user.id, state]);

  // Синхронизация метрик и отметок между открытыми вкладками одного пользователя.
  useEffect(() => {
    const key = getStateKey(user.id);
    function handleStorage(event) {
      if (event.key === key) {
        skipNextSaveRef.current = true;
        dispatch({ type: 'syncExternal', state: loadState(user.id) });
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [user.id]);

  useEffect(() => {
    const syncDay = () => setToday(dateKey());
    const timer = window.setInterval(syncDay, 30_000);
    document.addEventListener('visibilitychange', syncDay);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncDay);
    };
  }, []);

  // День берём в момент клика, а не при отрисовке: отметка в 00:01 уйдёт в новый день.
  function changeCount(type, metricId) {
    const day = dateKey();
    setToday(day);
    dispatch({ type, day, metricId });
  }

  function restoreDefaults() {
    dispatch({ type: 'reset', state: createDemoState() });
  }

  function rememberOpener(event) {
    openerRef.current = event?.currentTarget ?? null;
  }

  // Если открывшей кнопки больше нет (например, удалили карточку), фокус остаётся на странице.
  function returnFocus(event) {
    event.preventDefault();
    const opener = openerRef.current;
    if (opener?.isConnected) opener.focus();
  }

  function openAddModal(event) {
    rememberOpener(event);
    setMetricModal({ mode: 'add' });
  }

  function openEditModal(metric, event) {
    rememberOpener(event);
    setMetricModal({ mode: 'edit', metric });
  }

  function handleSaveMetric({ name, limit }) {
    if (metricModal?.mode === 'edit') {
      dispatch({ type: 'editMetric', metricId: metricModal.metric.id, name, limit });
    } else {
      dispatch({ type: 'addMetric', metric: { id: createMetricId(), name, limit } });
    }
    setMetricModal(null);
  }

  function handleConfirm() {
    if (confirmRequest?.kind === 'delete') {
      dispatch({ type: 'deleteMetric', metricId: confirmRequest.metric.id });
    } else if (confirmRequest?.kind === 'reset') {
      restoreDefaults();
    }
    setConfirmRequest(null);
  }

  const closeConfirm = () => setConfirmRequest(null);

  return (
    <div className="app">
      <Header user={user} onLogout={onLogout} />

      <HeroCard
        name={user.name}
        total={todayTotal}
        status={getDayStatus(state.metrics, todayCounts, limitMultiplier)}
      />

      <div className="mt-5 mb-5">
        <StatTiles
          today={todayTotal}
          over={countOverBudget(state.metrics, todayCounts, limitMultiplier)}
          week={weekTotal}
        />
      </div>

      <WeatherAmnestyCard
        cityId={weatherPrefs.cityId}
        onCityChange={(cityId) => setWeatherPrefs((prev) => ({ ...prev, cityId }))}
        weather={weather}
        status={weatherStatus}
        amnestyEnabled={weatherPrefs.amnestyEnabled}
        onToggleAmnesty={() =>
          setWeatherPrefs((prev) => ({ ...prev, amnestyEnabled: !prev.amnestyEnabled }))
        }
        onRefresh={loadWeather}
      />

      <main className="flex flex-col gap-8">
        <section aria-labelledby="today-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="today-title" className="text-xl font-semibold">
              KPI на сегодня
            </h2>
            {hasMetrics && (
              <Button variant="accent" onClick={openAddModal}>
                + Новая метрика
              </Button>
            )}
          </div>
          {hasMetrics ? (
            <>
              <LevelFilter
                value={levelFilter}
                counts={filterCounts}
                onChange={(next) => {
                  setLevelFilter(next);
                  setFilterTouched(true);
                }}
              />
              {visibleCards.length === 0 ? (
                <p className="animate-appear rounded-card bg-background px-6 py-10 text-center text-muted-foreground">
                  Здесь пока никого. Отдел доволен.
                </p>
              ) : (
                <div className="metrics-grid" key={levelFilter}>
                  {visibleCards.map(({ metric, effectiveLimit, index, count }) => (
                    <MetricCard
                      key={metric.id}
                      metric={metric}
                      effectiveLimit={effectiveLimit}
                      index={index}
                      appear={filterTouched || !initialMetricIds.current.has(metric.id)}
                      count={count}
                      onIncrement={() => changeCount('increment', metric.id)}
                      onDecrement={() => changeCount('decrement', metric.id)}
                      onEdit={(event) => openEditModal(metric, event)}
                      onDelete={(event) => {
                        rememberOpener(event);
                        setConfirmRequest({ kind: 'delete', metric });
                      }}
                    />
                  ))}
                  {levelFilter === 'all' && (
                    <button
                      type="button"
                      onClick={openAddModal}
                      className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed border-border bg-background/60 p-6 text-muted-foreground transition-[border-color,background-color,color,translate] duration-200 hover:border-primary/40 hover:bg-primary-soft/40 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:outline-none motion-safe:hover:-translate-y-0.5"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-12 items-center justify-center rounded-full bg-card shadow-xs"
                      >
                        <Plus className="size-6" />
                      </span>
                      <span className="text-[15px] font-semibold">Добавить новый KPI</span>
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            // empty-hero (DESIGN.md): единственный градиент в интерфейсе.
            <Empty className="gap-5 rounded-card bg-linear-to-br from-hero-from to-hero-to p-10 text-white md:p-10">
              <EmptyHeader className="gap-3">
                <img
                  src={assetUrl('emoji/sleeping_face_3d.png')}
                  alt=""
                  aria-hidden="true"
                  width={96}
                  height={96}
                  className="size-24"
                />
                <EmptyTitle
                  className="font-display text-[32px] leading-[1.1] font-extrabold tracking-[-0.01em] text-white italic"
                  role="heading"
                  aria-level={3}
                >
                  KPI не назначены
                </EmptyTitle>
                <EmptyDescription className="text-base text-white/90">
                  Отдел мониторинга безделья ожидает ваших показателей.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="gap-3">
                <Button variant="accent" onClick={openAddModal}>
                  Назначить первый KPI
                </Button>
                <Button
                  variant="link"
                  size="inline"
                  className="text-white hover:text-white/80"
                  onClick={restoreDefaults}
                >
                  Вернуть стартовый набор
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </section>

        <section aria-label="Аналитика за неделю" className="analytics-grid">
          <WeeklyChart metrics={state.metrics} counts={state.counts} today={today} />
          <Leaderboard weekly={weekly} />
        </section>

        {/* Без метрик промо «Перевыполняете план?» противоречит «KPI не назначены» — скрываем. */}
        {hasMetrics && <PromoCard />}
      </main>

      <footer className="mt-10">
        <Separator className="mb-4" />
        <Button
          variant="link"
          size="inline"
          onClick={(event) => {
            rememberOpener(event);
            setConfirmRequest({ kind: 'reset' });
          }}
        >
          Сбросить данные
        </Button>
      </footer>

      <AddMetricModal
        open={Boolean(metricModal)}
        initialMetric={metricModal?.mode === 'edit' ? metricModal.metric : null}
        existingNames={state.metrics.map((m) => m.name)}
        amnestyActive={limitMultiplier > 1}
        onSubmit={handleSaveMetric}
        onClose={() => setMetricModal(null)}
        onCloseAutoFocus={returnFocus}
      />

      <ConfirmModal
        open={confirmRequest?.kind === 'delete'}
        title={
          shownConfirm?.kind === 'delete'
            ? `Ликвидировать KPI „${shownConfirm.metric.name}“?`
            : ''
        }
        message="Отчётность будет утеряна."
        confirmLabel="Ликвидировать"
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
        onCloseAutoFocus={returnFocus}
      />

      <ConfirmModal
        open={confirmRequest?.kind === 'reset'}
        title="Сбросить данные?"
        message="Метрики вернутся к стартовому набору, история отметок очистится."
        confirmLabel="Сбросить"
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
        onCloseAutoFocus={returnFocus}
      />
    </div>
  );
}
