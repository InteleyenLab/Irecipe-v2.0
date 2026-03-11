// ============================================
// iRecipe PRO - Módulo de Insumos (Mejorado)
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatNumber, generateId, cn } from '@/lib/utils';
import type { Alergeno, Insumo, CategoriaInsumo, UnidadMedida } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { XIcon, HelpCircle } from 'lucide-react';

// Componente de diálogo grande personalizado para insumos
function DialogContentLarge({ 
  className, 
  children, 
  showCloseButton = true,
  ...props 
}: React.ComponentProps<typeof DialogContent> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPrimitive.Content
      data-slot="dialog-content"
      className={cn(
        "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-[35vw] max-w-[35vw] h-[98vh] translate-x-[-50%] translate-y-[-50%] gap-0 rounded-xl border p-0 shadow-2xl outline-none",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close
          data-slot="dialog-close"
          className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-full bg-white/90 p-2 opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden z-50"
        >
          <XIcon className="w-5 h-5" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  );
}
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable, type Column } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  TrendingUp,
  Download,
  FileSpreadsheet,
  Filter,
  RotateCcw,
  Percent,
  Calculator as CalculatorIcon,
} from 'lucide-react';
import { exportarListaInsumosPDF, exportarInsumosExcel, exportarCSV } from '@/lib/exporters';
import { ViewSwitcher } from '@/components/common/ViewSwitcher';

const categoriasInsumo: { value: CategoriaInsumo; label: string }[] = [
  { value: 'harinas', label: 'Harinas' },
  { value: 'azucares', label: 'Azúcares' },
  { value: 'lacteos', label: 'Lácteos' },
  { value: 'huevos', label: 'Huevos' },
  { value: 'grasas', label: 'Grasas' },
  { value: 'chocolates', label: 'Chocolates' },
  { value: 'frutas', label: 'Frutas' },
  { value: 'esencias', label: 'Esencias' },
  { value: 'colorantes', label: 'Colorantes' },
  { value: 'decoracion', label: 'Decoración' },
  { value: 'empaque', label: 'Empaque' },
  { value: 'otro', label: 'Otro' },
];

const unidadesMedida: { value: UnidadMedida; label: string }[] = [
  { value: 'kg', label: 'Kilogramo (kg)' },
  { value: 'g', label: 'Gramo (g)' },
  { value: 'lb', label: 'Libra (lb)' },
  { value: 'oz', label: 'Onza (oz)' },
  { value: 'l', label: 'Litro (L)' },
  { value: 'ml', label: 'Mililitro (ml)' },
  { value: 'taza', label: 'Taza' },
  { value: 'cda', label: 'Cucharada' },
  { value: 'cdta', label: 'Cucharadita' },
  { value: 'unidad', label: 'Unidad' },
  { value: 'paquete', label: 'Paquete' },
];

