// Маскот (DESIGN.md → mascot): ленивец 🦥 140 px выглядывает из-за правого верхнего края Weekly report,
// как кукуруза в образце. Только декор: скрыт от скринридеров, не перехватывает клики, только от 1024 px.
// Нижняя часть прячется за карточкой: у обёртки графика z-10, у ленивца z-0.
export default function MascotSloth() {
  return (
    <img
      src="/emoji/sloth_3d.png"
      alt=""
      aria-hidden="true"
      width={140}
      height={140}
      draggable={false}
      className="pointer-events-none absolute -top-[100px] right-3 z-0 hidden size-[140px] select-none lg:block"
    />
  );
}
