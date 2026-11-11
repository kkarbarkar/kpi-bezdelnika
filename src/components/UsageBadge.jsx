export default function UsageBadge({ usage }) {
  const text =
    usage.level === 'danger'
      ? `Over budget · ${usage.percentLabel}`
      : `${usage.percentLabel} Used`;
  return <span className={`badge badge--${usage.level}`}>{text}</span>;
}