const alergenosDisponibles: Alergeno[] = [
  'gluten',
  'lactosa',
  'huevo',
  'soya',
  'nueces',
  'mani',
  'mariscos',
  'sesamo',
  'sulfitos',
  'mostaza',
];

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function InsumosModule() {
  const { 
    insumos, 
    addInsumo, 
    updateInsumo, 
    deleteInsumo, 
    configuracion,
    vistasModulos,
    setModuloViewMode
  } = useAppStore();
  const viewMode = vistasModulos.insumos || 'list';
  const { success, error } = useToast();
  const [insumoEditando, setInsumoEditando] = useState<Insumo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [insumoAEliminar, setInsumoAEliminar] = useState<Insumo | null>(null);
  const [opcionesAvanzadasOpen, setOpcionesAvanzadasOpen] = useState(false);

  // Formulario
  const [formData, setFormData] = useState<Partial<Insumo>>({
    nombre: '',
    categoria: 'otro',
    unidad: 'g',
    precio: undefined,
    contenidoNeto: undefined,
    unidadContenido: 'g',
    pesoNeto: undefined,
    stock: undefined,
    stockMinimo: undefined,
    stockMaximo: undefined,
    rendimiento: 100,
    alergenos: [],
  });

  // Cálculos automáticos de rendimiento en tiempo real
  const calcularRendimiento = () => {
    const pesoBruto = formData.contenidoNeto || 0;
    const pesoNeto = formData.pesoNeto || 0;
    const precio = formData.precio || 0;

    if (pesoBruto > 0 && pesoNeto > 0 && precio > 0) {
      const rendimiento = (pesoNeto / pesoBruto) * 100;
      const factorRendimiento = pesoBruto / pesoNeto;
      const costoPorUnidadNeta = precio / pesoNeto;
      const precioPorUnidadBruta = precio / pesoBruto;

      return {
        rendimiento: Math.round(rendimiento * 100) / 100,
        factorRendimiento: Math.round(factorRendimiento * 100) / 100,
        costoPorUnidadNeta: Math.round(costoPorUnidadNeta * 10000) / 10000,
        precioPorUnidadBruta: Math.round(precioPorUnidadBruta * 10000) / 10000,
        tieneDesperdicio: pesoNeto < pesoBruto,
        desperdicio: pesoBruto - pesoNeto,
        porcentajeDesperdicio: Math.round(((pesoBruto - pesoNeto) / pesoBruto) * 100 * 100) / 100,
      };
    }
    return {
      rendimiento: 100,
      factorRendimiento: 1,
      costoPorUnidadNeta: 0,
      precioPorUnidadBruta: precio > 0 && pesoBruto > 0 ? Math.round((precio / pesoBruto) * 10000) / 10000 : 0,
      tieneDesperdicio: false,
      desperdicio: 0,
      porcentajeDesperdicio: 0,
    };
  };

  const calculosRendimiento = calcularRendimiento();

  const insumosBajoStock = insumos.filter(i => i.stock <= i.stockMinimo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Calcular valores de rendimiento
      const { rendimiento, factorRendimiento, costoPorUnidadNeta } = calcularRendimiento();

      if (insumoEditando) {
        await updateInsumo({
          ...insumoEditando,
          ...formData,
          rendimiento,
          factorRendimiento,
          costoKgNeto: costoPorUnidadNeta,
        } as Insumo);
        success('Insumo actualizado', `${formData.nombre} ha sido actualizado correctamente`);
      } else {
        const nuevoInsumo: Insumo = {
          ...formData as Insumo,
          id: generateId(),
          fechaCreacion: new Date().toISOString(),
          fechaActualizacion: new Date().toISOString(),
          historialPrecios: [{ fecha: new Date().toISOString(), precio: formData.precio || 0 }],
          alergenos: formData.alergenos || [],
          rendimiento,
          factorRendimiento,
          costoKgNeto: costoPorUnidadNeta,
        };
        await addInsumo(nuevoInsumo);
        success('Insumo creado', `${formData.nombre} ha sido agregado correctamente`);
      }

      setDialogOpen(false);
      setInsumoEditando(null);
      resetForm();
      setOpcionesAvanzadasOpen(false);
    } catch {
      error('Error', 'No se pudo guardar el insumo');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      categoria: 'otro',
      unidad: 'g',
      precio: undefined,
      contenidoNeto: undefined,
      unidadContenido: 'g',
      pesoNeto: undefined,
      stock: undefined,
      stockMinimo: undefined,
      stockMaximo: undefined,
      rendimiento: 100,
      alergenos: [],
    });
  };

  const handleEdit = (insumo: Insumo) => {
    setInsumoEditando(insumo);
    setFormData({ ...insumo });
    setDialogOpen(true);
  };

  const confirmDelete = (insumo: Insumo) => {
    setInsumoAEliminar(insumo);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (insumoAEliminar) {
      try {
        await deleteInsumo(insumoAEliminar.id);
        success('Insumo eliminado', `${insumoAEliminar.nombre} ha sido eliminado`);
        setDeleteDialogOpen(false);
        setInsumoAEliminar(null);
      } catch {
        error('Error', 'No se pudo eliminar el insumo');
      }
    }
  };

  const handleExport = async (formato: 'excel' | 'csv' | 'pdf') => {
    try {
      switch (formato) {
        case 'pdf':
          await exportarListaInsumosPDF(insumos, configuracion || undefined);
          success('Exportación exitosa', 'PDF descargado correctamente');
          break;
        case 'excel':
          await exportarInsumosExcel(insumos);
          success('Exportación exitosa', 'Excel descargado correctamente');
          break;
        case 'csv':
          await exportarCSV(insumos, 'insumos');
          success('Exportación exitosa', 'CSV descargado correctamente');
          break;
      }
    } catch {
      error('Error', 'No se pudo exportar los datos');
    }
  };

  // Columnas para DataTable
  const columns: Column<Insumo>[] = [
    {
      key: 'nombre',
      header: 'Nombre',
      sortable: true,
      render: (insumo) => (
        <div>
          <p className="font-medium">{insumo.nombre}</p>
          {insumo.notas && (
            <p className="text-xs text-gray-500 truncate max-w-[200px]">{insumo.notas}</p>
          )}
        </div>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoría',
      sortable: true,
      render: (insumo) => (
        <Badge variant="secondary">
          {categoriasInsumo.find(c => c.value === insumo.categoria)?.label || insumo.categoria}
        </Badge>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      sortable: true,
      render: (insumo) => (
        <div className="flex items-center gap-2">
          <span>{formatNumber(insumo.stock || 0)} {insumo.unidad}</span>
          {insumo.stock <= (insumo.stockMinimo || 0) && (
            <AlertTriangle className="w-4 h-4 text-red-500" />
          )}
        </div>
      ),
    },
    {
      key: 'precio',
      header: 'Precio',
      sortable: true,
      render: (insumo) => formatCurrency(insumo.precio || 0),
    },
    {
      key: 'rendimiento',
      header: 'Rendimiento',
      sortable: true,
      render: (insumo) => (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-[80px]">
            <div
              className={cn(
                "h-full rounded-full",
                insumo.rendimiento && insumo.rendimiento >= 90 ? "bg-green-500" :
                insumo.rendimiento && insumo.rendimiento >= 70 ? "bg-yellow-500" : "bg-red-500"
              )}
              style={{ width: `${insumo.rendimiento || 100}%` }}
            />
          </div>
          <span className="font-medium text-sm w-10">{insumo.rendimiento || 100}%</span>
        </div>
      ),
    },
    {
      key: 'valorInventario',
      header: 'Valor Inventario',
      sortable: true,
      getValue: (insumo) => (insumo.precio || 0) * (insumo.stock || 0),
      render: (insumo) => (
        <span className="font-medium text-green-600">
          {formatCurrency((insumo.precio || 0) * (insumo.stock || 0))}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (insumo) => (
        (insumo.stock || 0) <= (insumo.stockMinimo || 0) ? (
          <Badge variant="destructive" className="gap-1">
            <AlertTriangle className="w-3 h-3" />
            Bajo Stock
          </Badge>
        ) : (
          <Badge variant="default" className="bg-green-500">
            OK
          </Badge>
        )
      ),
    },
  ];

  // Opciones de filtro
  const filterOptions = [
    {
      key: 'categoria',
      label: 'Categoría',
      options: categoriasInsumo.map(c => ({ value: c.value, label: c.label })),
    },
    {
      key: 'estado',
      label: 'Estado',
      options: [
        { value: 'ok', label: 'Stock OK' },
        { value: 'bajo', label: 'Stock Bajo' },
      ],
    },
  ];

  // Acciones para cada fila
  const rowActions = (insumo: Insumo) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleEdit(insumo)}>
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => confirmDelete(insumo)}
          className="text-red-600"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Insumos</h1>
          <p className="mt-1 text-muted-foreground">Gestiona tus ingredientes y materias primas</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <Download className="w-4 h-4 mr-2" />
                Exportar PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Exportar Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <ViewSwitcher 
            currentView={viewMode} 
            onViewChange={(mode) => setModuloViewMode('insumos', mode)} 
          />

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => { setInsumoEditando(null); resetForm(); }}
                className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
              >
                <Plus className="w-4 h-4" />
                Nuevo Insumo
              </Button>
            </DialogTrigger>
            <DialogContentLarge className="overflow-hidden">
              <DialogHeader className="px-6 py-4 border-b bg-gradient-to-r from-[#FF6B6B]/10 to-[#4ECDC4]/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#FF6B6B] flex items-center justify-center shadow-md">
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl font-bold text-gray-900">
                        {insumoEditando ? 'Editar Insumo' : 'Crear Nuevo Insumo'}
                      </DialogTitle>
                      <DialogDescription className="text-gray-600 mt-0.5 text-sm">
                        {insumoEditando
                          ? `Modificando: ${insumoEditando.nombre}`
                          : 'Completa la información del ingrediente o materia prima'}
                      </DialogDescription>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
                <div className="space-y-5">
                  {/* Sección 1: Información Básica */}
                  <div className="border rounded-lg overflow-hidden shadow-sm">
                    <div className="bg-gradient-to-r from-[#FF6B6B] to-[#FF8E7E] px-4 py-2.5">
                      <h3 className="text-white font-bold text-base flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-xs">1</span>
                        Información Básica
                      </h3>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50 border-b">
                          <TableHead className="w-[200px] font-bold text-gray-700 text-sm">Campo</TableHead>
                          <TableHead className="font-bold text-gray-700 text-sm">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B6B]"></div>
                              Nombre del Insumo
                              <span className="text-red-500">*</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-[#FF6B6B] cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Ingresa el nombre completo del ingrediente o materia prima</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Input
                              value={formData.nombre}
                              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                              placeholder="Ej: Harina de trigo todo uso"
                              required
                              className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                            />
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#4ECDC4]"></div>
                              Categoría
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-[#4ECDC4] cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Clasificación del insumo según su tipo</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Select
                              value={formData.categoria}
                              onValueChange={(v) => setFormData({ ...formData, categoria: v as CategoriaInsumo })}
                            >
                              <SelectTrigger className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]">
                                <SelectValue placeholder="Seleccionar categoría" />
                              </SelectTrigger>
                              <SelectContent>
                                {categoriasInsumo.map((cat) => (
                                  <SelectItem key={cat.value} value={cat.value}>
                                    {cat.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FFE66D]"></div>
                              Unidad de Medida
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-[#FFE66D] cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Unidad principal para mediciones y cálculos</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Select
                              value={formData.unidad}
                              onValueChange={(v) => setFormData({ ...formData, unidad: v as UnidadMedida })}
                            >
                              <SelectTrigger className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]">
                                <SelectValue placeholder="Seleccionar unidad" />
                              </SelectTrigger>
                              <SelectContent>
                                {unidadesMedida.map((u) => (
                                  <SelectItem key={u.value} value={u.value}>
                                    {u.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                              Notas / Especificaciones
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-purple-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Información adicional relevante (marca, proveedor, etc.)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Input
                              value={formData.notas || ''}
                              onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                              placeholder="Ej: Marca específica, proveedor..."
                              className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  {/* Sección 2: Datos de Compra */}
                  <div className="border rounded-lg overflow-hidden shadow-sm">
                    <div className="bg-gradient-to-r from-[#4ECDC4] to-[#6EE7DC] px-4 py-2.5">
                      <h3 className="text-white font-bold text-base flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-xs">2</span>
                        Datos de Compra
                      </h3>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50 border-b">
                          <TableHead className="w-[200px] font-bold text-gray-700 text-sm">Campo</TableHead>
                          <TableHead className="font-bold text-gray-700 text-sm">Valor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                              Precio de Compra
                              <span className="text-red-500">*</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-green-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Valor total pagado por el contenido del insumo</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">$</span>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.precio ?? ''}
                                onChange={(e) => setFormData({ ...formData, precio: parseOptionalNumber(e.target.value) })}
                                placeholder="0.00"
                                className="pl-8 h-9 text-sm font-medium text-green-600 border-blue-200 focus:border-[#FF6B6B]"
                                required
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                              Contenido Neto (Peso Bruto)
                              <span className="text-red-500">*</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Cantidad total del producto comprado (antes de limpieza)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={formData.contenidoNeto ?? ''}
                              onChange={(e) => setFormData({
                                ...formData,
                                contenidoNeto: parseOptionalNumber(e.target.value),
                                unidadContenido: formData.unidad
                              })}
                              placeholder="0"
                              className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                              required
                            />
                            <p className="text-xs text-gray-500 mt-0.5">Unidad: <span className="font-medium">{formData.unidad}</span></p>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                              Peso Neto (Aprovechable)
                              <span className="text-red-500">*</span>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-emerald-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Peso del producto después de limpieza/corte (lo que realmente se usa en recetas)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={formData.pesoNeto ?? ''}
                              onChange={(e) => setFormData({
                                ...formData,
                                pesoNeto: parseOptionalNumber(e.target.value)
                              })}
                              placeholder="0"
                              className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                              required
                            />
                            <p className="text-xs text-gray-500 mt-0.5">Unidad: <span className="font-medium">{formData.unidad}</span></p>
                          </TableCell>
                        </TableRow>
                        {/* Campos calculados de rendimiento */}
                        <TableRow className="hover:bg-blue-50/30 bg-yellow-50/50">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                              Rendimiento (%)
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-yellow-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Porcentaje de aprovechamiento (calculado automáticamente)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="h-7 text-xs font-bold bg-yellow-100 border-yellow-300 text-yellow-700">
                                <Percent className="w-3 h-3 mr-1" />
                                {calculosRendimiento.rendimiento.toFixed(2)}%
                              </Badge>
                              {calculosRendimiento.tieneDesperdicio && (
                                <span className="text-xs text-amber-600 font-medium">
                                  ({calculosRendimiento.porcentajeDesperdicio}% desperdicio)
                                </span>
                              )}
                              {!calculosRendimiento.tieneDesperdicio && (formData.pesoNeto || 0) > 0 && (
                                <span className="text-xs text-green-600 font-medium">(Sin desperdicio)</span>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30 bg-emerald-50/50">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                              Factor de Rendimiento
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-emerald-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Cuántas veces más debes comprar del peso neto que necesitas</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="h-7 text-xs font-bold bg-emerald-100 border-emerald-300 text-emerald-700">
                                  <CalculatorIcon className="w-3 h-3 mr-1" />
                                  {calculosRendimiento.factorRendimiento.toFixed(2)}x
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600">
                                Si necesitas <span className="font-semibold">100g</span> netos, compra <span className="font-semibold text-emerald-600">{Math.round(100 * calculosRendimiento.factorRendimiento)}g</span> brutos
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30 bg-green-50/50">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-600"></div>
                              Costo por {formData.unidad} Neto
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-green-600 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Costo real del producto limpio (este valor se usa en recetas)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500 font-medium">$</span>
                                <Badge variant="outline" className="h-7 text-xs font-bold bg-green-100 border-green-300 text-green-700">
                                  {calculosRendimiento.costoPorUnidadNeta.toFixed(4)}
                                </Badge>
                              </div>
                              <p className="text-xs text-green-600 font-medium">Usado para calcular costos en recetas</p>
                            </div>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-blue-50/30 bg-gray-50/50">
                          <TableCell className="font-medium text-gray-700 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                              Precio por {formData.unidad} Bruto
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-gray-500 cursor-help" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                    <p className="text-xs">Costo por unidad del producto sin limpiar</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </TableCell>
                          <TableCell className="py-3">
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">$</span>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={calculosRendimiento.precioPorUnidadBruta > 0 ? calculosRendimiento.precioPorUnidadBruta.toFixed(4) : '0.0000'}
                                disabled
                                className="pl-8 h-9 bg-gray-100 text-sm font-medium text-gray-700 border-0"
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">Calculado automáticamente</p>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  {/* Botón para expandir opciones avanzadas */}
                  <div className="flex justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setOpcionesAvanzadasOpen(!opcionesAvanzadasOpen)}
                      className="w-full border-dashed border-2 hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all"
                    >
                      {opcionesAvanzadasOpen ? (
                        <>
                          <span className="text-[#FF6B6B] font-semibold">− Ocultar campos adicionales</span>
                        </>
                      ) : (
                        <>
                          <span className="text-gray-600 font-semibold">+ Opciones Avanzadas</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Secciones avanzadas (colapsables) */}
                  {opcionesAvanzadasOpen && (
                    <>
                      {/* Inventario */}
                      <div className="border rounded-lg overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-orange-400 to-orange-300 px-4 py-2.5">
                          <h3 className="text-white font-bold text-base flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-xs">3</span>
                            Inventario
                          </h3>
                        </div>
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50 border-b">
                              <TableHead className="w-[200px] font-bold text-gray-700 text-sm">Campo</TableHead>
                              <TableHead className="font-bold text-gray-700 text-sm">Valor</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50/30">
                              <TableCell className="font-medium text-gray-700 py-3 text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                                  Stock Mínimo
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-orange-500 cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                        <p className="text-xs">Nivel mínimo para activar alerta de reposición</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={formData.stockMinimo ?? ''}
                                   onChange={(e) => setFormData({ ...formData, stockMinimo: parseOptionalNumber(e.target.value) })}
                                  placeholder="0"
                                  className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                                />
                                <p className="text-xs text-gray-500 mt-0.5">Alerta cuando esté por debajo</p>
                              </TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50/30">
                              <TableCell className="font-medium text-gray-700 py-3 text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                  Stock Máximo
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-blue-500 cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                        <p className="text-xs">Capacidad máxima de almacenamiento (opcional)</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={formData.stockMaximo || ''}
                                   onChange={(e) => setFormData({ ...formData, stockMaximo: parseOptionalNumber(e.target.value) })}
                                  placeholder="0 (opcional)"
                                  className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                                />
                                <p className="text-xs text-gray-500 mt-0.5">Límite superior de almacenamiento</p>
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </div>

                      {/* Información Adicional */}
                      <div className="border rounded-lg overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-purple-500 to-purple-400 px-4 py-2.5">
                          <h3 className="text-white font-bold text-base flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center text-xs">4</span>
                            Información Adicional
                          </h3>
                        </div>
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50 border-b">
                              <TableHead className="w-[200px] font-bold text-gray-700 text-sm">Campo</TableHead>
                              <TableHead className="font-bold text-gray-700 text-sm">Valor</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <TableRow className="hover:bg-blue-50/30">
                              <TableCell className="font-medium text-gray-700 py-3 text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                                  Fecha de Vencimiento
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-purple-500 cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                        <p className="text-xs">Fecha límite para consumo o utilización</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <Input
                                  type="date"
                                  value={formData.fechaVencimiento || ''}
                                  onChange={(e) => setFormData({ ...formData, fechaVencimiento: e.target.value })}
                                  className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50/30">
                              <TableCell className="font-medium text-gray-700 py-3 text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                  Número de Lote
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-indigo-500 cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                        <p className="text-xs">Identificador del lote para trazabilidad</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <Input
                                  value={formData.lote || ''}
                                  onChange={(e) => setFormData({ ...formData, lote: e.target.value })}
                                  placeholder="Ej: L-2024-001"
                                  className="h-9 text-sm border-blue-200 focus:border-[#FF6B6B]"
                                />
                              </TableCell>
                            </TableRow>
                            <TableRow className="hover:bg-blue-50/30">
                              <TableCell className="font-medium text-gray-700 py-3 text-sm align-top">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                  Alérgenos
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-red-500 cursor-help" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-[250px] bg-gray-900 text-white border-0">
                                        <p className="text-xs">Selecciona los alérgenos presentes en el insumo</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </TableCell>
                              <TableCell className="py-3">
                                <div className="flex flex-wrap gap-1.5">
                                  {alergenosDisponibles.map((alergeno) => (
                                    <Badge
                                      key={alergeno}
                                      variant={formData.alergenos?.includes(alergeno) ? 'default' : 'outline'}
                                      className={cn(
                                        "cursor-pointer transition-all h-6 px-2 text-xs",
                                        formData.alergenos?.includes(alergeno)
                                          ? "bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 text-white"
                                          : "hover:bg-gray-100"
                                      )}
                                      onClick={() => {
                                        const current = formData.alergenos || [];
                                        if (current.includes(alergeno)) {
                                          setFormData({ ...formData, alergenos: current.filter(a => a !== alergeno) });
                                        } else {
                                          setFormData({ ...formData, alergenos: [...current, alergeno] });
                                        }
                                      }}
                                    >
                                      {alergeno}
                                    </Badge>
                                  ))}
                                </div>
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </div>
                    </>
                  )}
                </div>

                {/* Resumen de Costos - Destacado */}
                {formData.precio && formData.precio > 0 && formData.contenidoNeto && formData.contenidoNeto > 0 && (
                  <div className="mt-5 rounded-lg overflow-hidden border border-[#4ECDC4]/30 shadow-md">
                    <div className="bg-gradient-to-r from-[#4ECDC4] to-[#6EE7DC] px-4 py-2.5">
                      <h3 className="text-white font-bold text-sm flex items-center gap-2">
                        <CalculatorIcon className="w-4 h-4" />
                        Resumen de Costos
                      </h3>
                    </div>
                    <div className="bg-white p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-gray-500">Precio Total:</div>
                            <div className="font-bold text-green-600">${formatNumber(formData.precio || 0)}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-gray-500">Peso Bruto:</div>
                            <div className="font-semibold text-gray-700">{formatNumber(formData.contenidoNeto)} {formData.unidad}</div>
                          </div>
                          {formData.pesoNeto && formData.pesoNeto > 0 && (
                            <div className="flex items-center gap-2">
                              <div className="text-xs text-gray-500">Peso Neto:</div>
                              <div className="font-semibold text-emerald-600">{formatNumber(formData.pesoNeto)} {formData.unidad}</div>
                            </div>
                          )}
                        </div>
                        <div className="text-right space-y-1">
                          <div>
                            <div className="text-xs text-gray-500">Costo por {formData.unidad} bruta</div>
                            <div className="text-lg font-bold text-gray-600">
                              ${formatNumber(calculosRendimiento.precioPorUnidadBruta)}
                            </div>
                          </div>
                          {formData.pesoNeto && formData.pesoNeto > 0 && (
                            <div>
                              <div className="text-xs text-gray-500">Costo por {formData.unidad} neto (real)</div>
                              <div className="text-xl font-bold text-[#4ECDC4]">
                                ${formatNumber(calculosRendimiento.costoPorUnidadNeta)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      {formData.pesoNeto && formData.pesoNeto > 0 && formData.pesoNeto < formData.contenidoNeto && (
                        <div className="mt-3 pt-3 border-t border-dashed text-xs text-center text-amber-600">
                          <span className="font-semibold">⚠️ {formatNumber(formData.contenidoNeto - formData.pesoNeto)} {formData.unidad} de desperdicio ({calculosRendimiento.porcentajeDesperdicio}%)</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <DialogFooter className="gap-2 pt-5 mt-5 border-t">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" className="h-10 px-6">
                      Cancelar
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 h-10 px-8 font-semibold shadow-md"
                  >
                    {insumoEditando ? (
                      <>
                        <Edit className="w-4 h-4 mr-2" />
                        Guardar Cambios
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Crear Insumo
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContentLarge>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Insumos</p>
                <p className="text-xl font-bold">{insumos.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Stock Bajo</p>
                <p className="text-xl font-bold">{insumosBajoStock.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Valor Inventario</p>
                <p className="text-xl font-bold">
                  {formatCurrency(insumos.reduce((sum, i) => sum + (i.precio * i.stock), 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Filter className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Categorías</p>
                <p className="text-xl font-bold">
                  {new Set(insumos.map(i => i.categoria)).size}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="todos">
        <TabsList>
          <TabsTrigger value="todos">Todos los Insumos</TabsTrigger>
          <TabsTrigger value="bajo-stock" className="gap-2">
            Stock Bajo
            {insumosBajoStock.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                {insumosBajoStock.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="space-y-4">
          {insumos.length > 0 ? (
            viewMode === 'list' ? (
              <DataTable
                data={insumos}
                columns={columns}
                keyExtractor={(item) => item.id}
                searchPlaceholder="Buscar insumos..."
                searchFields={['nombre', 'categoria']}
                filterOptions={filterOptions}
                actions={rowActions}
                emptyMessage="No se encontraron insumos"
                maxHeight="calc(100vh - 400px)"
              />
            ) : (
              <div className={cn(
                "grid gap-4 overflow-y-auto pr-2",
                viewMode === 'grid-md' ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              )} style={{ maxHeight: 'calc(100vh - 400px)' }}>
                {insumos.map((insumo) => (
                  <Card key={insumo.id} className="group hover:border-[#FF6B6B] transition-all overflow-hidden">
                    <CardContent className="p-0">
                      <div className={cn(
                        "flex flex-col",
                        viewMode === 'grid-lg' ? "h-auto" : "h-40"
                      )}>
                        <div className="p-4 flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div className="p-2 bg-gray-100 rounded-lg text-gray-600 group-hover:bg-[#FF6B6B]/10 group-hover:text-[#FF6B6B] transition-colors">
                              <Package className={viewMode === 'grid-lg' ? "w-8 h-8" : "w-5 h-5"} />
                            </div>
                            {rowActions(insumo)}
                          </div>
                          <h3 className={cn("font-bold truncate", viewMode === 'grid-lg' ? "text-lg" : "text-sm")}>
                            {insumo.nombre}
                          </h3>
                          <Badge variant="secondary" className="mt-1 text-[10px]">
                            {categoriasInsumo.find(c => c.value === insumo.categoria)?.label || insumo.categoria}
                          </Badge>
                          
                          {viewMode === 'grid-lg' && (
                             <div className="mt-4 space-y-2">
                               <div className="flex justify-between text-sm">
                                  <span className="text-gray-500">Stock:</span>
                                  <span className={cn("font-medium", insumo.stock <= insumo.stockMinimo ? "text-red-600" : "text-gray-900")}>
                                    {formatNumber(insumo.stock)} {insumo.unidad}
                                  </span>
                               </div>
                               <div className="flex justify-between text-sm">
                                  <span className="text-gray-500">Precio:</span>
                                  <span className="font-bold text-green-600">{formatCurrency(insumo.precio)}</span>
                               </div>
                               <div className="flex justify-between text-sm border-t pt-2 mt-2">
                                  <span className="text-gray-500">Rendimiento:</span>
                                  <span className="font-medium">{insumo.rendimiento || 100}%</span>
                               </div>
                             </div>
                          )}
                        </div>
                        {viewMode === 'grid-md' && (
                          <div className="bg-gray-50 p-3 mt-auto border-t flex justify-between items-center text-xs">
                             <span className="font-bold text-green-600">{formatCurrency(insumo.precio)}</span>
                             <span className={cn(insumo.stock <= insumo.stockMinimo ? "text-red-600 font-bold" : "text-gray-500")}>
                               {formatNumber(insumo.stock)} {insumo.unidad}
                             </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : (
            <Card>
              <EmptyState
                icon={<Package className="w-12 h-12" />}
                title="No hay insumos"
                description="Comienza agregando tu primer insumo para gestionar tu inventario"
                action={{
                  label: 'Agregar Insumo',
                  onClick: () => setDialogOpen(true),
                }}
              />
            </Card>
          )}
        </TabsContent>

        <TabsContent value="bajo-stock">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="w-5 h-5" />
                Insumos con Stock Bajo
              </CardTitle>
              <CardDescription>
                Estos insumos están por debajo del stock mínimo configurado
              </CardDescription>
            </CardHeader>
            <CardContent>
              {insumosBajoStock.length > 0 ? (
                <div className="space-y-2">
                  {insumosBajoStock.map((insumo) => (
                    <div
                      key={insumo.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-amber-50 border border-amber-200"
                    >
                      <div className="flex items-center gap-4">
                        <Package className="w-8 h-8 text-amber-500" />
                        <div>
                          <p className="font-medium">{insumo.nombre}</p>
                          <p className="text-sm text-gray-500">
                            Stock actual: {formatNumber(insumo.stock)} {insumo.unidad} | 
                            Mínimo: {formatNumber(insumo.stockMinimo)} {insumo.unidad}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEdit(insumo)}
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Actualizar Stock
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Package className="w-12 h-12" />}
                  title="¡Todo bien!"
                  description="No hay insumos con stock bajo"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Diálogo de confirmación de eliminación */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              ¿Eliminar insumo?
            </DialogTitle>
            <DialogDescription>
              Confirma si deseas eliminar este insumo del inventario de forma permanente.
            </DialogDescription>
          </DialogHeader>
          <p className="text-gray-600">
            ¿Estás seguro de que deseas eliminar <strong>{insumoAEliminar?.nombre}</strong>? 
            Esta acción no se puede deshacer.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
