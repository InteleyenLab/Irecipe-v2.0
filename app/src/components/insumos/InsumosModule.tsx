// ============================================
// iRecipe PRO - Módulo de Insumos (Mejorado)
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatNumber, generateId } from '@/lib/utils';
import type { Insumo, CategoriaInsumo, UnidadMedida } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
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
  Search,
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
} from 'lucide-react';
import { exportarListaInsumosPDF, exportarInsumosExcel, exportarCSV } from '@/lib/exporters';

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

export function InsumosModule() {
  const { insumos, addInsumo, updateInsumo, deleteInsumo, configuracion } = useAppStore();
  const { success, error } = useToast();
  const [insumoEditando, setInsumoEditando] = useState<Insumo | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [insumoAEliminar, setInsumoAEliminar] = useState<Insumo | null>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Insumo>>({
    nombre: '',
    categoria: 'otro',
    unidad: 'g',
    precio: 0,
    contenidoNeto: 0,
    unidadContenido: 'g',
    stock: 0,
    stockMinimo: 0,
    alergenos: [],
  });

  const insumosBajoStock = insumos.filter(i => i.stock <= i.stockMinimo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (insumoEditando) {
        await updateInsumo({ ...insumoEditando, ...formData } as Insumo);
        success('Insumo actualizado', `${formData.nombre} ha sido actualizado correctamente`);
      } else {
        const nuevoInsumo: Insumo = {
          ...formData as Insumo,
          id: generateId(),
          fechaCreacion: new Date().toISOString(),
          fechaActualizacion: new Date().toISOString(),
          historialPrecios: [{ fecha: new Date().toISOString(), precio: formData.precio || 0 }],
          alergenos: formData.alergenos || [],
        };
        await addInsumo(nuevoInsumo);
        success('Insumo creado', `${formData.nombre} ha sido agregado correctamente`);
      }
      
      setDialogOpen(false);
      setInsumoEditando(null);
      resetForm();
    } catch (err) {
      error('Error', 'No se pudo guardar el insumo');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      categoria: 'otro',
      unidad: 'g',
      precio: 0,
      contenidoNeto: 0,
      unidadContenido: 'g',
      stock: 0,
      stockMinimo: 0,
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
      } catch (err) {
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
    } catch (err) {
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
          <span>{formatNumber(insumo.stock)} {insumo.unidad}</span>
          {insumo.stock <= insumo.stockMinimo && (
            <AlertTriangle className="w-4 h-4 text-red-500" />
          )}
        </div>
      ),
    },
    {
      key: 'precio',
      header: 'Precio',
      sortable: true,
      render: (insumo) => formatCurrency(insumo.precio),
    },
    {
      key: 'valorInventario',
      header: 'Valor Inventario',
      sortable: true,
      getValue: (insumo) => insumo.precio * insumo.stock,
      render: (insumo) => (
        <span className="font-medium text-green-600">
          {formatCurrency(insumo.precio * insumo.stock)}
        </span>
      ),
    },
    {
      key: 'estado',
      header: 'Estado',
      render: (insumo) => (
        insumo.stock <= insumo.stockMinimo ? (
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
          <h1 className="text-3xl font-bold text-gray-900">Insumos</h1>
          <p className="text-gray-500 mt-1">Gestiona tus ingredientes y materias primas</p>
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
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {insumoEditando ? 'Editar Insumo' : 'Nuevo Insumo'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Harina de trigo"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="categoria">Categoría</Label>
                    <Select
                      value={formData.categoria}
                      onValueChange={(v) => setFormData({ ...formData, categoria: v as CategoriaInsumo })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categoriasInsumo.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unidad">Unidad</Label>
                    <Select
                      value={formData.unidad}
                      onValueChange={(v) => setFormData({ ...formData, unidad: v as UnidadMedida })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {unidadesMedida.map((u) => (
                          <SelectItem key={u.value} value={u.value}>
                            {u.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="precio">Precio *</Label>
                    <Input
                      id="precio"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.precio}
                      onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contenidoNeto">Contenido Neto</Label>
                    <Input
                      id="contenidoNeto"
                      type="number"
                      min="0"
                      value={formData.contenidoNeto}
                      onChange={(e) => setFormData({ ...formData, contenidoNeto: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Actual</Label>
                    <Input
                      id="stock"
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stockMinimo">Stock Mínimo</Label>
                    <Input
                      id="stockMinimo"
                      type="number"
                      min="0"
                      value={formData.stockMinimo}
                      onChange={(e) => setFormData({ ...formData, stockMinimo: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Cancelar</Button>
                  </DialogClose>
                  <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                    {insumoEditando ? 'Guardar Cambios' : 'Crear Insumo'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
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
