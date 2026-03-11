// ============================================
// iRecipe PRO - Exportadores
// ============================================

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Receta, Insumo, Pedido, Cliente, Configuracion } from '@/types';
import { formatCurrency, formatDate, formatNumber } from './utils';

type AutoTableDoc = jsPDF & {
  lastAutoTable?: {
    finalY: number;
  };
};

function getLastAutoTableY(doc: jsPDF, fallback: number) {
  return (doc as AutoTableDoc).lastAutoTable?.finalY ?? fallback;
}

// ============================================
// Exportar a PDF
// ============================================

// PDF Export utilities for iRecipe PRO

export function exportarRecetaPDF(
  receta: Receta,
  configuracion?: Configuracion
): void {
  const doc = new jsPDF();
  const simbolo = configuracion?.simboloMoneda || '$';
  
  // Header
  doc.setFontSize(20);
  doc.text(receta.nombre, 14, 20);
  
  doc.setFontSize(12);
  doc.text(`Categoría: ${receta.categoria}`, 14, 30);
  doc.text(`Dificultad: ${receta.nivelDificultad}`, 14, 37);
  doc.text(`Porciones: ${receta.porciones}`, 14, 44);
  doc.text(`Tiempo total: ${receta.tiempoPreparacion + receta.tiempoCoccion} min`, 14, 51);
  
  // Descripción
  if (receta.descripcion) {
    doc.setFontSize(11);
    doc.text('Descripción:', 14, 62);
    doc.setFontSize(10);
    const splitDesc = doc.splitTextToSize(receta.descripcion, 180);
    doc.text(splitDesc, 14, 68);
  }
  
  // Ingredientes
  const ingredientesData = receta.ingredientes.map(ing => [
    ing.insumo.nombre,
    `${formatNumber(ing.cantidad)} ${ing.unidad}`,
    formatCurrency(ing.costo, configuracion?.moneda || 'COP', simbolo),
  ]);
  
  autoTable(doc, {
    startY: receta.descripcion ? 85 : 62,
    head: [['Ingrediente', 'Cantidad', 'Costo']],
    body: ingredientesData,
    theme: 'striped',
    headStyles: { fillColor: [255, 107, 107] },
  });
  
  // Costos
  const finalY = getLastAutoTableY(doc, receta.descripcion ? 85 : 62) + 10;
  doc.setFontSize(12);
  doc.text('Resumen de Costos:', 14, finalY);
  doc.setFontSize(11);
  doc.text(`Costo total: ${formatCurrency(receta.costoTotal, configuracion?.moneda || 'COP', simbolo)}`, 14, finalY + 8);
  doc.text(`Costo por porción: ${formatCurrency(receta.costoPorPorcion, configuracion?.moneda || 'COP', simbolo)}`, 14, finalY + 15);
  doc.text(`Precio sugerido: ${formatCurrency(receta.precioSugerido, configuracion?.moneda || 'COP', simbolo)}`, 14, finalY + 22);
  doc.text(`Margen de ganancia: ${receta.margenGanancia}%`, 14, finalY + 29);
  
  // Instrucciones
  if (receta.instrucciones.length > 0) {
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Instrucciones', 14, 20);
    
    doc.setFontSize(11);
    receta.instrucciones.forEach((instruccion, index) => {
      const splitInstr = doc.splitTextToSize(`${index + 1}. ${instruccion}`, 180);
      doc.text(splitInstr, 14, 32 + (index * 12));
    });
  }
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.text(
      `Generado por iRecipe PRO - ${formatDate(new Date())} - Página ${i} de ${pageCount}`,
      14,
      doc.internal.pageSize.height - 10
    );
  }
  
  doc.save(`receta_${receta.nombre.replace(/\s+/g, '_').toLowerCase()}.pdf`);
}

export function exportarListaInsumosPDF(
  insumos: Insumo[],
  configuracion?: Configuracion
): void {
  const doc = new jsPDF();
  const simbolo = configuracion?.simboloMoneda || '$';
  
  doc.setFontSize(18);
  doc.text('Lista de Insumos', 14, 20);
  doc.setFontSize(11);
  doc.text(`Total: ${insumos.length} insumos`, 14, 28);
  
  const data = insumos.map(ins => [
    ins.nombre,
    ins.categoria,
    `${formatNumber(ins.stock)} ${ins.unidad}`,
    formatCurrency(ins.precio, configuracion?.moneda || 'COP', simbolo),
    ins.stock <= ins.stockMinimo ? '¡Bajo!' : 'OK',
  ]);
  
  autoTable(doc, {
    startY: 35,
    head: [['Nombre', 'Categoría', 'Stock', 'Precio', 'Estado']],
    body: data,
    theme: 'striped',
    headStyles: { fillColor: [255, 107, 107] },
  });
  
  doc.save(`insumos_${formatDate(new Date()).replace(/\s+/g, '_')}.pdf`);
}

