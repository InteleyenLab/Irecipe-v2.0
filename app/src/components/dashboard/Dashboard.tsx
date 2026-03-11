// ============================================
// iRecipe PRO - Dashboard Principal
// ============================================

import { useEffect, useMemo } from 'react';
import { useAppStore } from '@/store/appStore';
import { cn, formatCurrency } from '@/lib/utils';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  TrendingUp,
  TrendingDown,
  Package,
  ChefHat,
  Users,
  ShoppingCart,
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Percent,
} from 'lucide-react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

// Colores para gráficos
const COLORS = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181', '#AA96DA'];

export function Dashboard() {
  const { metricas, calcularMetricas, recetas, setVistaActual, configuracion } = useAppStore();
  const temaResuelto = useResolvedTheme(configuracion?.tema);

  useEffect(() => {
    calcularMetricas();
  }, [calcularMetricas]);

  // Datos de ejemplo para gráficos (en producción vendrían de análisis real)
  const tendenciaVentas = [
    { mes: 'Ene', ventas: 2500000, costos: 1750000 },
    { mes: 'Feb', ventas: 3200000, costos: 2200000 },
    { mes: 'Mar', ventas: 2800000, costos: 1900000 },
    { mes: 'Abr', ventas: 4100000, costos: 2800000 },
    { mes: 'May', ventas: 3800000, costos: 2600000 },
    { mes: 'Jun', ventas: 4500000, costos: 3000000 },
  ];

  const ventasPorCategoria = [
    { name: 'Tortas', value: 35 },
    { name: 'Cupcakes', value: 25 },
    { name: 'Cheesecakes', value: 20 },
    { name: 'Galletas', value: 15 },
    { name: 'Otros', value: 5 },
  ];

  const recetasPopularesData = metricas?.recetasPopulares.slice(0, 5) || [];
  const chartStyles = useMemo(() => {
    const dark = temaResuelto === 'oscuro';

    return {
      grid: dark ? '#253046' : '#e5e7eb',
      axis: dark ? '#94a3b8' : '#6b7280',
      tooltip: {
        backgroundColor: dark ? '#111827' : '#ffffff',
        border: dark ? '1px solid #334155' : '1px solid #e5e7eb',
        borderRadius: '8px',
        boxShadow: dark
          ? '0 10px 30px rgba(15, 23, 42, 0.45)'
          : '0 4px 12px rgba(15, 23, 42, 0.12)',
        color: dark ? '#f8fafc' : '#0f172a',
      },
      legend: { color: dark ? '#cbd5e1' : '#475569' },
    };
  }, [temaResuelto]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Resumen de tu negocio de repostería</p>
        </div>
        <Button 
          onClick={() => calcularMetricas()}
          variant="outline"
          className="gap-2"
        >
          Actualizar Datos
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Ventas del Mes"
          value={formatCurrency(metricas?.ventasMes || 0)}
          trend={+12.5}
          icon={DollarSign}
          color="from-emerald-400 to-emerald-600"
        />
        <MetricCard
          title="Pedidos"
          value={metricas?.pedidosMes?.toString() || '0'}
          subtitle={`${metricas?.pedidosPendientes || 0} pendientes`}
          trend={+8.2}
          icon={ShoppingCart}
          color="from-blue-400 to-blue-600"
        />
        <MetricCard
          title="Margen Promedio"
          value={`${(metricas?.margenPromedio || 0).toFixed(1)}%`}
          trend={+2.1}
          icon={Percent}
          color="from-purple-400 to-purple-600"
        />
        <MetricCard
          title="Recetas Activas"
          value={metricas?.totalRecetas?.toString() || '0'}
          subtitle={`${recetas.filter(r => r.esFavorita).length} favoritas`}
          icon={ChefHat}
          color="from-orange-400 to-orange-600"
        />
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#FF6B6B]" />
              Tendencia de Ventas vs Costos
            </CardTitle>
            <CardDescription>Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={tendenciaVentas}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartStyles.grid} />
                <XAxis dataKey="mes" stroke={chartStyles.axis} fontSize={12} />
                <YAxis stroke={chartStyles.axis} fontSize={12} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={chartStyles.tooltip}
                />
                <Legend wrapperStyle={chartStyles.legend} />
                <Line 
                  type="monotone" 
                  dataKey="ventas" 
                  name="Ventas" 
                  stroke="#FF6B6B" 
                  strokeWidth={2}
                  dot={{ fill: '#FF6B6B', strokeWidth: 2 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="costos" 
                  name="Costos" 
                  stroke="#4ECDC4" 
                  strokeWidth={2}
                  dot={{ fill: '#4ECDC4', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#4ECDC4]" />
              Ventas por Categoría
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={ventasPorCategoria}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ventasPorCategoria.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={chartStyles.tooltip} />
                <Legend fontSize={12} wrapperStyle={chartStyles.legend} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Alertas de Inventario */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="w-5 h-5" />
                Alertas de Inventario
              </CardTitle>
              <CardDescription>Insumos con stock bajo</CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setVistaActual('insumos')}
              className="gap-1"
            >
              Ver todo <ArrowRight className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {metricas?.alertasInventario && metricas.alertasInventario.length > 0 ? (
                  metricas.alertasInventario.map((alerta) => (
                    <div
                      key={alerta.insumoId}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-lg',
                         alerta.tipo === 'critico'
                           ? 'border border-red-500/30 bg-red-500/10'
                           : 'border border-amber-500/30 bg-amber-500/10'
                       )}
                    >
                      <div className="flex items-center gap-3">
                        <Package className={cn(
                          'w-5 h-5',
                          alerta.tipo === 'critico' ? 'text-red-500' : 'text-amber-500'
                        )} />
                        <div>
                          <p className="font-medium text-sm">{alerta.nombre}</p>
                          <p className="text-xs text-muted-foreground">
                            Stock: {alerta.stockActual} / Mín: {alerta.stockMinimo}
                          </p>
                        </div>
                      </div>
                      <Badge variant={alerta.tipo === 'critico' ? 'destructive' : 'default'}>
                        {alerta.tipo === 'critico' ? 'Crítico' : 'Bajo'}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No hay alertas de inventario</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Recetas Populares */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-[#FF6B6B]">
                <ChefHat className="w-5 h-5" />
                Recetas Más Vendidas
              </CardTitle>
              <CardDescription>Este mes</CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setVistaActual('recetas')}
              className="gap-1"
            >
              Ver todo <ArrowRight className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-2">
                {recetasPopularesData.length > 0 ? (
                  recetasPopularesData.map((receta, index) => (
                    <div
                      key={receta.recetaId}
                      className="flex items-center justify-between rounded-lg bg-muted/50 p-3 transition-colors hover:bg-muted"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm',
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' : 
                          index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                        )}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{receta.nombre}</p>
                          <p className="text-xs text-muted-foreground">
                            {receta.cantidadPedidos} pedidos
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-sm text-[#FF6B6B]">
                        {formatCurrency(receta.totalVentas)}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <ChefHat className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No hay datos de ventas aún</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={() => setVistaActual('recetas')}
              className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
            >
              <ChefHat className="w-4 h-4" />
              Nueva Receta
            </Button>
            <Button 
              onClick={() => setVistaActual('pedidos')}
              variant="outline"
              className="gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              Nuevo Pedido
            </Button>
            <Button 
              onClick={() => setVistaActual('insumos')}
              variant="outline"
              className="gap-2"
            >
              <Package className="w-4 h-4" />
              Agregar Insumo
            </Button>
            <Button 
              onClick={() => setVistaActual('clientes')}
              variant="outline"
              className="gap-2"
            >
              <Users className="w-4 h-4" />
              Nuevo Cliente
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================
// Componente MetricCard
// ============================================

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: number;
  icon: React.ElementType;
  color: string;
}

function MetricCard({ title, value, subtitle, trend, icon: Icon, color }: MetricCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className={cn('absolute top-0 right-0 w-24 h-24 opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 bg-gradient-to-br', color)} />
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {subtitle && (
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            )}
            {trend !== undefined && (
              <div className={cn(
                'flex items-center gap-1 mt-2 text-sm',
                trend >= 0 ? 'text-emerald-600' : 'text-red-600'
              )}>
                {trend >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>{trend >= 0 ? '+' : ''}{trend}%</span>
                <span className="text-xs text-muted-foreground">vs mes anterior</span>
              </div>
            )}
          </div>
          <div className={cn('p-3 rounded-lg bg-gradient-to-br', color)}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
