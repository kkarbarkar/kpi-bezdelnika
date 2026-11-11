// Промо-карточка под Weekly report (DESIGN.md → promo-card), в стиле «Got a Recipe That Rocks?» образца.
// Только декор: без кнопок, ссылок и логики.
export default function PromoCard() {
  return (
    <div className="rounded-card bg-linear-to-br from-hero-from to-hero-to p-6 text-white">
      <p className="font-display text-[26px] leading-[1.1] font-extrabold tracking-[-0.01em] italic">
        Перевыполняете план по безделью?
      </p>
      <p className="mt-3 text-base text-white/90">Отдел KPI гордится вами</p>
    </div>
  );
}