export function exportarPedidoPDF(
  pedido: Pedido,
  configuracion?: Configuracion
): void {
  const doc = new jsPDF();
  const simbolo = configuracion?.simboloMoneda || '$';
  
  // Header
  doc.setFontSize(18);
  doc.text(`Pedido #${pedido.id.slice(-6).toUpperCase()}`, 14, 20);
  
  doc.setFontSize(11);
  doc.text(`Cliente: ${pedido.cliente.nombre}`, 14, 30);
  doc.text(`Fecha: ${formatDate(pedido.fechaPedido)}`, 14, 37);
  doc.text(`Estado: ${pedido.estado.toUpperCase()}`, 14, 44);
  if (pedido.fechaEntrega) {
    doc.text(`Entrega: ${formatDate(pedido.fechaEntrega)}`, 14, 51);
  }
  
  // Items
  const itemsData = pedido.items.map(item => [
    item.receta.nombre,
    item.cantidad.toString(),
    formatCurrency(item.precioUnitario, configuracion?.moneda || 'COP', simbolo),
    formatCurrency(item.subtotal, configuracion?.moneda || 'COP', simbolo),
  ]);
  
  autoTable(doc, {
    startY: 60,
    head: [['Producto', 'Cantidad', 'Precio Unit.', 'Subtotal']],
    body: itemsData,
    theme: 'striped',
    headStyles: { fillColor: [255, 107, 107] },
  });
  
  // Totales
  const finalY = getLastAutoTableY(doc, 60) + 10;
  doc.setFontSize(12);
  doc.text('Resumen:', 140, finalY);
  doc.setFontSize(11);
  doc.text(`Subtotal: ${formatCurrency(pedido.subtotal, configuracion?.moneda || 'COP', simbolo)}`, 140, finalY + 8);
  doc.text(`Descuento: ${formatCurrency(pedido.descuento, configuracion?.moneda || 'COP', simbolo)}`, 140, finalY + 15);
  doc.text(`Impuestos: ${formatCurrency(pedido.impuestos, configuracion?.moneda || 'COP', simbolo)}`, 140, finalY + 22);
  doc.setFontSize(13);
  doc.text(`TOTAL: ${formatCurrency(pedido.total, configuracion?.moneda || 'COP', simbolo)}`, 140, finalY + 32);
  
  // Notas
  if (pedido.notas) {
    doc.setFontSize(10);
    doc.text('Notas:', 14, finalY + 45);
    const splitNotas = doc.splitTextToSize(pedido.notas, 180);
    doc.text(splitNotas, 14, finalY + 52);
  }
  
  doc.save(`pedido_${pedido.id.slice(-6)}.pdf`);
}

// ============================================
// Exportar a Excel
// ============================================

