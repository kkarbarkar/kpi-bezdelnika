import { Badge } from '@/components/ui/badge';

export function usageText(usage) {
  return usage.level === 'danger'
    ? `Over budget · ${usage.percentLabel}`
    : `${usage.percentLabel} Used`;
}

// На карточке Over budget плашка белая (usage-badge-danger), иначе — мягкий цвет уровня.
export default function UsageBadge({ usage }) {
  const variant = usage.level === 'danger' ? 'danger-card' : usage.level;
  return <Badge variant={variant}>{usageText(usage)}</Badge>;
}
