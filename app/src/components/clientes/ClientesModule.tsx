// @ts-nocheck
// ============================================
// iRecipe PRO - Módulo de Clientes
// ============================================

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { formatCurrency, formatDate, generateId } from '@/lib/utils';
import type { Cliente, Alergeno } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Users,
  Star,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  TrendingUp,
  User,
  Heart,
} from 'lucide-react';

const alergenosList: { value: Alergeno; label: string }[] = [
  { value: 'gluten', label: 'Gluten' },
  { value: 'lactosa', label: 'Lactosa' },
  { value: 'huevo', label: 'Huevo' },
  { value: 'soya', label: 'Soya' },
  { value: 'nueces', label: 'Nueces' },
  { value: 'mani', label: 'Maní' },
  { value: 'mariscos', label: 'Mariscos' },
  { value: 'sesamo', label: 'Sésamo' },
  { value: 'sulfitos', label: 'Sulfitos' },
  { value: 'mostaza', label: 'Mostaza' },
];

export function ClientesModule() {
  const { clientes, addCliente, updateCliente, deleteCliente, pedidos } = useAppStore();
  const [busqueda, setBusqueda] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Cliente>>({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    direccion: '',
    fechaNacimiento: '',
    notas: '',
    alergias: [],
    preferencias: [],
    esVip: false,
  });
  const [nuevaPreferencia, setNuevaPreferencia] = useState('');

  const clientesFiltrados = clientes.filter((cliente) => {
    const termino = busqueda.toLowerCase();
    return (
      cliente.nombre.toLowerCase().includes(termino) ||
      cliente.apellido?.toLowerCase().includes(termino) ||
      cliente.telefono.includes(termino) ||
      cliente.email?.toLowerCase().includes(termino)
    );
  });

  const clientesVip = clientesFiltrados.filter(c => c.esVip);
  const clientesRegulares = clientesFiltrados.filter(c => !c.esVip);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (clienteEditando) {
      await updateCliente({ ...clienteEditando, ...formData } as Cliente);
    } else {
      const nuevoCliente: Cliente = {
        ...formData as Cliente,
        id: generateId(),
        totalPedidos: 0,
        totalGastado: 0,
        pedidos: [],
        fechaRegistro: new Date().toISOString(),
      };
      await addCliente(nuevoCliente);
    }
    
    setDialogOpen(false);
    setClienteEditando(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      direccion: '',
      fechaNacimiento: '',
      notas: '',
      alergias: [],
      preferencias: [],
      esVip: false,
    });
    setNuevaPreferencia('');
  };

  const handleEdit = (cliente: Cliente) => {
    setClienteEditando(cliente);
    setFormData({ ...cliente });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este cliente?')) {
      await deleteCliente(id);
    }
  };

  const toggleAlergia = (alergia: Alergeno) => {
    const current = formData.alergias || [];
    if (current.includes(alergia)) {
      setFormData({ ...formData, alergias: current.filter(a => a !== alergia) });
    } else {
      setFormData({ ...formData, alergias: [...current, alergia] });
    }
  };

  const agregarPreferencia = () => {
    if (!nuevaPreferencia.trim()) return;
    setFormData({
      ...formData,
      preferencias: [...(formData.preferencias || []), nuevaPreferencia.trim()],
    });
    setNuevaPreferencia('');
  };

  const eliminarPreferencia = (index: number) => {
    setFormData({
      ...formData,
      preferencias: formData.preferencias?.filter((_, i) => i !== index) || [],
    });
  };

  const getPedidosCliente = (clienteId: string) => {
    return pedidos.filter(p => p.clienteId === clienteId);
  };

  const getIniciales = (cliente: Cliente) => {
    return `${cliente.nombre.charAt(0)}${cliente.apellido?.charAt(0) || ''}`.toUpperCase();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">Gestiona tu base de clientes y sus preferencias</p>
        </div>
        <Button 
          onClick={() => { setClienteEditando(null); resetForm(); setDialogOpen(true); }}
          className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          Nuevo Cliente
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Clientes</p>
                <p className="text-xl font-bold">{clientes.length}</p>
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
                <p className="text-sm text-gray-500">Clientes VIP</p>
                <p className="text-xl font-bold">{clientes.filter(c => c.esVip).length}</p>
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
                <p className="text-sm text-gray-500">Ingresos Totales</p>
                <p className="text-xl font-bold">
                  {formatCurrency(clientes.reduce((sum, c) => sum + c.totalGastado, 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Heart className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Ticket Promedio</p>
                <p className="text-xl font-bold">
                  {formatCurrency(
                    clientes.length > 0
                      ? clientes.reduce((sum, c) => sum + c.totalGastado, 0) / clientes.length
                      : 0
                  )}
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
          placeholder="Buscar clientes por nombre, teléfono o email..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="todos">
        <TabsList>
          <TabsTrigger value="todos">Todos ({clientesFiltrados.length})</TabsTrigger>
          <TabsTrigger value="vip" className="gap-2">
            <Star className="w-4 h-4" />
            VIP ({clientesVip.length})
          </TabsTrigger>
          <TabsTrigger value="regulares">Regulares ({clientesRegulares.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="todos" className="mt-4">
          <ClientesTable 
            clientes={clientesFiltrados} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setClienteSeleccionado}
            getIniciales={getIniciales}
          />
        </TabsContent>

        <TabsContent value="vip" className="mt-4">
          <ClientesTable 
            clientes={clientesVip} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setClienteSeleccionado}
            getIniciales={getIniciales}
          />
        </TabsContent>

        <TabsContent value="regulares" className="mt-4">
          <ClientesTable 
            clientes={clientesRegulares} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setClienteSeleccionado}
            getIniciales={getIniciales}
          />
        </TabsContent>
      </Tabs>

      {/* Dialog para crear/editar cliente */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {clienteEditando ? 'Editar Cliente' : 'Nuevo Cliente'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Nombre"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Apellido</Label>
                <Input
                  value={formData.apellido}
                  onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                  placeholder="Apellido"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Teléfono *</Label>
                <Input
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="+57 300 123 4567"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="cliente@email.com"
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fecha de Nacimiento</Label>
                <Input
                  type="date"
                  value={formData.fechaNacimiento}
                  onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                />
              </div>
              <div className="space-y-2 flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.esVip}
                    onChange={(e) => setFormData({ ...formData, esVip: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-[#FF6B6B] focus:ring-[#FF6B6B]"
                  />
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    Cliente VIP
                  </span>
                </label>
              </div>
            </div>

            {/* Alergias */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Alergias Alimentarias
              </Label>
              <div className="flex flex-wrap gap-2">
                {alergenosList.map((alergeno) => (
                  <button
                    key={alergeno.value}
                    type="button"
                    onClick={() => toggleAlergia(alergeno.value)}
                    className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      formData.alergias?.includes(alergeno.value)
                        ? 'bg-red-100 border-red-300 text-red-700'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {alergeno.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Preferencias */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Preferencias
              </Label>
              <div className="flex gap-2">
                <Input
                  value={nuevaPreferencia}
                  onChange={(e) => setNuevaPreferencia(e.target.value)}
                  placeholder="Ej: Chocolate, Frutas, Sin azúcar..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), agregarPreferencia())}
                />
                <Button type="button" onClick={agregarPreferencia} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.preferencias?.map((pref, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {pref}
                    <button
                      type="button"
                      onClick={() => eliminarPreferencia(index)}
                      className="ml-1 hover:text-red-500"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notas</Label>
              <Textarea
                value={formData.notas}
                onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                placeholder="Notas adicionales sobre el cliente..."
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                {clienteEditando ? 'Guardar Cambios' : 'Crear Cliente'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog para ver detalles del cliente */}
      <Dialog open={!!clienteSeleccionado} onOpenChange={() => setClienteSeleccionado(null)}>
        <DialogContent className="max-w-lg">
          {clienteSeleccionado && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] text-white text-xl">
                      {getIniciales(clienteSeleccionado)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      {clienteSeleccionado.nombre} {clienteSeleccionado.apellido}
                      {clienteSeleccionado.esVip && (
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      )}
                    </DialogTitle>
                    <p className="text-sm text-gray-500">
                      Cliente desde {formatDate(clienteSeleccionado.fechaRegistro)}
                    </p>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-sm text-gray-500">Total Pedidos</p>
                    <p className="text-xl font-bold">{clienteSeleccionado.totalPedidos}</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <p className="text-sm text-gray-500">Total Gastado</p>
                    <p className="text-xl font-bold text-green-600">
                      {formatCurrency(clienteSeleccionado.totalGastado)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {clienteSeleccionado.telefono}
                  </div>
                  {clienteSeleccionado.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {clienteSeleccionado.email}
                    </div>
                  )}
                  {clienteSeleccionado.direccion && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {clienteSeleccionado.direccion}
                    </div>
                  )}
                </div>

                {clienteSeleccionado.alergias.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      Alergias:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {clienteSeleccionado.alergias.map((alergia) => (
                        <Badge key={alergia} variant="destructive">
                          {alergenosList.find(a => a.value === alergia)?.label || alergia}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {clienteSeleccionado.preferencias.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-pink-500" />
                      Preferencias:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {clienteSeleccionado.preferencias.map((pref, i) => (
                        <Badge key={i} variant="secondary">{pref}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente de tabla de clientes
interface ClientesTableProps {
  clientes: Cliente[];
  onEdit: (cliente: Cliente) => void;
  onDelete: (id: string) => void;
  onSelect: (cliente: Cliente) => void;
  getIniciales: (cliente: Cliente) => string;
}

function ClientesTable({ clientes, onEdit, onDelete, onSelect, getIniciales }: ClientesTableProps) {
  if (clientes.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <User className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p>No hay clientes para mostrar</p>
      </div>
    );
  }

  return (
    <Card>
      <ScrollArea className="h-[500px]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Pedidos</TableHead>
              <TableHead>Total Gastado</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientes.map((cliente) => (
              <TableRow 
                key={cliente.id}
                className="cursor-pointer hover:bg-gray-50"
                onClick={() => onSelect(cliente)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-gradient-to-br from-[#FF6B6B] to-[#4ECDC4] text-white text-sm">
                        {getIniciales(cliente)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {cliente.nombre} {cliente.apellido}
                      </p>
                      {cliente.alergias.length > 0 && (
                        <p className="text-xs text-red-500">
                          Alergias: {cliente.alergias.length}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p>{cliente.telefono}</p>
                    {cliente.email && (
                      <p className="text-gray-500 text-xs">{cliente.email}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell>{cliente.totalPedidos}</TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(cliente.totalGastado)}
                </TableCell>
                <TableCell>
                  {cliente.esVip ? (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      <Star className="w-3 h-3 mr-1 fill-yellow-500" />
                      VIP
                    </Badge>
                  ) : (
                    <Badge variant="outline">Regular</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon">
                        <span className="sr-only">Abrir menú</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(cliente); }}>
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => { e.stopPropagation(); onDelete(cliente.id); }}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </Card>
  );
}
