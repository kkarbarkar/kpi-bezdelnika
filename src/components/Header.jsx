import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { assetUrl } from '../assets.js';
import { formatLongDate } from '../dates.js';

// Блок пользователя (DESIGN.md → user-block): кружок с первой буквой имени, имя, «Выйти».
function UserBlock({ user, onLogout }) {
  const initial = user.name.trim().charAt(0).toLocaleUpperCase('ru') || '?';
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-level-ok-soft text-base font-semibold text-on-level-ok-soft"
      >
        {initial}
      </span>
      <span className="max-w-[12rem] truncate text-[15px] font-semibold" title={user.email}>
        {user.name}
      </span>
      <Button variant="outline" size="sm" onClick={onLogout}>
        <LogOut aria-hidden="true" className="size-4" />
        Выйти
      </Button>
    </div>
  );
}

// Шапка внутри белого контейнера (DESIGN.md → Layout): слева название с 🥱, справа дата и блок пользователя
// (как «Hello Len» в ref-02 и профиль в ref-05). Итог дня и статус — в hero-карточке.
export default function Header({ user, onLogout }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-[26px] leading-[1.15] font-bold tracking-[-0.02em] sm:text-[32px]">
            KPI бездельника
          </h1>
          <img
            src={assetUrl('emoji/yawning_face_3d.png')}
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="size-10"
          />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Отчётность по ключевым показателям безделья
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
        <span className="text-sm text-muted-foreground">{formatLongDate()}</span>
        <UserBlock user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
