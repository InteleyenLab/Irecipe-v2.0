import { useState, useRef } from 'react';
import { useAppStore } from '@/store/appStore';
import { useToast } from '@/hooks/useToast';
import { generateId } from '@/lib/utils';
import type { Etiqueta, Alergeno } from '@/types';
import html2canvas from 'html2canvas';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
  Plus,
  Tag,
  Printer,
  Download,
  Trash2,
  Edit,
  Eye,
  AlertTriangle,
  Scale,
  Calendar,
  Check,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const plantillasEtiqueta = [
  { value: 'basica', label: 'Básica', descripcion: 'Información esencial del producto' },
  { value: 'nutricional', label: 'Con Información Nutricional', descripcion: 'Incluye tabla nutricional' },
  { value: 'completa', label: 'Completa con QR', descripcion: 'Información completa con código QR' },
  { value: 'minimal', label: 'Minimalista', descripcion: 'Diseño limpio y simple' },
];

const alergenosList: { value: Alergeno; label: string }[] = [
  { value: 'gluten', label: 'Gluten' },
  { value: 'lactosa', label: 'Lactosa' },
  { value: 'huevo', label: 'Huevo' },
  { value: 'soya', label: 'Soya' },
  { value: 'nueces', label: 'Nueces' },
  { value: 'mani', label: 'Maní' },
  { value: 'mariscos', label: 'Mariscos' },
  { value: 'sesamo', label: 'Sésamo' },
];

function createInitialFormData(): Partial<Etiqueta> {
  return {
    nombre: '',
    plantilla: 'basica',
    recetaId: '',
    contenido: {
      nombreProducto: '',
      ingredientes: '',
      alergenos: [],
      pesoNeto: 0,
      fechaElaboracion: new Date().toISOString().split('T')[0],
      fechaVencimiento: '',
      lote: '',
      precio: 0,
    },
    diseno: {
      ancho: 8,
      alto: 5,
      orientacion: 'horizontal',
    },
  };
}

function getContenidoDraft(contenido?: Partial<Etiqueta['contenido']>): Etiqueta['contenido'] {
  return {
    ...createInitialFormData().contenido,
    ...contenido,
    nombreProducto: contenido?.nombreProducto ?? '',
    ingredientes: contenido?.ingredientes ?? '',
    alergenos: contenido?.alergenos ?? [],
  };
}

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return 0;
  }

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function createDownloadName(nombre: string) {
  const normalized = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return normalized || 'etiqueta';
}

function generarQRData(etiqueta: Etiqueta) {
  const data = {
    producto: etiqueta.contenido?.nombreProducto,
    ingredientes: etiqueta.contenido?.ingredientes,
    alergenos: etiqueta.contenido?.alergenos,
    lote: etiqueta.contenido?.lote,
    fecha: etiqueta.contenido?.fechaElaboracion,
  };

  return JSON.stringify(data);
}

