// ============================================
// iRecipe PRO - Módulo de Configuración (Mejorado)
// ============================================

import { useRef, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';
import type { Configuracion } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Calculator,
  Store,
  Download,
  Upload,
  Database,
  AlertTriangle,
  Check,
  FileJson,
  Monitor,
  Moon,
  Palette,
  Sun,
  Trash2,
} from 'lucide-react';

export function ConfiguracionModule() {
  const { 
    configuracion, 
    updateConfiguracion, 
    exportData, 
    importData,
    resetData,
    insumos,
    recetas,
    clientes,
    pedidos,
    proveedores,
  } = useAppStore();
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<Partial<Configuracion>>(() => configuracion || {});
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importDataPreview, setImportDataPreview] = useState<Record<string, unknown[]> | null>(null);
  const temaResuelto = useResolvedTheme(formData.tema ?? configuracion?.tema);

  const handleSave = async () => {
    try {
      await updateConfiguracion(formData);
      success('Configuración guardada', 'Los cambios han sido guardados correctamente');
    } catch {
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
    } catch {
      error('Error', 'No se pudo exportar los datos');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string) as unknown;

        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          error('Error', 'El archivo seleccionado no es válido');
          return;
        }

        setImportDataPreview(parsed as Record<string, unknown[]>);
        setImportDialogOpen(true);
      } catch {
        error('Error', 'El archivo seleccionado no es válido');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!importDataPreview) return;
  
    try {
      const result = await importData(importDataPreview);
      if (result.success) {
        setImportDialogOpen(false);
        setImportDataPreview(null);
        setFormData(useAppStore.getState().configuracion || {});
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        success('Datos importados', 'Los datos han sido importados correctamente');
      } else {
        error('Error de validación', result.error || 'El archivo no es válido');
      }
    } catch {
      error('Error', 'No se pudieron importar los datos');
    }
  };

  const handleReset = async () => {
    try {
      await resetData();
      setFormData(useAppStore.getState().configuracion || {});
      setResetDialogOpen(false);
      success('Datos eliminados', 'Todos los datos han sido eliminados');
    } catch {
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
          <h1 className="text-3xl font-bold text-foreground">Configuración</h1>
          <p className="mt-1 text-muted-foreground">Personaliza tu aplicación y gestiona tus datos</p>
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
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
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
              <p className="text-xs text-muted-foreground">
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-violet-500" />
              Apariencia
            </CardTitle>
            <CardDescription>
              Define como se ve la aplicacion en tu dispositivo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tema">Tema</Label>
              <Select
                value={formData.tema || 'claro'}
                onValueChange={(value: Configuracion['tema']) => setFormData({ ...formData, tema: value })}
              >
                <SelectTrigger id="tema">
                  <SelectValue placeholder="Seleccionar tema" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="claro">Claro</SelectItem>
                  <SelectItem value="oscuro">Oscuro</SelectItem>
                  <SelectItem value="sistema">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-background p-3 text-center">
                <Sun className="mx-auto mb-2 h-4 w-4 text-amber-500" />
                <p className="text-sm font-medium">Claro</p>
              </div>
              <div className="rounded-xl border border-border bg-slate-950 p-3 text-center text-white">
                <Moon className="mx-auto mb-2 h-4 w-4 text-cyan-300" />
                <p className="text-sm font-medium">Oscuro</p>
              </div>
              <div className="rounded-xl border border-dashed border-border bg-muted/40 p-3 text-center">
                <Monitor className="mx-auto mb-2 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Sistema</p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-medium text-foreground">
                Vista activa: {temaResuelto === 'oscuro' ? 'Oscuro' : 'Claro'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Si eliges "Sistema", iRecipe PRO seguira la preferencia del equipo automaticamente.
              </p>
            </div>

            <Button className="w-full bg-violet-500 hover:bg-violet-600" onClick={handleSave}>
              <Check className="mr-2 h-4 w-4" />
              Guardar apariencia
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
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
              <p className="text-sm text-blue-700 dark:text-blue-200">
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
                  <p className="text-xs text-muted-foreground">Descargar JSON</p>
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
                  <p className="text-xs text-muted-foreground">Cargar JSON</p>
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

            {configuracion?.ultimoRespaldo && (
              <div className="flex items-center justify-center gap-2 pt-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-green-500" />
                <span>Último respaldo: {formatDate(configuracion.ultimoRespaldo)}</span>
              </div>
            )}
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
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-700 dark:text-red-200">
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
            <DialogDescription>
              Confirma si deseas eliminar de forma permanente todos los datos almacenados en iRecipe PRO.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Esta acción eliminará <strong>todos</strong> tus datos permanentemente:
            </p>
            <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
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
            <DialogDescription>
              Revisa el contenido detectado en el archivo antes de reemplazar los datos actuales del sistema.
            </DialogDescription>
          </DialogHeader>
          {importDataPreview && (
            <div className="space-y-4">
              <p className="text-muted-foreground">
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
