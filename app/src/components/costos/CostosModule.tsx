// ============================================
// iRecipe PRO - Módulo de Costos (Análisis)
// ============================================

import { useAppStore } from '@/store/appStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calculator, TrendingUp, DollarSign, Percent } from 'lucide-react';
import { ViewSwitcher } from '@/components/common/ViewSwitcher';
import { cn, formatCurrency } from '@/lib/utils';

export function CostosModule() {
  const { recetas, pedidos, vistasModulos, setModuloViewMode } = useAppStore();
  const viewMode = vistasModulos.costos || 'list';
  
  const costoPromedio = recetas.length > 0
    ? recetas.reduce((sum, r) => sum + r.costoTotal, 0) / recetas.length
    : 0;
  
  const margenPromedio = pedidos.length > 0
    ? pedidos.reduce((sum, p) => sum + p.margenGanancia, 0) / pedidos.length
    : 0;
  
  const rentabilidadTotal = pedidos.reduce((sum, p) => sum + (p.total - p.costoProduccion), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Análisis de Costos</h1>
          <p className="mt-1 text-muted-foreground">Análisis detallado de costos y rentabilidad</p>
        </div>
        <ViewSwitcher 
          currentView={viewMode} 
          onViewChange={(mode) => setModuloViewMode('costos', mode)} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-[#FF6B6B]/10 to-[#FF6B6B]/5 border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Costo Promedio</p>
                <p className="text-3xl font-bold text-[#FF6B6B] mt-1">
                  {formatCurrency(costoPromedio)}
                </p>
              </div>
              <div className="p-2 bg-[#FF6B6B]/20 rounded-lg">
                <DollarSign className="w-5 h-5 text-[#FF6B6B]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#4ECDC4]/10 to-[#4ECDC4]/5 border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Margen Promedio</p>
                <p className="text-3xl font-bold text-[#4ECDC4] mt-1">{margenPromedio.toFixed(1)}%</p>
              </div>
              <div className="p-2 bg-[#4ECDC4]/20 rounded-lg">
                <Percent className="w-5 h-5 text-[#4ECDC4]" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#FFE66D]/10 to-[#FFE66D]/5 border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rentabilidad Total</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">
                  {formatCurrency(rentabilidadTotal)}
                </p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Calculator className="w-5 h-5 text-[#FF6B6B]" />
            Resumen por Receta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={cn(
            "grid gap-4 overflow-y-auto pr-2 pb-4",
            viewMode === 'list' ? "grid-cols-1" : 
            viewMode === 'grid-md' ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : 
            "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          )} style={{ maxHeight: 'calc(100vh - 400px)' }}>
            {recetas.map((receta) => (
              <Card key={receta.id} className={cn(
                "group hover:border-[#FF6B6B] transition-all cursor-pointer overflow-hidden",
                viewMode === 'list' ? "flex items-center p-4 border-l-4 border-l-[#FF6B6B]" : "border-l-4 border-l-[#FF6B6B]"
              )}>
                <CardContent className={cn("p-0 w-full", viewMode !== 'list' && "p-4")}>
                  <div className={cn("flex flex-col gap-2", viewMode === 'list' && "flex-row items-center justify-between w-full")}>
                    <div>
                      <h4 className={cn("font-bold text-gray-900 flex items-center gap-2", viewMode === 'grid-lg' ? "text-lg" : "text-base")}>
                        {receta.nombre}
                      </h4>
                      {viewMode === 'list' && (
                        <p className="text-xs text-gray-500 mt-0.5">ID: {receta.id.slice(-6).toUpperCase()}</p>
                      )}
                    </div>
                    
                    <div className={cn(
                      "flex gap-4",
                      viewMode === 'list' ? "items-center" : "flex-col mt-2",
                      viewMode === 'grid-md' && "gap-2"
                    )}>
                      <div className="min-w-[100px]">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Costo</p>
                        <p className="font-semibold text-gray-700">{formatCurrency(receta.costoTotal)}</p>
                      </div>
                      <div className="min-w-[100px]">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Precio Sugerido</p>
                        <p className="font-semibold text-green-600">{formatCurrency(receta.precioSugerido)}</p>
                      </div>
                      <div className="min-w-[80px]">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Margen</p>
                        <p className={cn(
                          "font-bold",
                          receta.margenGanancia >= 30 ? 'text-[#4ECDC4]' : 'text-yellow-500'
                        )}>
                          {receta.margenGanancia.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
