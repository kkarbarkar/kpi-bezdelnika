import { Badge } from '@/components/ui/badge';
import { assetUrl } from '../assets.js';
import { pluralize } from '../usage.js';

// Hero-карточка (DESIGN.md → hero-card), как «Hello, Vipin» в ref-05 и «Unlock Pro Insights» в ref-04:
// градиент лаванда → розовый, приветствие, итог дня, статус дня и 3D-ленивец, выходящий за верхний край.
export default function HeroCard({ name, total, status }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mt-14 rounded-card bg-linear-to-r from-hero-from to-hero-pink p-6 pr-[132px] text-white sm:mt-16 sm:p-8 sm:pr-[260px]"
    >
      <h2
        id="hero-title"
        className="font-display text-[30px] leading-[1.05] font-extrabold tracking-[-0.01em] break-words italic sm:text-[40px]"
      >
        Привет, {name}!
      </h2>
      <p className="mt-3 text-base text-white/90 sm:text-lg">
        Сегодня{' '}
        <strong className="font-bold text-white tabular-nums">
          {total} {pluralize(total, ['действие', 'действия', 'действий'])}
        </strong>{' '}
        безделья
      </p>
      {status && (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/90">
          Status:
          <Badge variant={status.level} className="px-3 py-1.5">
            {status.label}
          </Badge>
        </p>
      )}
      <img
        src={assetUrl('emoji/sloth_3d.png')}
        alt=""
        aria-hidden="true"
        width={240}
        height={240}
        draggable={false}
        className="pointer-events-none absolute right-2 -top-12 origin-top animate-sway size-[130px] select-none sm:-top-16 sm:right-6 sm:size-[240px]"
      />
    </section>
  );
}
