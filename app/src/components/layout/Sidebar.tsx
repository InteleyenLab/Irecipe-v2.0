// ============================================
// iRecipe PRO - Sidebar de Navegación
// ============================================

import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { type VistaActual } from '@/types';
import {
  LayoutDashboard,
  Package,
  ChefHat,
  Calculator,
  Calendar,
  Users,
  ShoppingCart,
  Truck,
  Tag,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NavItem {
  id: VistaActual;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'insumos', label: 'Insumos', icon: Package },
  { id: 'recetas', label: 'Recetas', icon: ChefHat },
  { id: 'costos', label: 'Costos', icon: Calculator },
  { id: 'produccion', label: 'Producción', icon: Calendar },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'pedidos', label: 'Pedidos', icon: ShoppingCart },
  { id: 'proveedores', label: 'Proveedores', icon: Truck },
  { id: 'etiquetas', label: 'Etiquetas', icon: Tag },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, vistaActual, setVistaActual, metricas } = useAppStore();

  const handleNavClick = (id: VistaActual) => {
    setVistaActual(id);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-border bg-card transition-all duration-300 ease-in-out',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <div className={cn('flex items-center gap-2', !sidebarOpen && 'justify-center w-full')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center flex-shrink-0">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <span className="text-lg font-bold text-foreground">iRecipe PRO</span>
          )}
        </div>
        {sidebarOpen && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Toggle button when collapsed */}
      {!sidebarOpen && (
        <div className="flex justify-center py-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="h-[calc(100vh-4rem)]">
        <nav className="p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = vistaActual === item.id;
            const badgeCount = item.id === 'pedidos' ? metricas?.pedidosPendientes : undefined;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative',
                  isActive
                    ? 'bg-gradient-to-r from-[#FF6B6B]/10 to-[#4ECDC4]/10 text-[#FF6B6B]'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  !sidebarOpen && 'justify-center px-2'
                )}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-[#FF6B6B]')} />
                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {badgeCount !== undefined && badgeCount > 0 && (
                      <span className="bg-[#FF6B6B] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {badgeCount}
                      </span>
                    )}
                  </>
                )}
                {!sidebarOpen && badgeCount !== undefined && badgeCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FF6B6B] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </ScrollArea>
    </aside>
  );
}