export function exportarRecetasExcel(recetas: Receta[]): void {
  const data = recetas.map(r => ({
    'Nombre': r.nombre,
    'Categoría': r.categoria,
    'Dificultad': r.nivelDificultad,
    'Porciones': r.porciones,
    'Tiempo Prep (min)': r.tiempoPreparacion,
    'Tiempo Cocción (min)': r.tiempoCoccion,
    'Costo Total': r.costoTotal,
    'Costo por Porción': r.costoPorPorcion,
    'Precio Sugerido': r.precioSugerido,
    'Margen %': r.margenGanancia,
    'Fecha Creación': r.fechaCreacion,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Recetas');
  
  // Ajustar anchos de columna
  const colWidths = [
    { wch: 30 }, { wch: 15 }, { wch: 12 }, { wch: 10 },
    { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 15 },
    { wch: 15 }, { wch: 10 }, { wch: 20 },
  ];
  ws['!cols'] = colWidths;
  
  XLSX.writeFile(wb, `recetas_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportarInsumosExcel(insumos: Insumo[]): void {
  const data = insumos.map(i => ({
    'Nombre': i.nombre,
    'Categoría': i.categoria,
    'Unidad': i.unidad,
    'Precio': i.precio,
    'Contenido Neto': i.contenidoNeto,
    'Unidad Contenido': i.unidadContenido,
    'Stock': i.stock,
    'Stock Mínimo': i.stockMinimo,
    'Fecha Creación': i.fechaCreacion,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Insumos');
  
  ws['!cols'] = [
    { wch: 30 }, { wch: 15 }, { wch: 10 }, { wch: 15 },
    { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 12 }, { wch: 20 },
  ];
  
  XLSX.writeFile(wb, `insumos_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportarPedidosExcel(pedidos: Pedido[]): void {
  const data = pedidos.map(p => ({
    'ID': p.id.slice(-6).toUpperCase(),
    'Cliente': p.cliente.nombre,
    'Fecha Pedido': p.fechaPedido,
    'Fecha Entrega': p.fechaEntrega || '',
    'Estado': p.estado,
    'Subtotal': p.subtotal,
    'Descuento': p.descuento,
    'Impuestos': p.impuestos,
    'Total': p.total,
    'Costo Producción': p.costoProduccion,
    'Margen %': p.margenGanancia,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pedidos');
  
  ws['!cols'] = [
    { wch: 10 }, { wch: 25 }, { wch: 20 }, { wch: 20 },
    { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 },
    { wch: 15 }, { wch: 15 }, { wch: 10 },
  ];
  
  XLSX.writeFile(wb, `pedidos_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportarClientesExcel(clientes: Cliente[]): void {
  const data = clientes.map(c => ({
    'Nombre': c.nombre,
    'Apellido': c.apellido || '',
    'Teléfono': c.telefono,
    'Email': c.email || '',
    'Dirección': c.direccion || '',
    'VIP': c.esVip ? 'Sí' : 'No',
    'Total Pedidos': c.totalPedidos,
    'Total Gastado': c.totalGastado,
    'Fecha Registro': c.fechaRegistro,
  }));
  
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
  
  ws['!cols'] = [
    { wch: 20 }, { wch: 20 }, { wch: 15 }, { wch: 25 },
    { wch: 30 }, { wch: 8 }, { wch: 12 }, { wch: 15 }, { wch: 20 },
  ];
  
  XLSX.writeFile(wb, `clientes_${new Date().toISOString().split('T')[0]}.xlsx`);
}

// ============================================
// Exportar a CSV
// ============================================

export function exportarCSV<T extends object>(data: T[], nombreArchivo: string): void {
  if (data.length === 0) return;
  
  const rows = data as Array<Record<string, unknown>>;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      headers.map(h => {
        const value = row[h];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    ),
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}

// ============================================
// Exportar Reporte Completo
// ============================================

export function exportarReporteCompleto(
  recetas: Receta[],
  insumos: Insumo[],
  pedidos: Pedido[],
  clientes: Cliente[]
): void {
  const wb = XLSX.utils.book_new();
  
  // Hoja de Recetas
  const wsRecetas = XLSX.utils.json_to_sheet(recetas.map(r => ({
    'Nombre': r.nombre,
    'Categoría': r.categoria,
    'Porciones': r.porciones,
    'Costo Total': r.costoTotal,
    'Precio Sugerido': r.precioSugerido,
    'Margen %': r.margenGanancia,
  })));
  XLSX.utils.book_append_sheet(wb, wsRecetas, 'Recetas');
  
  // Hoja de Insumos
  const wsInsumos = XLSX.utils.json_to_sheet(insumos.map(i => ({
    'Nombre': i.nombre,
    'Categoría': i.categoria,
    'Stock': i.stock,
    'Precio': i.precio,
  })));
  XLSX.utils.book_append_sheet(wb, wsInsumos, 'Insumos');
  
  // Hoja de Pedidos
  const wsPedidos = XLSX.utils.json_to_sheet(pedidos.map(p => ({
    'ID': p.id.slice(-6),
    'Cliente': p.cliente.nombre,
    'Fecha': p.fechaPedido,
    'Total': p.total,
    'Estado': p.estado,
  })));
  XLSX.utils.book_append_sheet(wb, wsPedidos, 'Pedidos');
  
  // Hoja de Clientes
  const wsClientes = XLSX.utils.json_to_sheet(clientes.map(c => ({
    'Nombre': c.nombre,
    'Teléfono': c.telefono,
    'Total Gastado': c.totalGastado,
    'VIP': c.esVip ? 'Sí' : 'No',
  })));
  XLSX.utils.book_append_sheet(wb, wsClientes, 'Clientes');
  
  XLSX.writeFile(wb, `reporte_completo_${new Date().toISOString().split('T')[0]}.xlsx`);
}
