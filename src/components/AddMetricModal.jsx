import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export const LIMIT_MAX = 999;

// Для сравнения названий: без учёта регистра и лишних пробелов.
function normalizeName(name) {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru');
}

// Форма живёт внутри DialogContent: при закрытии окна она размонтируется,
// поэтому при следующем открытии поля инициализируются заново.
function MetricForm({ initialMetric, existingNames, amnestyActive, onSubmit, onCancel, nameRef }) {
  const isEditing = Boolean(initialMetric);
  const [name, setName] = useState(initialMetric?.name ?? '');
  const [limit, setLimit] = useState(initialMetric ? String(initialMetric.limit) : '');
  // { field: 'name' | 'limit', message }
  const [error, setError] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (!cleanName) {
      setError({ field: 'name', message: 'Укажите название KPI.' });
      return;
    }
    const ownNormalized = initialMetric ? normalizeName(initialMetric.name) : null;
    const isDuplicate = existingNames.some((existing) => {
      const normalized = normalizeName(existing);
      if (ownNormalized && normalized === ownNormalized) return false;
      return normalized === normalizeName(cleanName);
    });
    if (isDuplicate) {
      setError({
        field: 'name',
        message: `KPI „${cleanName}“ уже существует. Придумайте другое название.`,
      });
      return;
    }
    // Только цифры: «1e1», «2.5» и «-3» не проходят.
    const rawLimit = limit.trim();
    const parsedLimit = Number(rawLimit);
    if (!/^\d+$/.test(rawLimit) || parsedLimit < 1 || parsedLimit > LIMIT_MAX) {
      setError({ field: 'limit', message: `Дневной лимит — целое число от 1 до ${LIMIT_MAX}.` });
      return;
    }
    onSubmit({ name: cleanName, limit: parsedLimit });
  }

  const nameInvalid = error?.field === 'name';
  const limitInvalid = error?.field === 'limit';

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field data-invalid={nameInvalid || undefined}>
        <FieldLabel htmlFor="metric-name">Название</FieldLabel>
        <Input
          ref={nameRef}
          id="metric-name"
          type="text"
          value={name}
          maxLength={60}
          placeholder="Например, «Сказала „начну с понедельника“»"
          aria-invalid={nameInvalid || undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
        />
        {nameInvalid && <FieldError>{error.message}</FieldError>}
      </Field>

      <Field data-invalid={limitInvalid || undefined}>
        <FieldLabel htmlFor="metric-limit">Дневной лимит</FieldLabel>
        <Input
          id="metric-limit"
          type="number"
          min={1}
          max={LIMIT_MAX}
          step={1}
          inputMode="numeric"
          value={limit}
          placeholder={`От 1 до ${LIMIT_MAX}`}
          aria-invalid={limitInvalid || undefined}
          onChange={(event) => {
            setLimit(event.target.value);
            setError(null);
          }}
        />
        {limitInvalid && <FieldError>{error.message}</FieldError>}
        {amnestyActive && !limitInvalid && (
          <p className="text-xs text-muted-foreground">
            Сейчас включена погодная амнистия: базовый лимит сохранится, а на сегодня к нему прибавится +50%.
          </p>
        )}
      </Field>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" variant="accent">
          {isEditing ? 'Сохранить' : 'Утвердить'}
        </Button>
      </DialogFooter>
    </form>
  );
}

// Dialog из shadcn/ui (Radix): создание нового или редактирование существующего KPI.
export default function AddMetricModal({
  open,
  initialMetric = null,
  existingNames,
  amnestyActive = false,
  onSubmit,
  onClose,
  onCloseAutoFocus,
}) {
  const nameRef = useRef(null);
  const isEditing = Boolean(initialMetric);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="sm:max-w-[420px]"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nameRef.current?.focus();
        }}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle className="text-xl">{isEditing ? 'Редактировать KPI' : 'Новый KPI'}</DialogTitle>
        </DialogHeader>
        <MetricForm
          key={initialMetric?.id ?? 'new'}
          initialMetric={initialMetric}
          existingNames={existingNames}
          amnestyActive={amnestyActive}
          onSubmit={onSubmit}
          onCancel={onClose}
          nameRef={nameRef}
        />
      </DialogContent>
    </Dialog>
  );
}
