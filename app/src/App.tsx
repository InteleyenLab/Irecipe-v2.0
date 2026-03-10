// ============================================
// iRecipe PRO - Aplicación Principal
// ============================================

import { useEffect, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { InsumosModule } from '@/components/insumos/InsumosModule';
import { RecetasModule } from '@/components/recetas/RecetasModule';
import { ProduccionModule } from '@/components/produccion/ProduccionModule';
import { ClientesModule } from '@/components/clientes/ClientesModule';
import { PedidosModule } from '@/components/pedidos/PedidosModule';
import { ProveedoresModule } from '@/components/proveedores/ProveedoresModule';
import { EtiquetasModule } from '@/components/etiquetas/EtiquetasModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { Calculator, Settings, Sparkles } from 'lucide-react';
import { cargarDatosEjemplo } from '@/data/sampleData';

// Módulo de Costos (Análisis)
function CostosModule() {
  const { recetas, pedidos } = useAppStore();
  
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
          <h1 className="text-3xl font-bold text-gray-900">Análisis de Costos</h1>
          <p className="text-gray-500 mt-1">Análisis detallado de costos y rentabilidad</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-[#FF6B6B]/10 to-[#FF6B6B]/5">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Costo Promedio por Receta</p>
            <p className="text-3xl font-bold text-[#FF6B6B]">
              ${costoPromedio.toLocaleString('es-CO', { maximumFractionDigits: 0 })}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#4ECDC4]/10 to-[#4ECDC4]/5">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Margen Promedio</p>
            <p className="text-3xl font-bold text-[#4ECDC4]">{margenPromedio.toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-[#FFE66D]/10 to-[#FFE66D]/5">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Rentabilidad Total</p>
            <p className="text-3xl font-bold text-amber-600">
              ${rentabilidadTotal.toLocaleString('es-CO', { maximumFractionDigits: 0 })}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FF6B6B]" />
            Resumen por Receta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recetas.map((receta) => (
              <Card key={receta.id} className="border-l-4 border-l-[#FF6B6B]">
                <CardContent className="p-4">
                  <h4 className="font-semibold">{receta.nombre}</h4>
                  <div className="mt-2 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Costo:</span>
                      <span>${receta.costoTotal.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Precio sugerido:</span>
                      <span className="text-green-600">${receta.precioSugerido.toLocaleString('es-CO', { maximumFractionDigits: 0 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Margen:</span>
                      <span className={receta.margenGanancia >= 30 ? 'text-green-600' : 'text-yellow-600'}>
                        {receta.margenGanancia.toFixed(1)}%
                      </span>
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

// Import ConfiguracionModule
import { ConfiguracionModule } from '@/components/configuracion/ConfiguracionModule';

// ============================================
// Componente Principal
// ============================================

function App() {
  const { 
    inicializar, 
    vistaActual, 
    sidebarOpen,
    addInsumo,
    addReceta,
    addCliente,
    addProveedor,
  } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const init = async () => {
      await inicializar();
      setLoading(false);
      
      // Check if it's first time (no data)
      const { insumos } = useAppStore.getState();
      if (insumos.length === 0) {
        setShowWelcome(true);
      }
    };
    init();
  }, []);

  const handleLoadSampleData = async () => {
    await cargarDatosEjemplo(
      addInsumo,
      addReceta,
      addCliente,
      addProveedor,
      async () => { /* save config */ }
    );
    setShowWelcome(false);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#FF6B6B]/5 to-[#4ECDC4]/5">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">iRecipe PRO</h1>
          <p className="text-gray-500">Cargando...</p>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-[#FF6B6B]/10 to-[#4ECDC4]/10 p-4">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-3xl">¡Bienvenido a iRecipe PRO!</CardTitle>
            <CardDescription>
              La plataforma completa para gestionar tu negocio de repostería
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600 text-center">
              Parece que es tu primera vez aquí. ¿Quieres cargar datos de ejemplo para explorar la aplicación?
            </p>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowWelcome(false)}
              >
                Empezar en blanco
              </Button>
              <Button 
                className="flex-1 bg-[#FF6B6B] hover:bg-[#FF6B6B]/90"
                onClick={handleLoadSampleData}
              >
                Cargar datos de ejemplo
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <Header />
      
      <main
        className={cn(
          'pt-16 transition-all duration-300 min-h-screen',
          sidebarOpen ? 'ml-64' : 'ml-16'
        )}
      >
        {vistaActual === 'dashboard' && <Dashboard />}
        {vistaActual === 'insumos' && <InsumosModule />}
        {vistaActual === 'recetas' && <RecetasModule />}
        {vistaActual === 'costos' && <CostosModule />}
        {vistaActual === 'produccion' && <ProduccionModule />}
        {vistaActual === 'clientes' && <ClientesModule />}
        {vistaActual === 'pedidos' && <PedidosModule />}
        {vistaActual === 'proveedores' && <ProveedoresModule />}
        {vistaActual === 'etiquetas' && <EtiquetasModule />}
        {vistaActual === 'configuracion' && <ConfiguracionModule />}
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
