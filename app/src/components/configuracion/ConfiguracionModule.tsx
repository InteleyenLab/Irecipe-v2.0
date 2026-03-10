// ============================================
// iRecipe PRO - Módulo de Configuración (Mejorado)
// ============================================

import { useState, useRef } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Settings,
  Calculator,
  Store,
  Download,
  Upload,
  Database,
  AlertTriangle,
  Check,
  FileJson,
  Trash2,
} from 'lucide-react';

export function ConfiguracionModule() {
  const { 
    configuracion, 
    updateConfiguracion, 
    exportData, 
    importData,
    insumos,
    recetas,
    clientes,
    pedidos,
    proveedores,
  } = useAppStore();
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<Record<string, any>>(configuracion || {});
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importDataPreview, setImportDataPreview] = useState<any>(null);

  const handleSave = async () => {
    try {
      await updateConfiguracion(formData);
      success('Configuración guardada', 'Los cambios han sido guardados correctamente');
    } catch (err) {
      error('Error', 'No se pudo guardar la configuración');
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `irecipe_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      success('Backup creado', 'Los datos han sido exportados correctamente');
    } catch (err) {
      error('Error', 'No se pudo exportar los datos');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        setImportDataPreview(data);
        setImportDialogOpen(true);
      } catch (err) {
        error('Error', 'El archivo seleccionado no es válido');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!importDataPreview) return;

    try {
      await importData(importDataPreview);
      setImportDialogOpen(false);
      setImportDataPreview(null);
      success('Datos importados', 'Los datos han sido importados correctamente');
      window.location.reload();
    } catch (err) {
      error('Error', 'No se pudieron importar los datos');
    }
  };

  const handleReset = async () => {
    try {
      // Clear all data from IndexedDB
      const databases = await window.indexedDB.databases();
      for (const db of databases) {
        if (db.name) {
          window.indexedDB.deleteDatabase(db.name);
        }
      }
      localStorage.clear();
      success('Datos eliminados', 'Todos los datos han sido eliminados');
      window.location.reload();
    } catch (err) {
      error('Error', 'No se pudieron eliminar los datos');
    }
  };

  const stats = [
    { label: 'Insumos', value: insumos.length, icon: Database },
    { label: 'Recetas', value: recetas.length, icon: Calculator },
    { label: 'Clientes', value: clientes.length, icon: Store },
    { label: 'Pedidos', value: pedidos.length, icon: Download },
    { label: 'Proveedores', value: proveedores.length, icon: Store },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
          <p className="text-gray-500 mt-1">Personaliza tu aplicación y gestiona tus datos</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FF6B6B]/10 rounded-lg">
                  <stat.icon className="w-5 h-5 text-[#FF6B6B]" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-xl font-bold">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Información del Negocio */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#FF6B6B]" />
              Información del Negocio
            </CardTitle>
            <CardDescription>
              Configura los datos de tu negocio para facturas y reportes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nombreNegocio">Nombre del Negocio *</Label>
              <Input 
                id="nombreNegocio"
                value={formData.nombreNegocio || ''} 
                onChange={(e) => setFormData({ ...formData, nombreNegocio: e.target.value })}
                placeholder="Mi Repostería"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nit">NIT</Label>
              <Input 
                id="nit"
                value={formData.nit || ''} 
                onChange={(e) => setFormData({ ...formData, nit: e.target.value })}
                placeholder="123456789-0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="direccion">Dirección</Label>
              <Input 
                id="direccion"
                value={formData.direccion || ''} 
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                placeholder="Calle 123 # 45-67"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="telefono">Teléfono</Label>
                <Input 
                  id="telefono"
                  value={formData.telefono || ''} 
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="+57 300 123 4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email"
                  type="email"
                  value={formData.email || ''} 
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contacto@tunegocio.com"
                />
              </div>
            </div>
            <Button 
              className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 w-full"
              onClick={handleSave}
            >
              <Check className="w-4 h-4 mr-2" />
              Guardar Cambios
            </Button>
          </CardContent>
        </Card>

        {/* Configuración de Costos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#4ECDC4]" />
              Configuración de Costos
            </CardTitle>
            <CardDescription>
              Configura los valores predeterminados para cálculos de costos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="margenGananciaDefault">Margen de Ganancia Default (%)</Label>
              <Input 
                id="margenGananciaDefault"
                type="number"
                min="0"
                max="100"
                value={formData.margenGananciaDefault || 30} 
                onChange={(e) => setFormData({ ...formData, margenGananciaDefault: parseFloat(e.target.value) })}
              />
              <p className="text-xs text-gray-500">
                Margen aplicado por defecto al calcular precios sugeridos
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="salarioMensual">Salario Mensual (COP)</Label>
              <Input 
                id="salarioMensual"
                type="number"
                value={formData.salarioMensual || 1400000} 
                onChange={(e) => setFormData({ ...formData, salarioMensual: parseFloat(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="costosServiciosMensual">Costos de Servicios Mensual (COP)</Label>
              <Input 
                id="costosServiciosMensual"
                type="number"
                value={formData.costosServiciosMensual || 500000} 
                onChange={(e) => setFormData({ ...formData, costosServiciosMensual: parseFloat(e.target.value) })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="horasTrabajoDia">Horas de Trabajo/Día</Label>
                <Input 
                  id="horasTrabajoDia"
                  type="number"
                  min="1"
                  max="24"
                  value={formData.horasTrabajoDia || 8} 
                  onChange={(e) => setFormData({ ...formData, horasTrabajoDia: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="diasTrabajoSemana">Días de Trabajo/Semana</Label>
                <Input 
                  id="diasTrabajoSemana"
                  type="number"
                  min="1"
                  max="7"
                  value={formData.diasTrabajoSemana || 6} 
                  onChange={(e) => setFormData({ ...formData, diasTrabajoSemana: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <Button 
              className="bg-[#4ECDC4] hover:bg-[#4ECDC4]/90 w-full"
              onClick={handleSave}
            >
              <Check className="w-4 h-4 mr-2" />
              Guardar Cambios
            </Button>
          </CardContent>
        </Card>

        {/* Backup y Restauración */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-500" />
              Backup y Restauración
            </CardTitle>
            <CardDescription>
              Exporta o importa todos tus datos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Información:</strong> El backup incluye todos tus insumos, recetas, 
                clientes, pedidos, proveedores y configuración.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="gap-2 h-auto py-4"
                onClick={handleExport}
              >
                <Download className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-medium">Exportar Backup</p>
                  <p className="text-xs text-gray-500">Descargar JSON</p>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="gap-2 h-auto py-4"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-5 h-5" />
                <div className="text-left">
                  <p className="font-medium">Importar Backup</p>
                  <p className="text-xs text-gray-500">Cargar JSON</p>
                </div>
              </Button>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
          </CardContent>
        </Card>

        {/* Zona de Peligro */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Zona de Peligro
            </CardTitle>
            <CardDescription>
              Acciones que no se pueden deshacer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-red-700">
                <strong>Advertencia:</strong> Eliminar todos los datos es una acción 
                permanente y no se puede deshacer.
              </p>
            </div>
            
            <Button 
              variant="destructive" 
              className="w-full gap-2"
              onClick={() => setResetDialogOpen(true)}
            >
              <Trash2 className="w-4 h-4" />
              Eliminar Todos los Datos
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Dialog de confirmación de reset */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              ¿Eliminar todos los datos?
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              Esta acción eliminará <strong>todos</strong> tus datos permanentemente:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-500 space-y-1">
              <li>{insumos.length} insumos</li>
              <li>{recetas.length} recetas</li>
              <li>{clientes.length} clientes</li>
              <li>{pedidos.length} pedidos</li>
              <li>{proveedores.length} proveedores</li>
              <li>Toda la configuración</li>
            </ul>
            <p className="text-red-600 font-medium">
              Esta acción no se puede deshacer.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              <Trash2 className="w-4 h-4 mr-2" />
              Sí, Eliminar Todo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación de importación */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileJson className="w-5 h-5 text-blue-500" />
              Confirmar Importación
            </DialogTitle>
          </DialogHeader>
          {importDataPreview && (
            <div className="space-y-4">
              <p className="text-gray-600">
                Se importarán los siguientes datos:
              </p>
              <div className="space-y-2">
                {importDataPreview.insumos && (
                  <div className="flex justify-between text-sm">
                    <span>Insumos:</span>
                    <Badge variant="secondary">{importDataPreview.insumos.length}</Badge>
                  </div>
                )}
                {importDataPreview.recetas && (
                  <div className="flex justify-between text-sm">
                    <span>Recetas:</span>
                    <Badge variant="secondary">{importDataPreview.recetas.length}</Badge>
                  </div>
                )}
                {importDataPreview.clientes && (
                  <div className="flex justify-between text-sm">
                    <span>Clientes:</span>
                    <Badge variant="secondary">{importDataPreview.clientes.length}</Badge>
                  </div>
                )}
                {importDataPreview.pedidos && (
                  <div className="flex justify-between text-sm">
                    <span>Pedidos:</span>
                    <Badge variant="secondary">{importDataPreview.pedidos.length}</Badge>
                  </div>
                )}
                {importDataPreview.proveedores && (
                  <div className="flex justify-between text-sm">
                    <span>Proveedores:</span>
                    <Badge variant="secondary">{importDataPreview.proveedores.length}</Badge>
                  </div>
                )}
              </div>
              <p className="text-amber-600 text-sm">
                <strong>Nota:</strong> Los datos actuales serán reemplazados.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleImport} className="bg-blue-500 hover:bg-blue-600">
              <Upload className="w-4 h-4 mr-2" />
              Importar Datos
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
