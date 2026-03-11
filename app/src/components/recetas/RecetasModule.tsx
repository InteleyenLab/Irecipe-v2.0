// ============================================
// iRecipe PRO - Módulo de Recetas (Mejorado)
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { formatCurrency, formatNumber, formatTime, generateId, calcularCostoReceta, calcularCostoIngrediente, calcularPrecioSugerido, escalarReceta, obtenerAlergenosReceta, cn } from '@/lib/utils';
import type { Receta, CategoriaReceta, NivelDificultad, IngredienteReceta, UnidadMedida, Alergeno } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/common/EmptyState';

import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  ChefHat,
  Clock,
  Users,
  DollarSign,
  Heart,
  Download,
  Scale,
  AlertCircle,
  Package,
  Star,
  Eye,
} from 'lucide-react';
import { exportarRecetasExcel } from '@/lib/exporters';
import { ViewSwitcher } from '@/components/common/ViewSwitcher';
import { DataTable, type Column } from '@/components/common/DataTable';

const categoriasReceta: { value: CategoriaReceta; label: string }[] = [
  { value: 'pastel', label: 'Pastel' },
  { value: 'torta', label: 'Torta' },
  { value: 'galletas', label: 'Galletas' },
  { value: 'helado', label: 'Helado' },
  { value: 'mousse', label: 'Mousse' },
  { value: 'flan', label: 'Flan' },
  { value: 'pay', label: 'Pay' },
  { value: 'brownie', label: 'Brownie' },
  { value: 'cheesecake', label: 'Cheesecake' },
  { value: 'cupcake', label: 'Cupcake' },
  { value: 'pastelillo', label: 'Pastelillo' },
  { value: 'gelatina', label: 'Gelatina' },
  { value: 'pudin', label: 'Pudín' },
  { value: 'profiteroles', label: 'Profiteroles' },
  { value: 'macarons', label: 'Macarons' },
  { value: 'otro', label: 'Otro' },
];

const nivelesDificultad: { value: NivelDificultad; label: string; color: string }[] = [
  { value: 'facil', label: 'Fácil', color: 'bg-green-100 text-green-700' },
  { value: 'intermedio', label: 'Intermedio', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'dificil', label: 'Difícil', color: 'bg-orange-100 text-orange-700' },
  { value: 'profesional', label: 'Profesional', color: 'bg-red-100 text-red-700' },
];

