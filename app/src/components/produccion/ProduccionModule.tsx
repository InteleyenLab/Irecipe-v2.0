// @ts-nocheck
// ============================================
// iRecipe PRO - Módulo de Producción
// ============================================

import { useState, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { formatDate, generateId } from '@/lib/utils';
import type { EventoProduccion } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import {
  Plus,
  Calendar as CalendarIcon,
  Clock,
  ChefHat,
  CheckCircle,
  XCircle,
  AlertCircle,
  Play,
  MoreVertical,
  Edit,
  Trash2,
  List,
  Grid,
} from 'lucide-react';

export function ProduccionModule() {
  const { 
    recetas, 
    eventosProduccion, 
    addEventoProduccion, 
    updateEventoProduccion, 
    deleteEventoProduccion 
  } = useAppStore();
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [eventoEditando, setEventoEditando] = useState<EventoProduccion | null>(null);
  const [vista, setVista] = useState<'calendario' | 'lista'>('calendario');

  // Formulario
  const [formData, setFormData] = useState<Partial<EventoProduccion>>({
    titulo: '',
    recetaId: '',
    cantidad: 1,
    fechaInicio: new Date().toISOString(),
    fechaFin: new Date().toISOString(),
    estado: 'pendiente',
    notas: '',
  });

  // Filtrar eventos por fecha seleccionada
  const eventosDelDia = eventosProduccion.filter(evento => {
    const eventoFecha = new Date(evento.fechaInicio);
    return (
      eventoFecha.getDate() === selectedDate.getDate() &&
      eventoFecha.getMonth() === selectedDate.getMonth() &&
      eventoFecha.getFullYear() === selectedDate.getFullYear()
    );
  });

  // Eventos próximos (próximos 7 días)
  const hoy = new Date();
  const proximosEventos = eventosProduccion
    .filter(e => new Date(e.fechaInicio) >= hoy && e.estado !== 'completado')
    .sort((a, b) => new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime())
    .slice(0, 10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (eventoEditando) {
      await updateEventoProduccion({ ...eventoEditando, ...formData } as EventoProduccion);
    } else {
      const nuevoEvento: EventoProduccion = {
        ...formData as EventoProduccion,
        id: generateId(),
        titulo: formData.titulo || 'Producción sin título',
        fechaInicio: selectedDate.toISOString(),
        fechaFin: selectedDate.toISOString(),
      };
      await addEventoProduccion(nuevoEvento);
    }
    
    setDialogOpen(false);
    setEventoEditando(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      recetaId: '',
      cantidad: 1,
      fechaInicio: new Date().toISOString(),
      fechaFin: new Date().toISOString(),
      estado: 'pendiente',
      notas: '',
    });
  };

  const handleEdit = (evento: EventoProduccion) => {
    setEventoEditando(evento);
    setFormData({ ...evento });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este evento de producción?')) {
      await deleteEventoProduccion(id);
    }
  };

  const cambiarEstado = async (evento: EventoProduccion, nuevoEstado: EventoProduccion['estado']) => {
    await updateEventoProduccion({ ...evento, estado: nuevoEstado });
  };

  const getEstadoBadge = (estado: EventoProduccion['estado']) => {
    const styles = {
      pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      en_progreso: 'bg-blue-100 text-blue-800 border-blue-200',
      completado: 'bg-green-100 text-green-800 border-green-200',
      cancelado: 'bg-red-100 text-red-800 border-red-200',
    };
    const labels = {
      pendiente: 'Pendiente',
      en_progreso: 'En Progreso',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };
    return (
      <Badge variant="outline" className={styles[estado]}>
        {labels[estado]}
      </Badge>
    );
  };

  // Función para marcar fechas con eventos en el calendario
  const tileContent = ({ date }: { date: Date }) => {
    const tieneEvento = eventosProduccion.some(evento => {
      const eventoFecha = new Date(evento.fechaInicio);
      return (
        eventoFecha.getDate() === date.getDate() &&
        eventoFecha.getMonth() === date.getMonth() &&
        eventoFecha.getFullYear() === date.getFullYear()
      );
    });
    
    if (tieneEvento) {
      return <div className="w-2 h-2 bg-[#FF6B6B] rounded-full mx-auto mt-1" />;
    }
    return null;
  };

  // Calcular lista de compras necesaria
  const calcularListaCompras = () => {
    const necesidades: Record<string, { nombre: string; cantidad: number; unidad: string }> = {};
    
    eventosDelDia.forEach(evento => {
      const receta = recetas.find(r => r.id === evento.recetaId);
      if (!receta) return;
      
      const factor = evento.cantidad;
      
      receta.ingredientes.forEach(ing => {
        const key = ing.insumoId;
        if (!necesidades[key]) {
          necesidades[key] = {
            nombre: ing.insumo.nombre,
            cantidad: 0,
            unidad: ing.unidad,
          };
        }
        necesidades[key].cantidad += ing.cantidad * factor;
      });
    });
    
    return Object.values(necesidades);
  };

  const listaCompras = calcularListaCompras();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Planificador de Producción</h1>
          <p className="text-gray-500 mt-1">Organiza y programa tu producción diaria</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={vista === 'calendario' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setVista('calendario')}
            className="gap-2"
          >
            <CalendarIcon className="w-4 h-4" />
            Calendario
          </Button>
          <Button
            variant={vista === 'lista' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setVista('lista')}
            className="gap-2"
          >
            <List className="w-4 h-4" />
            Lista
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Button 
              onClick={() => { setEventoEditando(null); resetForm(); setDialogOpen(true); }}
              className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
            >
              <Plus className="w-4 h-4" />
              Nueva Producción
            </Button>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pendientes</p>
                <p className="text-xl font-bold">
                  {eventosProduccion.filter(e => e.estado === 'pendiente').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Play className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">En Progreso</p>
                <p className="text-xl font-bold">
                  {eventosProduccion.filter(e => e.estado === 'en_progreso').length}
                </p>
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
                <p className="text-sm text-gray-500">Completados Hoy</p>
                <p className="text-xl font-bold">
                  {eventosProduccion.filter(e => {
                    const fecha = new Date(e.fechaInicio);
                    const hoy = new Date();
                    return e.estado === 'completado' && 
                      fecha.getDate() === hoy.getDate() &&
                      fecha.getMonth() === hoy.getMonth();
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Programado</p>
                <p className="text-xl font-bold">{eventosProduccion.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      {vista === 'calendario' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-[#FF6B6B]" />
                Calendario de Producción
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                onChange={(value) => setSelectedDate(value as Date)}
                value={selectedDate}
                tileContent={tileContent}
                className="w-full border rounded-lg p-4"
              />
            </CardContent>
          </Card>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Eventos del día */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Producción del {selectedDate.toLocaleDateString('es-CO')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  {eventosDelDia.length > 0 ? (
                    <div className="space-y-3">
                      {eventosDelDia.map((evento) => {
                        const receta = recetas.find(r => r.id === evento.recetaId);
                        return (
                          <div 
                            key={evento.id} 
                            className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{evento.titulo}</p>
                                {receta && (
                                  <p className="text-sm text-gray-500">
                                    {receta.nombre} x{evento.cantidad}
                                  </p>
                                )}
                                <div className="mt-2">{getEstadoBadge(evento.estado)}</div>
                              </div>
                              <div className="flex gap-1">
                                {evento.estado === 'pendiente' && (
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-8 w-8"
                                    onClick={() => cambiarEstado(evento, 'en_progreso')}
                                  >
                                    <Play className="w-4 h-4 text-blue-500" />
                                  </Button>
                                )}
                                {evento.estado === 'en_progreso' && (
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-8 w-8"
                                    onClick={() => cambiarEstado(evento, 'completado')}
                                  >
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </Button>
                                )}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8"
                                  onClick={() => handleEdit(evento)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <CalendarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No hay producción programada</p>
                      <Button 
                        variant="link" 
                        onClick={() => setDialogOpen(true)}
                        className="text-[#FF6B6B]"
                      >
                        Agregar producción
                      </Button>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Lista de Compras */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <List className="w-5 h-5" />
                  Lista de Compras Necesaria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-48">
                  {listaCompras.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Insumo</TableHead>
                          <TableHead className="text-right">Cantidad</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {listaCompras.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.nombre}</TableCell>
                            <TableCell className="text-right">
                              {item.cantidad.toFixed(2)} {item.unidad}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p>No se requieren compras</p>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Vista Lista */
        <Card>
          <CardHeader>
            <CardTitle>Todos los Eventos de Producción</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Receta</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventosProduccion
                  .sort((a, b) => new Date(b.fechaInicio).getTime() - new Date(a.fechaInicio).getTime())
                  .map((evento) => {
                    const receta = recetas.find(r => r.id === evento.recetaId);
                    return (
                      <TableRow key={evento.id}>
                        <TableCell>{formatDate(evento.fechaInicio)}</TableCell>
                        <TableCell className="font-medium">{evento.titulo}</TableCell>
                        <TableCell>{receta?.nombre || '-'}</TableCell>
                        <TableCell>{evento.cantidad}</TableCell>
                        <TableCell>{getEstadoBadge(evento.estado)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            {evento.estado === 'pendiente' && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={() => cambiarEstado(evento, 'en_progreso')}
                              >
                                <Play className="w-4 h-4 text-blue-500" />
                              </Button>
                            )}
                            {evento.estado === 'en_progreso' && (
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                                onClick={() => cambiarEstado(evento, 'completado')}
                              >
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              </Button>
                            )}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => handleEdit(evento)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => handleDelete(evento.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Próximas Producciones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#4ECDC4]" />
            Próximas Producciones
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {proximosEventos.length > 0 ? (
              proximosEventos.map((evento) => {
                const receta = recetas.find(r => r.id === evento.recetaId);
                return (
                  <div 
                    key={evento.id} 
                    className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{evento.titulo}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(evento.fechaInicio)}
                        </p>
                        {receta && (
                          <p className="text-sm text-[#FF6B6B]">
                            {receta.nombre} x{evento.cantidad}
                          </p>
                        )}
                      </div>
                      {getEstadoBadge(evento.estado)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-3 text-center py-8 text-gray-500">
                <CalendarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay producciones programadas</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog para crear/editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {eventoEditando ? 'Editar Producción' : 'Nueva Producción'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Título *</Label>
              <Input
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="Ej: Producción de Tortas para Boda"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label>Receta</Label>
              <Select
                value={formData.recetaId}
                onValueChange={(v) => setFormData({ ...formData, recetaId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar receta" />
                </SelectTrigger>
                <SelectContent>
                  {recetas.map((receta) => (
                    <SelectItem key={receta.id} value={receta.id}>
                      {receta.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cantidad</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.cantidad}
                  onChange={(e) => setFormData({ ...formData, cantidad: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select
                  value={formData.estado}
                  onValueChange={(v) => setFormData({ ...formData, estado: v as EventoProduccion['estado'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendiente">Pendiente</SelectItem>
                    <SelectItem value="en_progreso">En Progreso</SelectItem>
                    <SelectItem value="completado">Completado</SelectItem>
                    <SelectItem value="cancelado">Cancelado</SelectItem>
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
                rows={3}
              />
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                {eventoEditando ? 'Guardar Cambios' : 'Crear Producción'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}