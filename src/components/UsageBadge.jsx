import { Badge } from '@/components/ui/badge';

export default function UsageBadge({ usage }) {
  const text =
    usage.level === 'danger'
      ? `Over budget · ${usage.percentLabel}`
      : `${usage.percentLabel} Used`;
  return (
    <Badge variant={usage.level} className="font-semibold">
      {text}
    </Badge>
  );
}
