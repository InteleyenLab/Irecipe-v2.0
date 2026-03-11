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
import { CostosModule } from '@/components/costos/CostosModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Toaster } from '@/components/ui/sonner';
import { Sparkles } from 'lucide-react';
import { cargarDatosEjemplo } from '@/data/sampleData';
import { applyResolvedTheme, useResolvedTheme } from '@/hooks/useResolvedTheme';

// Import ConfiguracionModule
import { ConfiguracionModule } from '@/components/configuracion/ConfiguracionModule';

// ============================================
// Componente Principal
// ============================================

function App() {
  const { 
    inicializar, 
    cargarDatos,
    calcularMetricas,
    vistaActual, 
    sidebarOpen,
    addInsumo,
    addReceta,
    addCliente,
    addProveedor,
    updateConfiguracion,
    configuracion,
  } = useAppStore();
  
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const temaResuelto = useResolvedTheme(configuracion?.tema);

  useEffect(() => {
    const init = async () => {
      await inicializar();
      setLoading(false);
      
      // Check if it's first time (no data)
      const { insumos: currentInsumos } = useAppStore.getState();
      if (currentInsumos.length === 0) {
        setShowWelcome(true);
      }
    };
    init();
  }, [inicializar]);

  useEffect(() => {
    applyResolvedTheme(temaResuelto);
  }, [temaResuelto]);

  const handleLoadSampleData = async () => {
    await cargarDatosEjemplo(
      addInsumo,
      addReceta,
      addCliente,
      addProveedor,
      async (config) => updateConfiguracion(config)
    );

    await cargarDatos();
    await calcularMetricas();
    setShowWelcome(false);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background bg-gradient-to-br from-[#FF6B6B]/10 via-background to-[#4ECDC4]/10 px-4 text-foreground transition-colors">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">iRecipe PRO</h1>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return (
      <div className="h-screen flex items-center justify-center bg-background bg-gradient-to-br from-[#FF6B6B]/10 via-background to-[#4ECDC4]/10 p-4 transition-colors">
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
            <p className="text-center text-muted-foreground">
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
    <div className="min-h-screen bg-background text-foreground transition-colors">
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
