import { useEffect, useRef, useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuthError, PASSWORD_MIN, login, register } from '../auth.js';
import { assetUrl } from '../assets.js';

// Конечный автомат входа (ARCHITECTURE.md → «Конечный автомат входа»):
//   guest ──отправка──▶ checking ──успех──▶ signedIn (экран сменяется дашбордом)
//                          └──ошибка──▶ guest (сообщение под нужным полем)
// В checking кнопка заблокирована, повторная отправка игнорируется.
const STATUS = { guest: 'guest', checking: 'checking', signedIn: 'signedIn' };

const EMPTY_VALUES = { name: '', email: '', password: '' };

function AuthForm({ mode, values, onChange, error, checking, onSubmit }) {
  const isRegister = mode === 'register';
  const prefix = `auth-${mode}`;
  const invalid = (field) => error?.field === field || undefined;

  function input(field, props) {
    return (
      <Field data-invalid={invalid(field)}>
        <FieldLabel htmlFor={`${prefix}-${field}`}>{props.label}</FieldLabel>
        <Input
          id={`${prefix}-${field}`}
          type={props.type}
          autoComplete={props.autoComplete}
          placeholder={props.placeholder}
          value={values[field]}
          maxLength={props.maxLength}
          disabled={checking}
          aria-invalid={invalid(field)}
          aria-describedby={invalid(field) ? `${prefix}-${field}-error` : undefined}
          onChange={(event) => onChange(field, event.target.value)}
        />
        {invalid(field) && <FieldError id={`${prefix}-${field}-error`}>{error.message}</FieldError>}
      </Field>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {isRegister &&
        input('name', {
          label: 'Имя',
          type: 'text',
          autoComplete: 'name',
          placeholder: 'Как к вам обращаться в отчётах',
          maxLength: 40,
        })}
      {input('email', {
        label: 'Email',
        type: 'email',
        autoComplete: 'email',
        placeholder: 'lentyai@office.ru',
        maxLength: 100,
      })}
      {input('password', {
        label: 'Пароль',
        type: 'password',
        autoComplete: isRegister ? 'new-password' : 'current-password',
        placeholder: `Не короче ${PASSWORD_MIN} символов`,
        maxLength: 100,
      })}

      {error?.field === 'form' && (
        <p role="alert" className="text-sm text-on-level-danger-soft">
          {error.message}
        </p>
      )}

      <Button type="submit" variant="accent" className="mt-2 w-full" disabled={checking}>
        {checking ? (
          <>
            <LoaderCircle aria-hidden="true" className="animate-spin" />
            Проверяем данные…
          </>
        ) : isRegister ? (
          'Оформиться в штат'
        ) : (
          'Пройти проверку'
        )}
      </Button>
    </form>
  );
}

// Экран входа (DESIGN.md → login-card): вместо дашборда, когда нет сессии.
export default function LoginScreen({ onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState(EMPTY_VALUES);
  const [status, setStatus] = useState(STATUS.guest);
  // { field: 'name' | 'email' | 'password' | 'form', message }
  const [error, setError] = useState(null);
  // Синхронная защита от двойной отправки: состояние React обновится только после перерисовки.
  const checkingRef = useRef(false);
  const checking = status === STATUS.checking;

  // Поля заблокированы на время проверки и теряют фокус — после ошибки возвращаем его в поле с ошибкой.
  useEffect(() => {
    if (status === STATUS.guest && error && error.field !== 'form') {
      document.getElementById(`auth-${mode}-${error.field}`)?.focus();
    }
  }, [status, error, mode]);

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (checkingRef.current) return;
    checkingRef.current = true;
    setStatus(STATUS.checking);
    setError(null);
    try {
      const user = mode === 'register' ? await register(values) : await login(values);
      setStatus(STATUS.signedIn);
      onSignedIn(user);
    } catch (err) {
      setError(
        err instanceof AuthError
          ? { field: err.field, message: err.message }
          : { field: 'form', message: 'Отдел мониторинга временно недоступен. Попробуйте ещё раз.' },
      );
      setStatus(STATUS.guest);
    } finally {
      checkingRef.current = false;
    }
  }

  function handleModeChange(next) {
    if (checking) return;
    setMode(next);
    setError(null);
  }

  const formProps = {
    values,
    onChange: handleChange,
    error,
    checking,
    onSubmit: handleSubmit,
  };

  return (
    <main className="mx-auto grid min-h-svh w-full max-w-[1200px] items-center gap-8 px-4 py-10 sm:px-8 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-12">
      {/* Крупная типографика с персонажем поверх текста, как «Confident To Remote» в ref-06. */}
      <div className="relative pt-6 sm:pt-0">
        <h1 className="font-display text-[clamp(44px,7vw,88px)] leading-[0.95] font-extrabold tracking-[-0.02em] break-words italic">
          KPI
          {/* Ленивец стоит в строке рядом с «KPI», а не поверх текста: так он не закрывает буквы ни на какой ширине. */}
          <img
            src={assetUrl('emoji/sloth_3d.png')}
            alt=""
            aria-hidden="true"
            width={200}
            height={200}
            draggable={false}
            className="pointer-events-none ml-[0.2em] inline-block h-[2em] w-auto origin-top animate-sway align-bottom select-none"
          />
          <br />
          бездельника
        </h1>
        <p className="mt-6 font-display text-[26px] leading-[1.1] font-extrabold tracking-[-0.01em] text-primary italic">
          Отдел мониторинга безделья
        </p>
        <p className="mt-2 max-w-[440px] text-base text-muted-foreground">
          Пройдите проверку. Доступ к отчётности — только для сотрудников с подтверждённой ленью.
        </p>
      </div>

      <div className="w-full max-w-[440px] xl:max-w-none">
        <div className="flex flex-col gap-6 rounded-card bg-card p-7">
          <Tabs value={mode} onValueChange={handleModeChange} className="gap-5">
            <TabsList className="w-full">
              <TabsTrigger value="login" disabled={checking}>
                Вход
              </TabsTrigger>
              <TabsTrigger value="register" disabled={checking}>
                Регистрация
              </TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <AuthForm mode="login" {...formProps} />
            </TabsContent>
            <TabsContent value="register">
              <AuthForm mode="register" {...formProps} />
            </TabsContent>
          </Tabs>

          <p aria-live="polite" className="sr-only">
            {checking ? 'Проверяем данные' : ''}
          </p>
          <p className="text-sm text-muted-foreground">
            Прототип: данные хранятся только в этом браузере, пароль не уходит на сервер.
          </p>
        </div>
      </div>
    </main>
  );
}
