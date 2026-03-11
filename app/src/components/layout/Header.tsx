// ============================================
// iRecipe PRO - Header
// ============================================

import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  Download,
} from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';

export function Header() {
  const { 
    sidebarOpen, 
    busquedaGlobal, 
    setBusquedaGlobal, 
    notificaciones,
    exportData,
    configuracion,
    updateConfiguracion,
  } = useAppStore();
  const { error } = useToast();
  const temaResuelto = useResolvedTheme(configuracion?.tema);

  const notificacionesNoLeidas = notificaciones.filter(n => !n.leida);

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `irecipe_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleTema = async () => {
    try {
      await updateConfiguracion({ tema: temaResuelto === 'oscuro' ? 'claro' : 'oscuro' });
    } catch {
      error('Error', 'No se pudo cambiar el tema');
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 border-b border-border bg-background/95 backdrop-blur transition-all duration-300',
        sidebarOpen ? 'left-64' : 'left-16'
      )}
    >
      <div className="h-full flex items-center justify-between px-4">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar recetas, insumos, clientes..."
              value={busquedaGlobal}
              onChange={(e) => setBusquedaGlobal(e.target.value)}
              className="pl-10 pr-4 w-full"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTema}
            className="relative"
          >
            {temaResuelto === 'claro' ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5" />
            )}
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                {notificacionesNoLeidas.length > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-[#FF6B6B]"
                  >
                    {notificacionesNoLeidas.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notificaciones</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notificaciones.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-muted-foreground">
                    No hay notificaciones
                  </div>
                ) : (
                notificaciones.slice(0, 5).map((notif) => (
                  <DropdownMenuItem 
                    key={notif.id}
                    className={cn(
                      'flex flex-col items-start gap-1 cursor-pointer',
                      !notif.leida && 'bg-muted/60'
                    )}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span className={cn(
                        'w-2 h-2 rounded-full',
                        notif.tipo === 'error' && 'bg-red-500',
                        notif.tipo === 'warning' && 'bg-yellow-500',
                        notif.tipo === 'success' && 'bg-green-500',
                        notif.tipo === 'info' && 'bg-blue-500',
                      )} />
                      <span className="font-medium flex-1">{notif.titulo}</span>
                    </div>
                    <span className="pl-4 text-xs text-muted-foreground">{notif.mensaje}</span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="w-4 h-4 mr-2" />
                Perfil
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="w-4 h-4 mr-2" />
                Configuración
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Exportar Datos
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
