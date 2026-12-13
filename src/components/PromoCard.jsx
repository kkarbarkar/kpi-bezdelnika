// Промо-баннер под аналитикой (DESIGN.md → promo-card). Только декор: без кнопок и ссылок.
export default function PromoCard() {
  return (
    <div className="flex flex-col justify-between gap-2 rounded-card bg-linear-to-r from-hero-from to-hero-pink px-6 py-5 text-white sm:flex-row sm:items-center sm:px-7">
      <p className="font-display text-[22px] leading-[1.15] font-extrabold tracking-[-0.01em] italic sm:text-[26px]">
        Перевыполняете план по безделью?
      </p>
      <p className="text-sm text-white/90 sm:text-base">Отдел KPI гордится вами</p>
    </div>
  );
}
