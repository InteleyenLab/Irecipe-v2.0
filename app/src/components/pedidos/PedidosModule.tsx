// ============================================
// iRecipe PRO - Módulo de Pedidos
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { formatCurrency, formatDate, generateId } from '@/lib/utils';
import type { Pedido, ItemPedido, EstadoPedido, ViewMode } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
  ShoppingCart,
  Truck,
  FileText,
  User,
  Calendar,
  Download,
  Printer,
} from 'lucide-react';
import { ViewSwitcher } from '@/components/common/ViewSwitcher';
import { cn } from '@/lib/utils';
import { exportarPedidoPDF, exportarPedidosExcel } from '@/lib/exporters';

const estadosPedido: { value: EstadoPedido; label: string; color: string }[] = [
  { value: 'cotizacion', label: 'Cotización', color: 'bg-gray-100 text-gray-800' },
  { value: 'confirmado', label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  { value: 'en_produccion', label: 'En Producción', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'listo', label: 'Listo', color: 'bg-purple-100 text-purple-800' },
  { value: 'entregado', label: 'Entregado', color: 'bg-green-100 text-green-800' },
  { value: 'cancelado', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
];

export function PedidosModule() {
  const { 
    pedidos, 
    clientes, 
    recetas, 
    addPedido, 
    updatePedido, 
    deletePedido,
    updateCliente,
    configuracion,
    vistasModulos,
    setModuloViewMode
  } = useAppStore();
  const viewMode = vistasModulos.pedidos || 'list';
  
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('todos');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<Pedido | null>(null);
  const [pedidoEditando, setPedidoEditando] = useState<Pedido | null>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Pedido>>({
    clienteId: '',
    items: [],
    estado: 'cotizacion',
    fechaEntrega: '',
    descuento: 0,
    impuestos: 0,
    anticipo: 0,
    metodoPago: '',
    notas: '',
    direccionEntrega: '',
  });
  const [nuevoItem, setNuevoItem] = useState<Partial<ItemPedido>>({
    recetaId: '',
    cantidad: 1,
    porcionesPorUnidad: 1,
  });

  const pedidosFiltrados = pedidos.filter((pedido) => {
    const termino = busqueda.toLowerCase();
    const coincideBusqueda = 
      pedido.id.toLowerCase().includes(termino) ||
      pedido.cliente.nombre.toLowerCase().includes(termino);
    const coincideEstado = estadoFiltro === 'todos' || pedido.estado === estadoFiltro;
    return coincideBusqueda && coincideEstado;
  });

  const calcularTotales = () => {
    const subtotal = formData.items?.reduce((sum, item) => sum + (item.subtotal || 0), 0) || 0;
    const descuento = formData.descuento || 0;
    const impuestos = formData.impuestos || 0;
    const total = subtotal - descuento + impuestos;
    const costoProduccion = formData.items?.reduce((sum, item) => {
      const receta = recetas.find(r => r.id === item.recetaId);
      return sum + (receta?.costoTotal || 0) * item.cantidad;
    }, 0) || 0;
    const margen = total > 0 ? ((total - costoProduccion) / total) * 100 : 0;
    
    return { subtotal, total, costoProduccion, margen };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { subtotal, total, costoProduccion, margen } = calcularTotales();
    const cliente = clientes.find(c => c.id === formData.clienteId);
    
    if (!cliente) return;
    
    const pedidoData: Pedido = {
      ...formData as Pedido,
      id: pedidoEditando?.id || generateId(),
      cliente,
      fechaPedido: pedidoEditando?.fechaPedido || new Date().toISOString(),
      subtotal,
      total,
      saldo: total - (formData.anticipo || 0),
      costoProduccion,
      margenGanancia: margen,
    };
    
    if (pedidoEditando) {
      await updatePedido(pedidoData);
    } else {
      await addPedido(pedidoData);
      // Actualizar estadísticas del cliente
      await updateCliente({
        ...cliente,
        totalPedidos: cliente.totalPedidos + 1,
        totalGastado: cliente.totalGastado + total,
        fechaUltimoPedido: new Date().toISOString(),
      });
    }
    
    setDialogOpen(false);
    setPedidoEditando(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      clienteId: '',
      items: [],
      estado: 'cotizacion',
      fechaEntrega: '',
      descuento: 0,
      impuestos: 0,
      anticipo: 0,
      metodoPago: '',
      notas: '',
      direccionEntrega: '',
    });
    setNuevoItem({ recetaId: '', cantidad: 1, porcionesPorUnidad: 1 });
  };

  const agregarItem = () => {
    if (!nuevoItem.recetaId || !nuevoItem.cantidad) return;
    
    const receta = recetas.find(r => r.id === nuevoItem.recetaId);
    if (!receta) return;
    
    const item: ItemPedido = {
      id: generateId(),
      recetaId: receta.id,
      receta,
      cantidad: nuevoItem.cantidad || 1,
      porcionesPorUnidad: nuevoItem.porcionesPorUnidad || 1,
      precioUnitario: receta.precioSugerido,
      subtotal: receta.precioSugerido * (nuevoItem.cantidad || 1),
    };
    
    setFormData({
      ...formData,
      items: [...(formData.items || []), item],
    });
    
    setNuevoItem({ recetaId: '', cantidad: 1, porcionesPorUnidad: 1 });
  };

  const eliminarItem = (id: string) => {
    setFormData({
      ...formData,
      items: formData.items?.filter(i => i.id !== id) || [],
    });
  };

  const handleEdit = (pedido: Pedido) => {
    setPedidoEditando(pedido);
    setFormData({ ...pedido });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este pedido?')) {
      await deletePedido(id);
    }
  };

  const getEstadoBadge = (estado: EstadoPedido) => {
    const estilo = estadosPedido.find(e => e.value === estado);
    return (
      <Badge className={estilo?.color || 'bg-gray-100'}>
        {estilo?.label || estado}
      </Badge>
    );
  };

  const { subtotal, total, costoProduccion, margen } = calcularTotales();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pedidos</h1>
          <p className="mt-1 text-muted-foreground">Gestiona pedidos desde cotización hasta entrega</p>
        </div>
        <div className="flex gap-2">
          <ViewSwitcher 
            currentView={viewMode} 
            onViewChange={(mode) => setModuloViewMode('pedidos', mode)} 
          />
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => exportarPedidosExcel(pedidos)}
          >
            <Download className="w-4 h-4" />
            Exportar
          </Button>
          <Button 
            onClick={() => { setPedidoEditando(null); resetForm(); setDialogOpen(true); }}
            className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuevo Pedido
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {estadosPedido.filter(e => e.value !== 'cancelado').map((estado) => {
          const count = pedidos.filter(p => p.estado === estado.value).length;
          return (
            <Card key={estado.value} className={count > 0 ? 'border-2 border-[#FF6B6B]' : ''}>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{estado.label}</p>
                <p className="text-2xl font-bold">{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar pedidos por cliente o número..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los estados</SelectItem>
            {estadosPedido.map((estado) => (
              <SelectItem key={estado.value} value={estado.value}>
                {estado.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="todos">
        <TabsList>
          <TabsTrigger value="todos">Todos ({pedidosFiltrados.length})</TabsTrigger>
          <TabsTrigger value="activos">Activos ({pedidosFiltrados.filter(p => !['entregado', 'cancelado'].includes(p.estado)).length})</TabsTrigger>
          <TabsTrigger value="completados">Completados ({pedidosFiltrados.filter(p => p.estado === 'entregado').length})</TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="mt-4">
          <PedidosContent
            viewMode={viewMode}
            pedidos={pedidosFiltrados}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setPedidoSeleccionado}
            getEstadoBadge={getEstadoBadge}
          />
        </TabsContent>

        <TabsContent value="activos" className="mt-4">
          <PedidosContent
            viewMode={viewMode}
            pedidos={pedidosFiltrados.filter(p => !['entregado', 'cancelado'].includes(p.estado))}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setPedidoSeleccionado}
            getEstadoBadge={getEstadoBadge}
          />
        </TabsContent>

        <TabsContent value="completados" className="mt-4">
          <PedidosContent
            viewMode={viewMode}
            pedidos={pedidosFiltrados.filter(p => p.estado === 'entregado')}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setPedidoSeleccionado}
            getEstadoBadge={getEstadoBadge}
          />
        </TabsContent>
      </Tabs>

      {/* Dialog para crear/editar pedido */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {pedidoEditando ? 'Editar Pedido' : 'Nuevo Pedido'}
            </DialogTitle>
            <DialogDescription>
              Completa la informacion del pedido, productos, importes y datos de entrega antes de guardarlo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <Select
                  value={formData.clienteId}
                  onValueChange={(v) => setFormData({ ...formData, clienteId: v })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((cliente) => (
                      <SelectItem key={cliente.id} value={cliente.id}>
                        {cliente.nombre} {cliente.apellido} - {cliente.telefono}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select
                  value={formData.estado}
                  onValueChange={(v) => setFormData({ ...formData, estado: v as EstadoPedido })}
                >
                  <SelectContent>
                    {estadosPedido.map((estado) => (
                      <SelectItem key={estado.value} value={estado.value}>
                        {estado.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fecha de Entrega</Label>
                <Input
                  type="datetime-local"
                  value={formData.fechaEntrega}
                  onChange={(e) => setFormData({ ...formData, fechaEntrega: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Dirección de Entrega</Label>
                <Input
                  value={formData.direccionEntrega}
                  onChange={(e) => setFormData({ ...formData, direccionEntrega: e.target.value })}
                  placeholder="Dirección de entrega"
                />
              </div>
            </div>

            <Separator />

            {/* Items */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Productos
              </h3>
              
              <div className="grid grid-cols-4 gap-2">
                <Select
                  value={nuevoItem.recetaId}
                  onValueChange={(v) => setNuevoItem({ ...nuevoItem, recetaId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar receta" />
                  </SelectTrigger>
                  <SelectContent>
                    {recetas.map((receta) => (
                      <SelectItem key={receta.id} value={receta.id}>
                        {receta.nombre} - {formatCurrency(receta.precioSugerido)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  placeholder="Cantidad"
                  value={nuevoItem.cantidad || ''}
                  onChange={(e) => setNuevoItem({ ...nuevoItem, cantidad: parseInt(e.target.value) })}
                />
                <Input
                  type="number"
                  min="1"
                  placeholder="Porciones"
                  value={nuevoItem.porcionesPorUnidad || ''}
                  onChange={(e) => setNuevoItem({ ...nuevoItem, porcionesPorUnidad: parseInt(e.target.value) })}
                />
                <Button type="button" onClick={agregarItem} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </div>

              {formData.items && formData.items.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Precio Unit.</TableHead>
                      <TableHead>Subtotal</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.receta.nombre}</TableCell>
                        <TableCell>{item.cantidad}</TableCell>
                        <TableCell>{formatCurrency(item.precioUnitario)}</TableCell>
                        <TableCell>{formatCurrency(item.subtotal)}</TableCell>
                        <TableCell>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm"
                            onClick={() => eliminarItem(item.id)}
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

            {/* Totales */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Descuento</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.descuento}
                      onChange={(e) => setFormData({ ...formData, descuento: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Impuestos</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.impuestos}
                      onChange={(e) => setFormData({ ...formData, impuestos: parseFloat(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Anticipo</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.anticipo}
                      onChange={(e) => setFormData({ ...formData, anticipo: parseFloat(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Método de Pago</Label>
                    <Select
                      value={formData.metodoPago}
                      onValueChange={(v) => setFormData({ ...formData, metodoPago: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="efectivo">Efectivo</SelectItem>
                        <SelectItem value="transferencia">Transferencia</SelectItem>
                        <SelectItem value="tarjeta">Tarjeta</SelectItem>
                        <SelectItem value="nequi">Nequi</SelectItem>
                        <SelectItem value="daviplata">Daviplata</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Notas</Label>
                  <Textarea
                    value={formData.notas}
                    onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                    placeholder="Notas adicionales..."
                    rows={2}
                  />
                </div>
              </div>

              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Descuento:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(formData.descuento || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Impuestos:</span>
                  <span className="font-medium">{formatCurrency(formData.impuestos || 0)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>TOTAL:</span>
                  <span className="text-[#FF6B6B]">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Anticipo:</span>
                  <span>{formatCurrency(formData.anticipo || 0)}</span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-gray-500">Saldo:</span>
                  <span>{formatCurrency(total - (formData.anticipo || 0))}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Costo producción:</span>
                  <span>{formatCurrency(costoProduccion)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Margen:</span>
                  <span className={margen >= 30 ? 'text-green-600' : 'text-yellow-600'}>
                    {margen.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                {pedidoEditando ? 'Guardar Cambios' : 'Crear Pedido'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog para ver detalles del pedido */}
      <Dialog open={!!pedidoSeleccionado} onOpenChange={() => setPedidoSeleccionado(null)}>
        <DialogContent className="max-w-2xl">
          {pedidoSeleccionado && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Pedido #{pedidoSeleccionado.id.slice(-6).toUpperCase()}
                  </DialogTitle>
                  {getEstadoBadge(pedidoSeleccionado.estado)}
                </div>
                <DialogDescription>
                  Revisa el detalle del pedido seleccionado, incluyendo cliente, items, montos y estado.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium">{pedidoSeleccionado.cliente.nombre} {pedidoSeleccionado.cliente.apellido}</p>
                    <p className="text-sm text-gray-500">{pedidoSeleccionado.cliente.telefono}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    Pedido: {formatDate(pedidoSeleccionado.fechaPedido)}
                  </div>
                  {pedidoSeleccionado.fechaEntrega && (
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-gray-400" />
                      Entrega: {formatDate(pedidoSeleccionado.fechaEntrega)}
                    </div>
                  )}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead className="text-right">Cant.</TableHead>
                      <TableHead className="text-right">Precio</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pedidoSeleccionado.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.receta.nombre}</TableCell>
                        <TableCell className="text-right">{item.cantidad}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.precioUnitario)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.subtotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(pedidoSeleccionado.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Descuento:</span>
                    <span className="text-red-600">-{formatCurrency(pedidoSeleccionado.descuento)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Impuestos:</span>
                    <span>{formatCurrency(pedidoSeleccionado.impuestos)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>TOTAL:</span>
                    <span className="text-[#FF6B6B]">{formatCurrency(pedidoSeleccionado.total)}</span>
                  </div>
                  {pedidoSeleccionado.anticipo > 0 && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span>Anticipo:</span>
                        <span>{formatCurrency(pedidoSeleccionado.anticipo)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span>Saldo pendiente:</span>
                        <span>{formatCurrency(pedidoSeleccionado.saldo)}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1 gap-2"
                    onClick={() => exportarPedidoPDF(pedidoSeleccionado, configuracion || undefined)}
                  >
                    <Download className="w-4 h-4" />
                    Descargar PDF
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2">
                    <Printer className="w-4 h-4" />
                    Imprimir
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

// Componente de contenido de pedidos (Tabla / Cuadrícula)
interface PedidosContentProps {
  viewMode: ViewMode;
  pedidos: Pedido[];
  onEdit: (pedido: Pedido) => void;
  onDelete: (id: string) => void;
  onSelect: (pedido: Pedido) => void;
  getEstadoBadge: (estado: EstadoPedido) => React.ReactNode;
}

function PedidosContent({ viewMode, pedidos, onEdit, onDelete, onSelect, getEstadoBadge }: PedidosContentProps) {
  if (pedidos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>No hay pedidos para mostrar</p>
      </div>
    );
  }

  const pedidosOrdenados = [...pedidos].sort((a, b) => new Date(b.fechaPedido).getTime() - new Date(a.fechaPedido).getTime());

  if (viewMode === 'list') {
    return (
      <Card>
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader className="bg-gray-50 sticky top-0">
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidosOrdenados.map((pedido) => (
                <TableRow 
                  key={pedido.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => onSelect(pedido)}
                >
                  <TableCell className="font-medium">
                    #{pedido.id.slice(-6).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    {pedido.cliente.nombre} {pedido.cliente.apellido}
                  </TableCell>
                  <TableCell>{formatDate(pedido.fechaPedido)}</TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(pedido.total)}
                  </TableCell>
                  <TableCell>{getEstadoBadge(pedido.estado)}</TableCell>
                  <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(pedido)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onDelete(pedido.id)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    );
  }

  return (
    <div className={cn(
      "grid gap-4 overflow-y-auto pr-2 pb-4",
      viewMode === 'grid-md' ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
    )} style={{ maxHeight: 'calc(100vh - 400px)' }}>
      {pedidosOrdenados.map((pedido) => (
        <Card key={pedido.id} className="group hover:border-[#FF6B6B] transition-all cursor-pointer overflow-hidden" onClick={() => onSelect(pedido)}>
          <CardHeader className="p-4 pb-2 border-b bg-gray-50/50">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-gray-500">#{pedido.id.slice(-6).toUpperCase()}</span>
              {getEstadoBadge(pedido.estado)}
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <div>
              <p className="text-xs text-gray-500 uppercase font-semibold">Cliente</p>
              <p className={cn("font-bold truncate", viewMode === 'grid-lg' ? "text-base" : "text-sm")}>
                {pedido.cliente.nombre} {pedido.cliente.apellido}
              </p>
            </div>
            
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-gray-500 uppercase">Fecha Entrega</p>
                <div className="flex items-center gap-1 text-xs">
                  <Calendar className="w-3 h-3" />
                  {pedido.fechaEntrega ? formatDate(pedido.fechaEntrega) : 'No definida'}
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-500 uppercase">Total</p>
                <p className="font-bold text-[#FF6B6B]">{formatCurrency(pedido.total)}</p>
              </div>
            </div>

            {viewMode === 'grid-lg' && (
              <div className="pt-3 border-t flex justify-between items-center">
                <span className="text-xs text-gray-500">{pedido.items.length} productos</span>
                <div className="flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); onEdit(pedido); }}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); onDelete(pedido.id); }}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
