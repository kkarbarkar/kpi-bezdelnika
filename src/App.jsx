import { useEffect, useReducer, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Separator } from '@/components/ui/separator';
import { createDemoState, createMetricId, loadState, saveState } from './storage.js';
import { dateKey } from './dates.js';
import Header from './components/Header.jsx';
import MetricCard from './components/MetricCard.jsx';
import AddMetricModal from './components/AddMetricModal.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import WeeklyChart from './components/WeeklyChart.jsx';

function setCount(state, day, metricId, value) {
  const dayCounts = state.counts[day] ?? {};
  return {
    ...state,
    counts: { ...state.counts, [day]: { ...dayCounts, [metricId]: value } },
  };
}

function reducer(state, action) {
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
    case 'reset':
      return action.state;
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [isModalOpen, setModalOpen] = useState(false);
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
  const todayCounts = state.counts[today] ?? {};
  const hasMetrics = state.metrics.length > 0;

  useEffect(() => {
    saveState(state);
  }, [state]);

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
    setModalOpen(true);
  }

  function handleAdd({ name, limit }) {
    dispatch({ type: 'addMetric', metric: { id: createMetricId(), name, limit } });
    setModalOpen(false);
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
      <Header metrics={state.metrics} todayCounts={todayCounts} />

      <main>
        <section className="mb-8" aria-labelledby="today-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="today-title" className="text-lg font-semibold">
              KPI на сегодня
            </h2>
            {hasMetrics && <Button onClick={openAddModal}>+ Новая метрика</Button>}
          </div>
          {hasMetrics ? (
            <div className="metrics-grid">
              {state.metrics.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  count={todayCounts[metric.id] ?? 0}
                  onIncrement={() => changeCount('increment', metric.id)}
                  onDecrement={() => changeCount('decrement', metric.id)}
                  onDelete={(event) => {
                    rememberOpener(event);
                    setConfirmRequest({ kind: 'delete', metric });
                  }}
                />
              ))}
            </div>
          ) : (
            <Empty className="border bg-card p-8 md:p-8">
              <EmptyHeader>
                <EmptyTitle>KPI не назначены</EmptyTitle>
                <EmptyDescription>Отдел мониторинга безделья ожидает ваших показателей.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button onClick={openAddModal}>Назначить первый KPI</Button>
                <Button
                  variant="link"
                  className="h-auto p-0 text-muted-foreground underline hover:text-foreground"
                  onClick={restoreDefaults}
                >
                  Вернуть стартовый набор
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </section>

        <section className="mb-8">
          <WeeklyChart metrics={state.metrics} counts={state.counts} today={today} />
        </section>
      </main>

      <footer>
        <Separator className="mb-4" />
        <Button
          variant="link"
          className="h-auto p-0 text-muted-foreground underline hover:text-foreground"
          onClick={(event) => {
            rememberOpener(event);
            setConfirmRequest({ kind: 'reset' });
          }}
        >
          Сбросить данные
        </Button>
      </footer>

      <AddMetricModal
        open={isModalOpen}
        existingNames={state.metrics.map((m) => m.name)}
        onSubmit={handleAdd}
        onClose={() => setModalOpen(false)}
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
        message="Метрики вернутся к стартовому набору, история заменится демо-данными."
        confirmLabel="Сбросить"
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
        onCloseAutoFocus={returnFocus}
      />
    </div>
  );
}
