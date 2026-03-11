import { Button } from '@/components/ui/button';
import {
  LayoutList,
  LayoutGrid,
  Square,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ViewMode } from '@/types';

interface ViewSwitcherProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  className?: string;
}

export function ViewSwitcher({ currentView, onViewChange, className }: ViewSwitcherProps) {
  const views: { mode: ViewMode; icon: LucideIcon; label: string }[] = [
    { mode: 'list', icon: LayoutList, label: 'Lista' },
    { mode: 'grid-md', icon: LayoutGrid, label: 'Iconos' },
    { mode: 'grid-lg', icon: Square, label: 'Grande' },
  ];

  return (
    <div className={cn('flex items-center rounded-lg border border-border bg-muted/60 p-1 text-muted-foreground', className)}>
      {views.map((view) => (
        <Button
          key={view.mode}
          variant="ghost"
          size="sm"
          onClick={() => onViewChange(view.mode)}
          className={cn(
            'h-8 w-8 p-0 text-muted-foreground hover:text-foreground',
            currentView === view.mode && 'bg-background text-[#FF6B6B] shadow-sm hover:bg-background hover:text-[#FF6B6B]'
          )}
          title={view.label}
        >
          <view.icon className="w-4 h-4" />
        </Button>
      ))}
    </div>
  );
}