function EtiquetaPreview({
  etiqueta,
  nombreNegocio,
  size = 'normal',
}: {
  etiqueta: Etiqueta;
  nombreNegocio?: string;
  size?: 'small' | 'normal' | 'large';
}) {
  const scale = size === 'small' ? 0.5 : size === 'large' ? 1.5 : 1;
  const { contenido, diseno, plantilla } = etiqueta;
  const pesoNeto = contenido.pesoNeto ?? 0;
  const precio = contenido.precio ?? 0;
  const baseClasses = 'border-2 border-gray-300 bg-white p-4 flex flex-col';

  if (plantilla === 'minimal') {
    return (
      <div
        className={`${baseClasses} justify-between`}
        style={{
          width: diseno.orientacion === 'horizontal' ? `${diseno.ancho * 37.8 * scale}px` : `${diseno.alto * 37.8 * scale}px`,
          height: diseno.orientacion === 'horizontal' ? `${diseno.alto * 37.8 * scale}px` : `${diseno.ancho * 37.8 * scale}px`,
        }}
      >
        <div>
          <h3 className="font-bold text-lg" style={{ fontSize: `${16 * scale}px` }}>{contenido.nombreProducto}</h3>
          {pesoNeto > 0 && (
            <p className="text-gray-600" style={{ fontSize: `${12 * scale}px` }}>{pesoNeto}g</p>
          )}
        </div>
        {precio > 0 && (
          <p className="font-bold text-right" style={{ fontSize: `${18 * scale}px` }}>
            ${precio.toFixed(0)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} gap-2`}
      style={{
        width: diseno.orientacion === 'horizontal' ? `${diseno.ancho * 37.8 * scale}px` : `${diseno.alto * 37.8 * scale}px`,
        height: diseno.orientacion === 'horizontal' ? `${diseno.alto * 37.8 * scale}px` : `${diseno.ancho * 37.8 * scale}px`,
      }}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold" style={{ fontSize: `${14 * scale}px` }}>{contenido.nombreProducto}</h3>
          {nombreNegocio && (
            <p className="text-gray-500" style={{ fontSize: `${10 * scale}px` }}>{nombreNegocio}</p>
          )}
        </div>
        {plantilla === 'completa' && (
          <QRCodeSVG value={generarQRData(etiqueta)} size={40 * scale} />
        )}
      </div>

      {(plantilla === 'nutricional' || plantilla === 'completa') && contenido.ingredientes && (
        <div>
          <p className="font-semibold text-xs" style={{ fontSize: `${9 * scale}px` }}>Ingredientes:</p>
          <p className="text-gray-600 text-xs line-clamp-3" style={{ fontSize: `${8 * scale}px` }}>
            {contenido.ingredientes}
          </p>
        </div>
      )}

      {contenido.alergenos && contenido.alergenos.length > 0 && (
        <div className="bg-yellow-50 p-1 rounded">
          <p className="flex items-center gap-1 text-amber-700 font-semibold" style={{ fontSize: `${9 * scale}px` }}>
            <AlertTriangle className="w-3 h-3" />
            Contiene: {contenido.alergenos.map(a => alergenosList.find(al => al.value === a)?.label || a).join(', ')}
          </p>
        </div>
      )}

      <div className="mt-auto pt-2 border-t flex justify-between text-xs">
        <div>
          {pesoNeto > 0 && <p style={{ fontSize: `${9 * scale}px` }}>Peso: {pesoNeto}g</p>}
          {contenido.lote && <p style={{ fontSize: `${9 * scale}px` }}>Lote: {contenido.lote}</p>}
        </div>
        <div className="text-right">
          {contenido.fechaElaboracion && <p style={{ fontSize: `${9 * scale}px` }}>Elab: {contenido.fechaElaboracion}</p>}
          {contenido.fechaVencimiento && <p style={{ fontSize: `${9 * scale}px` }}>Venc: {contenido.fechaVencimiento}</p>}
        </div>
      </div>

      {precio > 0 && (
        <div className="text-right font-bold" style={{ fontSize: `${16 * scale}px` }}>
          ${precio.toFixed(0)}
        </div>
      )}
    </div>
  );
}

export function EtiquetasModule() {
  const { recetas, etiquetas, addEtiqueta, updateEtiqueta, deleteEtiqueta, configuracion } = useAppStore();
  const { success, error } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [etiquetaSeleccionada, setEtiquetaSeleccionada] = useState<Etiqueta | null>(null);
  const [etiquetaEditando, setEtiquetaEditando] = useState<Etiqueta | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  // Formulario
  const [formData, setFormData] = useState<Partial<Etiqueta>>(createInitialFormData);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (etiquetaEditando) {
        await updateEtiqueta({ ...etiquetaEditando, ...formData } as Etiqueta);
        success('Etiqueta actualizada', `${formData.nombre} ha sido actualizada correctamente`);
      } else {
        const nuevaEtiqueta: Etiqueta = {
          ...formData as Etiqueta,
          id: generateId(),
        };
        await addEtiqueta(nuevaEtiqueta);
        success('Etiqueta creada', `${formData.nombre} ha sido creada correctamente`);
      }

      setDialogOpen(false);
      setEtiquetaEditando(null);
      resetForm();
    } catch {
      error('Error', 'No se pudo guardar la etiqueta');
    }
  };

  const resetForm = () => {
    setFormData(createInitialFormData());
  };

  const cargarDatosReceta = (recetaId: string) => {
    const receta = recetas.find(r => r.id === recetaId);
    if (!receta) return;

    const ingredientesTexto = receta.ingredientes
      .map(ing => `${ing.insumo.nombre}`)
      .join(', ');

    setFormData({
      ...formData,
      recetaId,
      contenido: {
        ...getContenidoDraft(formData.contenido),
        nombreProducto: receta.nombre,
        ingredientes: ingredientesTexto,
        alergenos: receta.alergenos as Alergeno[],
        precio: receta.precioSugerido,
      },
    });
  };

  const toggleAlergeno = (alergeno: Alergeno) => {
    const current = formData.contenido?.alergenos || [];
    if (current.includes(alergeno)) {
      setFormData({
        ...formData,
        contenido: {
          ...getContenidoDraft(formData.contenido),
          alergenos: current.filter(a => a !== alergeno),
        },
      });
    } else {
      setFormData({
        ...formData,
        contenido: {
          ...getContenidoDraft(formData.contenido),
          alergenos: [...current, alergeno],
        },
      });
    }
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Imprimir Etiqueta</title>
              <style>
                @media print {
                  body { margin: 0; }
                  .etiqueta { page-break-inside: avoid; }
                }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
        success('Etiqueta lista', 'La etiqueta se abrio para impresion');
      } else {
        error('Error', 'No se pudo abrir la ventana de impresion');
      }
    }
  };

  const handleDownload = async () => {
    if (!printRef.current || !etiquetaSeleccionada) {
      return;
    }

    try {
      const canvas = await html2canvas(printRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
      });

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `${createDownloadName(etiquetaSeleccionada.nombre)}.png`;
      link.click();

      success('Etiqueta descargada', 'La etiqueta se descargo como imagen PNG');
    } catch {
      error('Error', 'No se pudo descargar la etiqueta');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Generador de Etiquetas</h1>
          <p className="mt-1 text-muted-foreground">Crea etiquetas profesionales para tus productos</p>
        </div>
        <Button 
          onClick={() => { setEtiquetaEditando(null); resetForm(); setDialogOpen(true); }}
          className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          Nueva Etiqueta
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Tag className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Etiquetas</p>
                <p className="text-xl font-bold">{etiquetas.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Plantillas</p>
                <p className="text-xl font-bold">{plantillasEtiqueta.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Etiquetas guardadas */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Etiquetas</CardTitle>
        </CardHeader>
        <CardContent>
          {etiquetas.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {etiquetas.map((etiqueta) => (
                <Card key={etiqueta.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{etiqueta.nombre}</CardTitle>
                      <Badge variant="outline">
                        {plantillasEtiqueta.find(p => p.value === etiqueta.plantilla)?.label}
                      </Badge>
                    </div>
                    {etiqueta.recetaId && (
                      <CardDescription>
                        {recetas.find(r => r.id === etiqueta.recetaId)?.nombre}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 gap-1"
                        onClick={() => { setEtiquetaSeleccionada(etiqueta); setPreviewOpen(true); }}
                      >
                        <Eye className="w-4 h-4" />
                        Ver
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => { setEtiquetaEditando(etiqueta); setFormData({ ...etiqueta }); setDialogOpen(true); }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={async () => {
                          try {
                            await deleteEtiqueta(etiqueta.id);
                            success('Etiqueta eliminada', `${etiqueta.nombre} ha sido eliminada`);
                          } catch {
                            error('Error', 'No se pudo eliminar la etiqueta');
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              <Tag className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No has creado etiquetas aún</p>
              <Button 
                variant="link" 
                onClick={() => setDialogOpen(true)}
                className="text-[#FF6B6B]"
              >
                Crear primera etiqueta
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para crear/editar etiqueta */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {etiquetaEditando ? 'Editar Etiqueta' : 'Nueva Etiqueta'}
            </DialogTitle>
            <DialogDescription>
              Configura el contenido de la etiqueta, su plantilla y la vista previa antes de guardarla.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre de la etiqueta *</Label>
                <Input
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Etiqueta Torta Chocolate"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Plantilla</Label>
                <Select
                  value={formData.plantilla}
                  onValueChange={(v) => setFormData({ ...formData, plantilla: v as Etiqueta['plantilla'] })}
                >
                  <SelectContent>
                    {plantillasEtiqueta.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {plantillasEtiqueta.find(p => p.value === formData.plantilla)?.descripcion}
                </p>
              </div>

              <div className="space-y-2">
                <Label>Cargar desde receta</Label>
                <Select
                  value={formData.recetaId}
                  onValueChange={(v) => cargarDatosReceta(v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar receta (opcional)" />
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

              <Separator />

              <div className="space-y-2">
                <Label>Nombre del Producto</Label>
                <Input
                    value={formData.contenido?.nombreProducto}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), nombreProducto: e.target.value },
                    })}
                  />
              </div>

              <div className="space-y-2">
                <Label>Ingredientes</Label>
                <Textarea
                    value={formData.contenido?.ingredientes}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), ingredientes: e.target.value },
                    })}
                    placeholder="Lista de ingredientes separados por coma"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Alérgenos
                </Label>
                <div className="flex flex-wrap gap-2">
                  {alergenosList.map((alergeno) => (
                    <button
                      key={alergeno.value}
                      type="button"
                      onClick={() => toggleAlergeno(alergeno.value)}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                        formData.contenido?.alergenos?.includes(alergeno.value)
                          ? 'bg-amber-100 border-amber-300 text-amber-700'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {alergeno.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Scale className="w-4 h-4" />
                    Peso Neto (g)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.contenido?.pesoNeto}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), pesoNeto: parseOptionalNumber(e.target.value) },
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    Precio
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.contenido?.precio}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), precio: parseOptionalNumber(e.target.value) },
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Fecha Elaboración
                  </Label>
                  <Input
                    type="date"
                    value={formData.contenido?.fechaElaboracion}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), fechaElaboracion: e.target.value },
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Fecha Vencimiento
                  </Label>
                  <Input
                    type="date"
                    value={formData.contenido?.fechaVencimiento}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), fechaVencimiento: e.target.value },
                    })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Lote</Label>
                <Input
                    value={formData.contenido?.lote}
                    onChange={(e) => setFormData({
                      ...formData,
                      contenido: { ...getContenidoDraft(formData.contenido), lote: e.target.value },
                    })}
                    placeholder="Número de lote"
                  />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#FF6B6B] hover:bg-[#FF6B6B]/90">
                  {etiquetaEditando ? 'Guardar Cambios' : 'Crear Etiqueta'}
                </Button>
              </DialogFooter>
            </form>

            {/* Vista previa */}
            <div className="space-y-4">
              <Label className="font-semibold">Vista Previa</Label>
              <div className="flex justify-center rounded-lg bg-muted/60 p-4">
                {formData.contenido?.nombreProducto ? (
                  <EtiquetaPreview etiqueta={formData as Etiqueta} nombreNegocio={configuracion?.nombreNegocio} size="normal" />
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    <Tag className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Ingresa los datos para ver la vista previa</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog para vista previa e impresión */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl">
          {etiquetaSeleccionada && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{etiquetaSeleccionada.nombre}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
                      <Printer className="w-4 h-4" />
                      Imprimir
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2" onClick={handleDownload}>
                      <Download className="w-4 h-4" />
                      Descargar
                    </Button>
                  </div>
                </DialogTitle>
                <DialogDescription>
                  Visualiza la etiqueta final y usa las acciones disponibles para imprimirla o descargarla.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-center rounded-lg bg-muted/60 p-4" ref={printRef}>
                <EtiquetaPreview etiqueta={etiquetaSeleccionada} nombreNegocio={configuracion?.nombreNegocio} size="large" />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
