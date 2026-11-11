import { useEffect, useRef, useState } from 'react';
import Modal from './Modal.jsx';

export const LIMIT_MAX = 999;

// Для сравнения названий: без учёта регистра и лишних пробелов.
function normalizeName(name) {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru');
}

export default function AddMetricModal({ existingNames, onSubmit, onClose }) {
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (!cleanName) {
      setError('Укажите название KPI.');
      return;
    }
    if (existingNames.some((existing) => normalizeName(existing) === normalizeName(cleanName))) {
      setError(`KPI „${cleanName}“ уже существует. Придумайте другое название.`);
      return;
    }
    // Только цифры: «1e1», «2.5» и «-3» не проходят.
    const rawLimit = limit.trim();
    const parsedLimit = Number(rawLimit);
    if (!/^\d+$/.test(rawLimit) || parsedLimit < 1 || parsedLimit > LIMIT_MAX) {
      setError(`Дневной лимит — целое число от 1 до ${LIMIT_MAX}.`);
      return;
    }
    onSubmit({ name: cleanName, limit: parsedLimit });
  }

  return (
    <Modal title="Новый KPI" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Название</span>
          <input
            ref={nameRef}
            className="field__input"
            type="text"
            value={name}
            maxLength={60}
            placeholder="Например, «Сказала „начну с понедельника“»"
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
          />
        </label>
        <label className="field">
          <span className="field__label">Дневной лимит</span>
          <input
            className="field__input"
            type="number"
            min={1}
            max={LIMIT_MAX}
            step={1}
            inputMode="numeric"
            value={limit}
            placeholder={`От 1 до ${LIMIT_MAX}`}
            onChange={(event) => {
              setLimit(event.target.value);
              setError('');
            }}
          />
        </label>
        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn--primary">
            Утвердить
          </button>
        </div>
      </form>
    </Modal>
  );
}
