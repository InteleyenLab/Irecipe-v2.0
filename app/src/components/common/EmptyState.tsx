// ============================================
// iRecipe PRO - EmptyState Component
// ============================================

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      {icon && (
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <div className="text-muted-foreground">{icon}</div>
        </div>
      )}
      <h3 className="mb-1 text-lg font-semibold text-foreground">{title}</h3>
      {description && <p className="mb-4 max-w-sm text-muted-foreground">{description}</p>}
      {action && (
        <Button onClick={action.onClick} className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
          {action.label}
        </Button>
      )}
    </div>
  );
}