export function RecetasModule() {
  const { 
    recetas, 
    insumos, 
    addReceta, 
    updateReceta, 
    deleteReceta, 
    configuracion,
    vistasModulos,
    setModuloViewMode
  } = useAppStore();
  const viewMode = vistasModulos.recetas || 'grid-md';
  const { success, error } = useToast();
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todas');
  const [recetaSeleccionada, setRecetaSeleccionada] = useState<Receta | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [escaladoDialogOpen, setEscaladoDialogOpen] = useState(false);
  const [detalleDialogOpen, setDetalleDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [recetaAEliminar, setRecetaAEliminar] = useState<Receta | null>(null);
  const [nuevasPorciones, setNuevasPorciones] = useState(1);
  const [recetaEditando, setRecetaEditando] = useState<Receta | null>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Receta>>({
    nombre: '',
    descripcion: '',
    categoria: 'otro',
    nivelDificultad: 'intermedio',
    tiempoPreparacion: 30,
    tiempoCoccion: 30,
    porciones: 1,
    porcionesOriginales: 1,
    ingredientes: [],
    instrucciones: [],
    tags: [],
    margenGanancia: configuracion?.margenGananciaDefault || 30,
    esFavorita: false,
    alergenos: [],
  });
  const [nuevoIngrediente, setNuevoIngrediente] = useState<Partial<IngredienteReceta>>({
    insumoId: '',
    cantidad: 0,
    unidad: 'g',
    opcional: false,
  });
  const [nuevaInstruccion, setNuevaInstruccion] = useState('');

  const recetasFiltradas = recetas.filter((receta) => {
    const coincideBusqueda = receta.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = categoriaFiltro === 'todas' || receta.categoria === categoriaFiltro;
    return coincideBusqueda && coincideCategoria;
  });

  const columns: Column<Receta>[] = [
    {
      key: 'nombre',
      header: 'Nombre',
      sortable: true,
      render: (receta) => (
        <div className="flex items-center gap-2">
          {receta.esFavorita && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
          <span className="font-medium">{receta.nombre}</span>
        </div>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoría',
      sortable: true,
      render: (receta) => (
        <Badge variant="secondary">
          {categoriasReceta.find(c => c.value === receta.categoria)?.label || receta.categoria}
        </Badge>
      ),
    },
    {
      key: 'tiempoTotal',
      header: 'Tiempo',
      sortable: true,
      render: (receta) => (
        <div className="flex items-center gap-1 text-gray-500">
          <Clock className="w-4 h-4" />
          {formatTime(receta.tiempoTotal)}
        </div>
      ),
    },
    {
      key: 'costoTotal',
      header: 'Costo',
      sortable: true,
      render: (receta) => formatCurrency(receta.costoTotal),
    },
    {
      key: 'precioSugerido',
      header: 'Precio Sug.',
      sortable: true,
      render: (receta) => (
        <span className="text-green-600 font-medium">
          {formatCurrency(receta.precioSugerido)}
        </span>
      ),
    },
  ];

  const rowActionsTable = (receta: Receta) => (
    <div className="flex gap-1">
      <Button variant="ghost" size="icon" onClick={() => verDetalle(receta)}>
        <Eye className="w-4 h-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => handleEdit(receta)}>
        <Edit className="w-4 h-4" />
      </Button>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const costoTotal = calcularCostoReceta(formData as Receta);
      const costoPorPorcion = costoTotal / (formData.porciones || 1);
      const precioSugerido = calcularPrecioSugerido(costoPorPorcion, formData.margenGanancia || 30);
      const alergenos = obtenerAlergenosReceta(formData as Receta) as Alergeno[];
      
      if (recetaEditando) {
        const recetaData: Receta = {
          ...recetaEditando,
          ...formData as Receta,
          costoTotal,
          costoPorPorcion,
          precioSugerido,
          tiempoTotal: (formData.tiempoPreparacion || 0) + (formData.tiempoCoccion || 0),
          fechaActualizacion: new Date().toISOString(),
          alergenos,
        };
        await updateReceta(recetaData);
        success('Receta actualizada', `${formData.nombre} ha sido actualizada correctamente`);
      } else {
        const recetaData: Receta = {
          ...formData as Receta,
          id: generateId(),
          costoTotal,
          costoPorPorcion,
          precioSugerido,
          tiempoTotal: (formData.tiempoPreparacion || 0) + (formData.tiempoCoccion || 0),
          fechaCreacion: new Date().toISOString(),
          fechaActualizacion: new Date().toISOString(),
          version: 1,
          alergenos,
        };
        await addReceta(recetaData);
        success('Receta creada', `${formData.nombre} ha sido creada correctamente`);
      }
      
      setDialogOpen(false);
      setRecetaEditando(null);
      resetForm();
    } catch {
      error('Error', 'No se pudo guardar la receta');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      categoria: 'otro',
      nivelDificultad: 'intermedio',
      tiempoPreparacion: 30,
      tiempoCoccion: 30,
      porciones: 1,
      porcionesOriginales: 1,
      ingredientes: [],
      instrucciones: [],
      tags: [],
      margenGanancia: configuracion?.margenGananciaDefault || 30,
      esFavorita: false,
      alergenos: [],
    });
    setNuevoIngrediente({ insumoId: '', cantidad: 0, unidad: 'g', opcional: false });
    setNuevaInstruccion('');
  };

  const handleEdit = (receta: Receta) => {
    setRecetaEditando(receta);
    setFormData({ ...receta });
    setDialogOpen(true);
  };

  const handleNuevaReceta = () => {
    setRecetaEditando(null);
    resetForm();
    setDialogOpen(true);
  };

  const agregarIngrediente = () => {
    if (!nuevoIngrediente.insumoId || !nuevoIngrediente.cantidad) return;
    
    const insumo = insumos.find(i => i.id === nuevoIngrediente.insumoId);
    if (!insumo) return;
    
    const ingrediente: IngredienteReceta = {
      id: generateId(),
      insumoId: insumo.id,
      insumo,
      cantidad: nuevoIngrediente.cantidad || 0,
      unidad: nuevoIngrediente.unidad as UnidadMedida,
      cantidadOriginal: nuevoIngrediente.cantidad || 0,
      unidadOriginal: nuevoIngrediente.unidad as UnidadMedida,
      costo: calcularCostoIngrediente({
        id: '',
        insumoId: insumo.id,
        insumo,
        cantidad: nuevoIngrediente.cantidad || 0,
        unidad: nuevoIngrediente.unidad as UnidadMedida,
        cantidadOriginal: nuevoIngrediente.cantidad || 0,
        unidadOriginal: nuevoIngrediente.unidad as UnidadMedida,
        costo: 0,
        opcional: nuevoIngrediente.opcional || false,
      }),
      opcional: nuevoIngrediente.opcional || false,
    };
    
    setFormData({
      ...formData,
      ingredientes: [...(formData.ingredientes || []), ingrediente],
    });
    
    setNuevoIngrediente({ insumoId: '', cantidad: 0, unidad: 'g', opcional: false });
  };

  const eliminarIngrediente = (id: string) => {
    setFormData({
      ...formData,
      ingredientes: formData.ingredientes?.filter(i => i.id !== id) || [],
    });
  };

  const agregarInstruccion = () => {
    if (!nuevaInstruccion.trim()) return;
    
    setFormData({
      ...formData,
      instrucciones: [...(formData.instrucciones || []), nuevaInstruccion.trim()],
    });
    setNuevaInstruccion('');
  };

  const eliminarInstruccion = (index: number) => {
    setFormData({
      ...formData,
      instrucciones: formData.instrucciones?.filter((_, i) => i !== index) || [],
    });
  };

  const confirmDelete = (receta: Receta) => {
    setRecetaAEliminar(receta);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (recetaAEliminar) {
      try {
        await deleteReceta(recetaAEliminar.id);
        success('Receta eliminada', `${recetaAEliminar.nombre} ha sido eliminada`);
        setDeleteDialogOpen(false);
        setRecetaAEliminar(null);
      } catch {
        error('Error', 'No se pudo eliminar la receta');
      }
    }
  };

  const toggleFavorito = async (receta: Receta) => {
    try {
      await updateReceta({ ...receta, esFavorita: !receta.esFavorita });
      success(
        receta.esFavorita ? 'Eliminado de favoritos' : 'Agregado a favoritos',
        `${receta.nombre} ${receta.esFavorita ? 'ya no es favorita' : 'ahora es favorita'}`
      );
    } catch {
      error('Error', 'No se pudo actualizar');
    }
  };

  const handleEscalar = () => {
    if (!recetaSeleccionada) return;
    const escalada = escalarReceta(recetaSeleccionada, nuevasPorciones);
    setRecetaSeleccionada(escalada);
    setEscaladoDialogOpen(false);
    success('Receta escalada', `Ahora la receta es para ${nuevasPorciones} porciones`);
  };

  const handleExportExcel = async () => {
    try {
      await exportarRecetasExcel(recetas);
      success('Exportación exitosa', 'Excel descargado correctamente');
    } catch {
      error('Error', 'No se pudo exportar el Excel');
    }
  };

  const verDetalle = (receta: Receta) => {
    setRecetaSeleccionada(receta);
    setDetalleDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Recetas</h1>
          <p className="mt-1 text-muted-foreground">Gestiona tus recetas y calcula costos</p>
        </div>
        <div className="flex gap-2">
          <ViewSwitcher 
            currentView={viewMode} 
            onViewChange={(mode) => setModuloViewMode('recetas', mode)} 
          />
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={handleExportExcel}
          >
            <Download className="w-4 h-4" />
            Exportar Excel
          </Button>
          <Button 
            className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
            onClick={handleNuevaReceta}
          >
            <Plus className="w-4 h-4" />
            Nueva Receta
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#FF6B6B]/10 rounded-lg">
                <ChefHat className="w-5 h-5 text-[#FF6B6B]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Recetas</p>
                <p className="text-xl font-bold">{recetas.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-100 rounded-lg">
                <Heart className="w-5 h-5 text-pink-500" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Favoritas</p>
                <p className="text-xl font-bold">{recetas.filter(r => r.esFavorita).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Costo Promedio</p>
                <p className="text-xl font-bold">
                  {formatCurrency(recetas.length > 0 
                    ? recetas.reduce((sum, r) => sum + r.costoTotal, 0) / recetas.length 
                    : 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tiempo Promedio</p>
                <p className="text-xl font-bold">
                  {recetas.length > 0 
                    ? Math.round(recetas.reduce((sum, r) => sum + r.tiempoTotal, 0) / recetas.length)
                    : 0} min
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Buscar recetas..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Todas las categorías" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las categorías</SelectItem>
            {categoriasReceta.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Recetas Grid / List */}
      {recetasFiltradas.length > 0 ? (
        viewMode === 'list' ? (
          <DataTable
            data={recetasFiltradas}
            columns={columns}
            keyExtractor={(item) => item.id}
            searchPlaceholder="Buscar recetas..."
            searchFields={['nombre', 'categoria']}
            actions={rowActionsTable}
            onRowClick={(receta) => verDetalle(receta)}
            maxHeight="calc(100vh - 400px)"
          />
        ) : (
          <div className={cn(
            "grid gap-4 overflow-y-auto pr-2 pb-4",
            viewMode === 'grid-md' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          )} style={{ maxHeight: 'calc(100vh - 400px)' }}>
            {recetasFiltradas.map((receta) => (
              <Card key={receta.id} className="hover:shadow-lg transition-all group hover:border-[#FF6B6B]">
                <CardHeader className="pb-3 px-4 pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className={cn("truncate", viewMode === 'grid-lg' ? "text-xl" : "text-base")}>
                          {receta.nombre}
                        </CardTitle>
                        {receta.esFavorita && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />}
                      </div>
                      <CardDescription className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="secondary" className="text-[10px]">
                          {categoriasReceta.find(c => c.value === receta.categoria)?.label}
                        </Badge>
                        <span className="flex items-center gap-1 text-[11px]">
                          <Clock className="w-3 h-3" />
                          {formatTime(receta.tiempoTotal)}
                        </span>
                      </CardDescription>
                    </div>
                    {viewMode === 'grid-md' && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleFavorito(receta)}>
                          <Heart className={cn('w-4 h-4', receta.esFavorita ? 'text-pink-500 fill-pink-500' : 'text-gray-400')} />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 px-4 pb-4">
                  {viewMode === 'grid-lg' && (
                    <div className="flex items-center gap-4 text-sm mb-2">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4 text-gray-400" />
                        {receta.porciones} porciones
                      </span>
                      <span className="flex items-center gap-1">
                        <Package className="w-4 h-4 text-gray-400" />
                        {receta.ingredientes.length} ing.
                      </span>
                    </div>
                  )}
                  
                  <div className={cn("grid gap-2 text-sm", viewMode === 'grid-lg' ? "grid-cols-2" : "grid-cols-1")}>
                    <div className="p-2 bg-gray-50 rounded flex justify-between items-center lg:block">
                      <span className="text-[10px] text-gray-500 uppercase block">Costo total</span>
                      <p className="font-semibold">{formatCurrency(receta.costoTotal)}</p>
                    </div>
                    <div className="p-2 bg-green-50 rounded flex justify-between items-center lg:block">
                      <span className="text-[10px] text-gray-500 uppercase block">Precio sugerido</span>
                      <p className="font-semibold text-green-600">{formatCurrency(receta.precioSugerido)}</p>
                    </div>
                  </div>

                  {viewMode === 'grid-lg' && receta.alergenos.length > 0 && (
                    <div className="flex items-center gap-1 text-amber-600 text-[10px] bg-amber-50 p-1.5 rounded">
                      <AlertCircle className="w-3 h-3" />
                      Contiene: {receta.alergenos.slice(0, 3).join(', ')}{receta.alergenos.length > 3 ? '...' : ''}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between p-3 bg-gray-50/50 border-t items-center mt-auto">
                  <div className="flex gap-0.5">
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-[11px]" onClick={() => verDetalle(receta)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Ver
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-[11px]" onClick={() => { setRecetaSeleccionada(receta); setEscaladoDialogOpen(true); }}>
                      <Scale className="w-3.5 h-3.5 mr-1" />
                      Escalar
                    </Button>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(receta)}>
                        <Edit className="w-4 h-4 mr-2" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleFavorito(receta)}>
                        <Heart className="w-4 h-4 mr-2" /> {receta.esFavorita ? 'Quitar favorito' : 'Favorito'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => confirmDelete(receta)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardFooter>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          <EmptyState
            icon={<ChefHat className="w-12 h-12" />}
            title="No hay recetas"
            description={busqueda || categoriaFiltro !== 'todas' 
              ? "No se encontraron recetas con los filtros aplicados"
              : "Comienza creando tu primera receta"
            }
            action={!busqueda && categoriaFiltro === 'todas' ? {
              label: 'Crear Receta',
              onClick: handleNuevaReceta,
            } : undefined}
          />
        </Card>
      )}

      {/* Dialog de Crear/Editar Receta */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{recetaEditando ? 'Editar Receta' : 'Crear Nueva Receta'}</DialogTitle>
            <DialogDescription>
              Completa la informacion principal, ingredientes e instrucciones de la receta antes de guardarla.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información básica */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la receta *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Torta de Chocolate"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoria">Categoría</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(v) => setFormData({ ...formData, categoria: v as CategoriaReceta })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriasReceta.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Describe brevemente la receta..."
                rows={2}
              />
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dificultad">Dificultad</Label>
                <Select
                  value={formData.nivelDificultad}
                  onValueChange={(v) => setFormData({ ...formData, nivelDificultad: v as NivelDificultad })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {nivelesDificultad.map((n) => (
                      <SelectItem key={n.value} value={n.value}>
                        {n.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="porciones">Porciones</Label>
                <Input
                  id="porciones"
                  type="number"
                  min="1"
                  value={formData.porciones}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    porciones: parseInt(e.target.value),
                    porcionesOriginales: parseInt(e.target.value)
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tiempoPrep">Tiempo Prep. (min)</Label>
                <Input
                  id="tiempoPrep"
                  type="number"
                  min="0"
                  value={formData.tiempoPreparacion}
                  onChange={(e) => setFormData({ ...formData, tiempoPreparacion: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tiempoCoccion">Tiempo Cocción (min)</Label>
                <Input
                  id="tiempoCoccion"
                  type="number"
                  min="0"
                  value={formData.tiempoCoccion}
                  onChange={(e) => setFormData({ ...formData, tiempoCoccion: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <Separator />

            {/* Ingredientes */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Package className="w-5 h-5" />
                Ingredientes
              </h3>
              
              <div className="grid grid-cols-4 gap-2">
                <Select
                  value={nuevoIngrediente.insumoId}
                  onValueChange={(v) => setNuevoIngrediente({ ...nuevoIngrediente, insumoId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar insumo" />
                  </SelectTrigger>
                  <SelectContent>
                    {insumos.map((insumo) => (
                      <SelectItem key={insumo.id} value={insumo.id}>
                        {insumo.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Cantidad"
                  value={nuevoIngrediente.cantidad || ''}
                  onChange={(e) => setNuevoIngrediente({ ...nuevoIngrediente, cantidad: parseFloat(e.target.value) })}
                />
                <Select
                  value={nuevoIngrediente.unidad}
                  onValueChange={(v) => setNuevoIngrediente({ ...nuevoIngrediente, unidad: v as UnidadMedida })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Unidad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                    <SelectItem value="l">L</SelectItem>
                    <SelectItem value="unidad">unidad</SelectItem>
                    <SelectItem value="cda">cda</SelectItem>
                    <SelectItem value="cdta">cdta</SelectItem>
                  </SelectContent>
                </Select>
                <Button type="button" onClick={agregarIngrediente} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </div>

              {formData.ingredientes && formData.ingredientes.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ingrediente</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.ingredientes.map((ing) => (
                      <TableRow key={ing.id}>
                        <TableCell>{ing.insumo?.nombre || 'Insumo'}</TableCell>
                        <TableCell>{formatNumber(ing.cantidad)} {ing.unidad}</TableCell>
                        <TableCell>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={() => eliminarIngrediente(ing.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>

            <Separator />

            {/* Instrucciones */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <ChefHat className="w-5 h-5" />
                Instrucciones
              </h3>
              
              <div className="flex gap-2">
                <Textarea
                  value={nuevaInstruccion}
                  onChange={(e) => setNuevaInstruccion(e.target.value)}
                  placeholder="Escribe el paso a seguir..."
                  className="flex-1"
                  rows={2}
                />
                <Button type="button" onClick={agregarInstruccion} variant="outline" className="self-start">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.instrucciones && formData.instrucciones.length > 0 && (
                <ol className="space-y-2">
                  {formData.instrucciones.map((instr, index) => (
                    <li key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded">
                      <span className="font-medium text-[#FF6B6B]">{index + 1}.</span>
                      <span className="flex-1">{instr}</span>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        onClick={() => eliminarInstruccion(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <Separator />

            {/* Margen */}
            <div className="space-y-2">
              <Label htmlFor="margen">Margen de Ganancia (%)</Label>
              <Input
                id="margen"
                type="number"
                min="0"
                max="100"
                value={formData.margenGanancia}
                onChange={(e) => setFormData({ ...formData, margenGanancia: parseFloat(e.target.value) })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                {recetaEditando ? 'Guardar Cambios' : 'Crear Receta'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog de Detalle de Receta */}
      <Dialog open={detalleDialogOpen} onOpenChange={setDetalleDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ChefHat className="w-6 h-6 text-[#FF6B6B]" />
              {recetaSeleccionada?.nombre}
            </DialogTitle>
            <DialogDescription>
              Consulta el detalle completo de la receta seleccionada, incluidos costos, ingredientes e instrucciones.
            </DialogDescription>
          </DialogHeader>
          {recetaSeleccionada && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {categoriasReceta.find(c => c.value === recetaSeleccionada.categoria)?.label}
                </Badge>
                <Badge className={nivelesDificultad.find(d => d.value === recetaSeleccionada.nivelDificultad)?.color}>
                  {nivelesDificultad.find(d => d.value === recetaSeleccionada.nivelDificultad)?.label}
                </Badge>
                {recetaSeleccionada.esFavorita && (
                  <Badge className="bg-pink-100 text-pink-700">
                    <Heart className="w-3 h-3 mr-1 fill-pink-500" />
                    Favorita
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                  <p className="text-sm text-gray-500">Tiempo total</p>
                  <p className="font-semibold">{formatTime(recetaSeleccionada.tiempoTotal)}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <Users className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                  <p className="text-sm text-gray-500">Porciones</p>
                  <p className="font-semibold">{recetaSeleccionada.porciones}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <Package className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                  <p className="text-sm text-gray-500">Ingredientes</p>
                  <p className="font-semibold">{recetaSeleccionada.ingredientes.length}</p>
                </div>
              </div>

              {recetaSeleccionada.descripcion && (
                <div>
                  <h4 className="font-semibold mb-2">Descripción</h4>
                  <p className="text-gray-600">{recetaSeleccionada.descripcion}</p>
                </div>
              )}

              <div>
                <h4 className="font-semibold mb-2">Ingredientes</h4>
                <ul className="space-y-1">
                  {recetaSeleccionada.ingredientes.map((ing, i) => (
                    <li key={i} className="flex justify-between py-1 border-b border-gray-100">
                      <span>{ing.insumo?.nombre}</span>
                      <span className="text-gray-500">{formatNumber(ing.cantidad)} {ing.unidad}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {recetaSeleccionada.instrucciones.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Instrucciones</h4>
                  <ol className="space-y-2">
                    {recetaSeleccionada.instrucciones.map((instr, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-medium text-[#FF6B6B] min-w-[24px]">{i + 1}.</span>
                        <span className="text-gray-600">{instr}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Costo total</p>
                  <p className="font-semibold text-lg">{formatCurrency(recetaSeleccionada.costoTotal)}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Costo por porción</p>
                  <p className="font-semibold text-lg">{formatCurrency(recetaSeleccionada.costoPorPorcion)}</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg text-center">
                  <p className="text-sm text-gray-500">Precio sugerido</p>
                  <p className="font-semibold text-lg text-green-600">{formatCurrency(recetaSeleccionada.precioSugerido)}</p>
                </div>
              </div>

              {recetaSeleccionada.alergenos.length > 0 && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <span className="text-amber-700">
                    <strong>Alérgenos:</strong> {recetaSeleccionada.alergenos.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Escalar Dialog */}
      <Dialog open={escaladoDialogOpen} onOpenChange={setEscaladoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Escalar Receta</DialogTitle>
            <DialogDescription>
              Ajusta la cantidad de porciones para recalcular automaticamente la receta seleccionada.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Receta: <strong>{recetaSeleccionada?.nombre}</strong>
            </p>
            <p className="text-sm text-gray-500">
              Porciones originales: {recetaSeleccionada?.porcionesOriginales}
            </p>
            <div className="space-y-2">
              <Label>Nuevas porciones</Label>
              <Input
                type="number"
                min="1"
                value={nuevasPorciones}
                onChange={(e) => setNuevasPorciones(parseInt(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEscaladoDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEscalar} className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
              Escalar Receta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación de eliminación */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              ¿Eliminar receta?
            </DialogTitle>
            <DialogDescription>
              Confirma si deseas eliminar esta receta y retirar su informacion del catalogo.
            </DialogDescription>
          </DialogHeader>
          <p className="text-gray-600">
            ¿Estás seguro de que deseas eliminar <strong>{recetaAEliminar?.nombre}</strong>? 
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
