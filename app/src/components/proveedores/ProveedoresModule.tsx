// @ts-nocheck
// ============================================
// iRecipe PRO - Módulo de Proveedores
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { formatCurrency, formatDate, generateId } from '@/lib/utils';
import type { Proveedor, Insumo, ProductoProveedor } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { StarRating } from './StarRating';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Truck,
  Star,
  Phone,
  Mail,
  MapPin,
  Globe,
  Package,
  TrendingDown,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export function ProveedoresModule() {
  const { proveedores, insumos, addProveedor, updateProveedor, deleteProveedor } = useAppStore();
  const [busqueda, setBusqueda] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState<Proveedor | null>(null);
  const [proveedorEditando, setProveedorEditando] = useState<Proveedor | null>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Proveedor>>({
    nombre: '',
    contacto: '',
    telefono: '',
    email: '',
    direccion: '',
    sitioWeb: '',
    notas: '',
    productos: [],
    rating: 3,
    activo: true,
  });
  const [nuevoProducto, setNuevoProducto] = useState<Partial<ProductoProveedor>>({
    insumoId: '',
    precio: 0,
    unidad: 'kg',
    tiempoEntrega: 1,
    cantidadMinima: 1,
  });

  const proveedoresFiltrados = proveedores.filter((prov) => {
    const termino = busqueda.toLowerCase();
    return (
      prov.nombre.toLowerCase().includes(termino) ||
      prov.contacto?.toLowerCase().includes(termino) ||
      prov.telefono?.includes(termino)
    );
  });

  const proveedoresActivos = proveedoresFiltrados.filter(p => p.activo);
  const proveedoresInactivos = proveedoresFiltrados.filter(p => !p.activo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (proveedorEditando) {
      await updateProveedor({ ...proveedorEditando, ...formData } as Proveedor);
    } else {
      const nuevoProveedor: Proveedor = {
        ...formData as Proveedor,
        id: generateId(),
        fechaRegistro: new Date().toISOString(),
      };
      await addProveedor(nuevoProveedor);
    }
    
    setDialogOpen(false);
    setProveedorEditando(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      contacto: '',
      telefono: '',
      email: '',
      direccion: '',
      sitioWeb: '',
      notas: '',
      productos: [],
      rating: 3,
      activo: true,
    });
    setNuevoProducto({
      insumoId: '',
      precio: 0,
      unidad: 'kg',
      tiempoEntrega: 1,
      cantidadMinima: 1,
    });
  };

  const agregarProducto = () => {
    if (!nuevoProducto.insumoId) return;
    
    const producto: ProductoProveedor = {
      insumoId: nuevoProducto.insumoId,
      precio: nuevoProducto.precio || 0,
      unidad: nuevoProducto.unidad || 'kg',
      tiempoEntrega: nuevoProducto.tiempoEntrega || 1,
      cantidadMinima: nuevoProducto.cantidadMinima || 1,
      ultimaActualizacion: new Date().toISOString(),
    };
    
    setFormData({
      ...formData,
      productos: [...(formData.productos || []), producto],
    });
    
    setNuevoProducto({
      insumoId: '',
      precio: 0,
      unidad: 'kg',
      tiempoEntrega: 1,
      cantidadMinima: 1,
    });
  };

  const eliminarProducto = (insumoId: string) => {
    setFormData({
      ...formData,
      productos: formData.productos?.filter(p => p.insumoId !== insumoId) || [],
    });
  };

  const handleEdit = (proveedor: Proveedor) => {
    setProveedorEditando(proveedor);
    setFormData({ ...proveedor });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este proveedor?')) {
      await deleteProveedor(id);
    }
  };

  const toggleActivo = async (proveedor: Proveedor) => {
    await updateProveedor({ ...proveedor, activo: !proveedor.activo });
  };

  // Comparar precios de un insumo entre proveedores
  const compararPrecios = (insumoId: string) => {
    const comparaciones = proveedores
      .filter(p => p.activo)
      .map(p => {
        const producto = p.productos.find(prod => prod.insumoId === insumoId);
        return producto ? { proveedor: p, producto } : null;
      })
      .filter(Boolean)
      .sort((a, b) => (a?.producto.precio || 0) - (b?.producto.precio || 0));
    
    return comparaciones;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Proveedores</h1>
          <p className="text-gray-500 mt-1">Gestiona tus proveedores y compara precios</p>
        </div>
        <Button 
          onClick={() => { setProveedorEditando(null); resetForm(); setDialogOpen(true); }}
          className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Proveedor
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Truck className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Proveedores</p>
                <p className="text-xl font-bold">{proveedores.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Activos</p>
                <p className="text-xl font-bold">{proveedores.filter(p => p.activo).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Star className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Mejor Rating</p>
                <p className="text-xl font-bold">
                  {proveedores.length > 0 
                    ? Math.max(...proveedores.map(p => p.rating)).toFixed(1) 
                    : '0'} ⭐
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Package className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Productos</p>
                <p className="text-xl font-bold">
                  {proveedores.reduce((sum, p) => sum + p.productos.length, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Buscar proveedores..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="activos">
        <TabsList>
          <TabsTrigger value="activos">Activos ({proveedoresActivos.length})</TabsTrigger>
          <TabsTrigger value="inactivos">Inactivos ({proveedoresInactivos.length})</TabsTrigger>
          <TabsTrigger value="comparador">Comparador de Precios</TabsTrigger>
        </TabsList>

        <TabsContent value="activos" className="mt-4">
          <ProveedoresGrid 
            proveedores={proveedoresActivos}
            insumos={insumos}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActivo={toggleActivo}
            onSelect={setProveedorSeleccionado}
          />
        </TabsContent>

        <TabsContent value="inactivos" className="mt-4">
          <ProveedoresGrid 
            proveedores={proveedoresInactivos}
            insumos={insumos}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActivo={toggleActivo}
            onSelect={setProveedorSeleccionado}
          />
        </TabsContent>

        <TabsContent value="comparador" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-[#FF6B6B]" />
                Comparador de Precios
              </CardTitle>
              <CardDescription>
                Compara los precios de tus insumos entre diferentes proveedores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {insumos.map((insumo) => {
                  const comparaciones = compararPrecios(insumo.id);
                  if (comparaciones.length < 2) return null;
                  
                  const mejorPrecio = comparaciones[0];
                  
                  return (
                    <div key={insumo.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">{insumo.nombre}</h4>
                        <Badge variant="outline">{insumo.unidad}</Badge>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Proveedor</TableHead>
                            <TableHead>Precio</TableHead>
                            <TableHead>Tiempo Entrega</TableHead>
                            <TableHead>Cant. Mínima</TableHead>
                            <TableHead>Rating</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {comparaciones.map(({ proveedor, producto }, index) => (
                            <TableRow 
                              key={proveedor.id}
                              className={index === 0 ? 'bg-green-50' : ''}
                            >
                              <TableCell className="font-medium">
                                {proveedor.nombre}
                                {index === 0 && (
                                  <Badge className="ml-2 bg-green-500">Mejor Precio</Badge>
                                )}
                              </TableCell>
                              <TableCell>{formatCurrency(producto.precio)}</TableCell>
                              <TableCell>{producto.tiempoEntrega} días</TableCell>
                              <TableCell>{producto.cantidadMinima}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                  {proveedor.rating}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog para crear/editar proveedor */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {proveedorEditando ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Nombre del proveedor"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Persona de Contacto</Label>
                <Input
                  value={formData.contacto}
                  onChange={(e) => setFormData({ ...formData, contacto: e.target.value })}
                  placeholder="Nombre del contacto"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="+57 300 123 4567"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="proveedor@email.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                placeholder="Dirección completa"
              />
            </div>

            <div className="space-y-2">
              <Label>Sitio Web</Label>
              <Input
                value={formData.sitioWeb}
                onChange={(e) => setFormData({ ...formData, sitioWeb: e.target.value })}
                placeholder="https://www.proveedor.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Rating</Label>
              <StarRating
                rating={formData.rating || 3}
                onChange={(r) => setFormData({ ...formData, rating: r })}
              />
            </div>

            <Separator />

            {/* Productos */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Package className="w-5 h-5" />
                Productos que ofrece
              </h3>
              
              <div className="grid grid-cols-5 gap-2">
                <Select
                  value={nuevoProducto.insumoId}
                  onValueChange={(v) => setNuevoProducto({ ...nuevoProducto, insumoId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Insumo" />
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
                  placeholder="Precio"
                  value={nuevoProducto.precio || ''}
                  onChange={(e) => setNuevoProducto({ ...nuevoProducto, precio: parseFloat(e.target.value) })}
                />
                <Select
                  value={nuevoProducto.unidad}
                  onValueChange={(v) => setNuevoProducto({ ...nuevoProducto, unidad: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Unidad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="l">L</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                    <SelectItem value="unidad">unidad</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  placeholder="Entrega (días)"
                  value={nuevoProducto.tiempoEntrega || ''}
                  onChange={(e) => setNuevoProducto({ ...nuevoProducto, tiempoEntrega: parseInt(e.target.value) })}
                />
                <Button type="button" onClick={agregarProducto} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.productos && formData.productos.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Entrega</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.productos.map((prod) => {
                      const insumo = insumos.find(i => i.id === prod.insumoId);
                      return (
                        <TableRow key={prod.insumoId}>
                          <TableCell>{insumo?.nombre || 'Producto'}</TableCell>
                          <TableCell>{formatCurrency(prod.precio)} / {prod.unidad}</TableCell>
                          <TableCell>{prod.tiempoEntrega} días</TableCell>
                          <TableCell>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm"
                              onClick={() => eliminarProducto(prod.insumoId)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>

            <div className="space-y-2">
              <Label>Notas</Label>
              <Textarea
                value={formData.notas}
                onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                placeholder="Notas adicionales..."
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                {proveedorEditando ? 'Guardar Cambios' : 'Crear Proveedor'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog para ver detalles del proveedor */}
      <Dialog open={!!proveedorSeleccionado} onOpenChange={() => setProveedorSeleccionado(null)}>
        <DialogContent className="max-w-lg">
          {proveedorSeleccionado && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    {proveedorSeleccionado.nombre}
                  </DialogTitle>
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    {proveedorSeleccionado.rating}
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-4">
                {proveedorSeleccionado.contacto && (
                  <p className="text-gray-600">Contacto: {proveedorSeleccionado.contacto}</p>
                )}
                
                <div className="space-y-2">
                  {proveedorSeleccionado.telefono && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {proveedorSeleccionado.telefono}
                    </div>
                  )}
                  {proveedorSeleccionado.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {proveedorSeleccionado.email}
                    </div>
                  )}
                  {proveedorSeleccionado.direccion && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {proveedorSeleccionado.direccion}
                    </div>
                  )}
                  {proveedorSeleccionado.sitioWeb && (
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <a 
                        href={proveedorSeleccionado.sitioWeb} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        {proveedorSeleccionado.sitioWeb}
                      </a>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Productos ({proveedorSeleccionado.productos.length})
                  </h4>
                  <div className="space-y-2">
                    {proveedorSeleccionado.productos.map((prod) => {
                      const insumo = insumos.find(i => i.id === prod.insumoId);
                      return (
                        <div key={prod.insumoId} className="flex justify-between p-2 bg-gray-50 rounded">
                          <span>{insumo?.nombre}</span>
                          <span className="font-medium">{formatCurrency(prod.precio)} / {prod.unidad}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 gap-2"
                    onClick={() => { setProveedorSeleccionado(null); handleEdit(proveedorSeleccionado); }}
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button 
                    variant={proveedorSeleccionado.activo ? 'destructive' : 'default'}
                    className="flex-1 gap-2"
                    onClick={() => { toggleActivo(proveedorSeleccionado); setProveedorSeleccionado(null); }}
                  >
                    {proveedorSeleccionado.activo ? (
                      <>
                        <XCircle className="w-4 h-4" />
                        Desactivar
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Activar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente de grid de proveedores
interface ProveedoresGridProps {
  proveedores: Proveedor[];
  insumos: Insumo[];
  onEdit: (proveedor: Proveedor) => void;
  onDelete: (id: string) => void;
  onToggleActivo: (proveedor: Proveedor) => void;
  onSelect: (proveedor: Proveedor) => void;
}

function ProveedoresGrid({ proveedores, insumos, onEdit, onDelete, onToggleActivo, onSelect }: ProveedoresGridProps) {
  if (proveedores.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Truck className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>No hay proveedores para mostrar</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {proveedores.map((proveedor) => (
        <Card 
          key={proveedor.id} 
          className="hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => onSelect(proveedor)}
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{proveedor.nombre}</CardTitle>
                {proveedor.contacto && (
                  <CardDescription>{proveedor.contacto}</CardDescription>
                )}
              </div>
              <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-medium">{proveedor.rating}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Package className="w-4 h-4" />
              {proveedor.productos.length} productos
            </div>
            {proveedor.telefono && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4" />
                {proveedor.telefono}
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={(e) => { e.stopPropagation(); onEdit(proveedor); }}
              >
                <Edit className="w-4 h-4 mr-1" />
                Editar
              </Button>
              <Button 
                variant={proveedor.activo ? 'destructive' : 'default'}
                size="sm"
                onClick={(e) => { e.stopPropagation(); onToggleActivo(proveedor); }}
              >
                {proveedor.activo ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
