import { useEffect, useRef } from 'react';
import Modal from './Modal.jsx';

// Подтверждение опасного действия. Вместо window.confirm: системные окна
// показываются не во всех браузерах (например, во встроенном браузере Claude).
export default function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  // Фокус на «Отмене», чтобы случайный Enter ничего не удалил.
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <Modal title={title} onClose={onCancel} role="alertdialog">
      <p className="modal__text">{message}</p>
      <div className="modal__actions">
        <button ref={cancelRef} type="button" className="btn btn--ghost" onClick={onCancel}>
          Отмена
        </button>
        <button type="button" className="btn btn--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
