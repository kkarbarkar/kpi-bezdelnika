import { useEffect, useReducer, useState } from 'react';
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

  function handleAdd({ name, limit }) {
    dispatch({ type: 'addMetric', metric: { id: createMetricId(), name, limit } });
    setModalOpen(false);
  }

  function handleConfirm() {
    if (confirmRequest.kind === 'delete') {
      dispatch({ type: 'deleteMetric', metricId: confirmRequest.metric.id });
    } else {
      restoreDefaults();
    }
    setConfirmRequest(null);
  }

  const closeConfirm = () => setConfirmRequest(null);

  return (
    <div className="app">
      <Header metrics={state.metrics} todayCounts={todayCounts} />

      <main>
        <section className="section" aria-labelledby="today-title">
          <div className="section__head">
            <h2 id="today-title" className="section__title">
              KPI на сегодня
            </h2>
            {hasMetrics && (
              <button type="button" className="btn btn--primary" onClick={() => setModalOpen(true)}>
                + Новая метрика
              </button>
            )}
          </div>
          {hasMetrics ? (
            <div className="grid">
              {state.metrics.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  count={todayCounts[metric.id] ?? 0}
                  onIncrement={() => changeCount('increment', metric.id)}
                  onDecrement={() => changeCount('decrement', metric.id)}
                  onDelete={() => setConfirmRequest({ kind: 'delete', metric })}
                />
              ))}
            </div>
          ) : (
            <div className="empty">
              <p className="empty__title">KPI не назначены</p>
              <p className="empty__text">Отдел мониторинга безделья ожидает ваших показателей.</p>
              <div className="empty__actions">
                <button type="button" className="btn btn--primary" onClick={() => setModalOpen(true)}>
                  Назначить первый KPI
                </button>
                <button type="button" className="link-button" onClick={restoreDefaults}>
                  Вернуть стартовый набор
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="section">
          <WeeklyChart metrics={state.metrics} counts={state.counts} today={today} />
        </section>
      </main>

      <footer className="footer">
        <button
          type="button"
          className="link-button"
          onClick={() => setConfirmRequest({ kind: 'reset' })}
        >
          Сбросить данные
        </button>
      </footer>

      {isModalOpen && (
        <AddMetricModal
          existingNames={state.metrics.map((m) => m.name)}
          onSubmit={handleAdd}
          onClose={() => setModalOpen(false)}
        />
      )}

      {confirmRequest?.kind === 'delete' && (
        <ConfirmModal
          title={`Ликвидировать KPI „${confirmRequest.metric.name}“?`}
          message="Отчётность будет утеряна."
          confirmLabel="Ликвидировать"
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
        />
      )}

      {confirmRequest?.kind === 'reset' && (
        <ConfirmModal
          title="Сбросить данные?"
          message="Метрики вернутся к стартовому набору, история заменится демо-данными."
          confirmLabel="Сбросить"
          onConfirm={handleConfirm}
          onCancel={closeConfirm}
        />
      )}
    </div>
  );
}
