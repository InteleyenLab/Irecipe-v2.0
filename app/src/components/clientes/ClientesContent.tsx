import type { Cliente, ViewMode } from '@/types';
// ============================================
// iRecipe PRO - Clientes Content Component (List / Grid)
// ============================================

import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Edit, Trash2, Users, Star } from 'lucide-react';


interface ClientesContentProps {
  viewMode: ViewMode;
  clientes: Cliente[];
  onEdit: (c: Cliente) => void;
  onDelete: (id: string) => void;
  onSelect?: (c: Cliente) => void;
  getIniciales: (c: Cliente) => string;
}

export function ClientesContent({ viewMode, clientes, onEdit, onDelete, onSelect, getIniciales }: ClientesContentProps) {
  if (clientes.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center text-gray-500">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p>No hay clientes para mostrar</p>
        </CardContent>
      </Card>
    );
  }

  // ---------- LIST VIEW ----------
  if (viewMode === 'list') {
    return (
      <Card>
        <CardContent className="p-4">
          <Table>
            <TableHeader className="bg-gray-50 sticky top-0">
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>VIP</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clientes.map((c) => (
                <TableRow key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onSelect?.(c)}>
                  <TableCell className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>{getIniciales(c)}</AvatarFallback>
                    </Avatar>
                    <span>{c.nombre} {c.apellido}</span>
                  </TableCell>
                  <TableCell>{c.telefono}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.esVip && <Badge variant="secondary" className="text-xs">VIP</Badge>}</TableCell>
                  <TableCell className="text-right flex gap-1 justify-end">
                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onEdit(c); }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  }

  // ---------- GRID VIEW (medium / large) ----------
  return (
    <div className={cn(
      "grid gap-4 overflow-y-auto pr-2 pb-4",
      viewMode === 'grid-md' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    )}>
      {clientes.map((c) => (
        <Card key={c.id} className="group hover:border-[#FF6B6B] transition-all cursor-pointer" onClick={() => onSelect?.(c)}>
          <CardHeader className="p-4 pb-2 border-b bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="w-10 h-10">
                <AvatarFallback>{getIniciales(c)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className={cn("font-medium", viewMode === 'grid-lg' ? "text-base" : "text-sm")}>{c.nombre} {c.apellido}</span>
                {c.esVip && <Badge variant="secondary" className="mt-1 text-xs">VIP</Badge>}
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onEdit(c); }}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-2">
            <p className="text-sm"><strong>Tel:</strong> {c.telefono}</p>
            {c.email && <p className="text-sm"><strong>Email:</strong> {c.email}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
