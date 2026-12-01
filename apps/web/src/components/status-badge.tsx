import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'font-normal capitalize',
        status === 'completed' &&
          'border-primary/20 bg-accent text-accent-foreground',
        status === 'failed' && 'border-red-200 bg-red-50 text-red-800',
        (status === 'active' || status === 'pending') &&
          'border-amber-200 bg-amber-50 text-amber-800',
      )}
    >
      {status}
    </Badge>
  );
}
