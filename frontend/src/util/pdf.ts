import type { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { nombreEstado } from '../componentes/Estado';
import { datosTramite } from '../componentes/FichaTramite';
import logo from '../logo.png';
import type { Reporte, Tramite } from '../tipos';
import { dia, documentosPara, momento, numero } from './textos';

const TINTA = '#1d3557';
const GRIS = '#455b74';
const LINEA = '#a8dadc';
const NOTA = 'Proyecto académico con datos ficticios. No es un documento oficial.';
const IZQUIERDA = 20;
const DERECHA = 190;

// La letra Helvetica del PDF no trae Ł, ı u Ő: se escriben con su letra simple
const SIMPLES: Record<string, string> = { Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', ı: 'i' };
export const paraPdf = (valor: string) =>
  valor.normalize('NFC').replace(/[^\u0000-\u00ffŠšŽžŒœŸ‘’“”–—…•€]/g, (letra) => SIMPLES[letra] ?? letra.normalize('NFD')[0]);

const TITULOS = {
  VEHICULO: 'Salida y Admisión Temporal de Vehículos',
  SAG: 'Declaración Jurada para el SAG',
  MENOR: 'Viaje de un menor de edad',
};

async function crear() {
  const { jsPDF: Pdf } = await import('jspdf');
  const imagen = new Image();
  imagen.src = logo;
  await imagen.decode();
  const pdf = new Pdf({ unit: 'mm', format: 'a4' });
  return { pdf, membrete: () => pdf.addImage(imagen, 'PNG', IZQUIERDA, 12, 34, 18.3, 'logo', 'FAST') };
}

function texto(pdf: jsPDF, valor: string | string[], x: number, y: number, tamano = 10, { negrita = false, color = TINTA, derecha = false } = {}) {
  pdf.setFont('helvetica', negrita ? 'bold' : 'normal').setFontSize(tamano).setTextColor(color);
  pdf.text(Array.isArray(valor) ? valor.map(paraPdf) : paraPdf(valor), x, y, { align: derecha ? 'right' : 'left' });
}

function linea(pdf: jsPDF, y: number, color = LINEA) {
  pdf.setDrawColor(color).setLineWidth(0.3).line(IZQUIERDA, y, DERECHA, y);
}

function tabla(pdf: jsPDF, y: number, columnas: number[], cabecera: string[], filas: string[][]) {
  const fila = (celdas: string[], alto: number, negrita: boolean) => celdas.forEach((c, i) => texto(pdf, c, columnas[i], alto, 9.5, { negrita, derecha: i > 0, color: negrita ? GRIS : TINTA }));
  const titulos = () => { fila(cabecera, y, true); linea(pdf, y + 2, TINTA); y += 7; };
  titulos();
  for (const celdas of filas) {
    if (y > 275) { pdf.addPage(); y = 22; titulos(); }
    fila(celdas, y, false);
    linea(pdf, y + 2);
    y += 6.5;
  }
  return y;
}

export async function pdfTramite(t: Tramite, nacionalidad: string) {
  const { pdf, membrete } = await crear();
  const qr = t.estado === 'RECHAZADO' ? null : await QRCode.toDataURL(t.folio, { margin: 1, width: 360 });
  const copias = t.tipo === 'VEHICULO' ? ['Copia para la aduana', 'Copia para el conductor'] : [''];
  copias.forEach((copia, i) => {
    if (i) pdf.addPage();
    membrete();
    if (copia) texto(pdf, copia, DERECHA, 22, 11, { negrita: true, derecha: true });
    texto(pdf, TITULOS[t.tipo], IZQUIERDA, 44, 17, { negrita: true });
    if (t.tipo === 'VEHICULO') texto(pdf, 'Acuerdo Chileno-Argentino', IZQUIERDA, 51, 11, { color: GRIS });
    texto(pdf, t.folio, IZQUIERDA, 64, 16, { negrita: true });
    texto(pdf, `${nombreEstado(t.estado)}. Enviado el ${momento(t.creado)}.`, IZQUIERDA, 70, 10, { color: GRIS });
    if (qr) pdf.addImage(qr, 'PNG', 155, 37, 35, 35, undefined, 'FAST');
    let y = 82;
    for (const [nombre, valor] of datosTramite(t)) {
      const partes = pdf.splitTextToSize(valor, 110);
      texto(pdf, nombre, IZQUIERDA, y, 10.5, { color: GRIS });
      texto(pdf, partes, DERECHA, y, 10.5, { negrita: true, derecha: true });
      y += 5 * partes.length;
      linea(pdf, y - 2);
      y += 5;
    }
    if (t.motivo) {
      texto(pdf, 'Motivo del rechazo', IZQUIERDA, y += 4, 11, { negrita: true });
      const partes = pdf.splitTextToSize(t.motivo, 170);
      texto(pdf, partes, IZQUIERDA, y += 6);
      y += 5 * partes.length;
    }
    texto(pdf, 'Documentos para llevar', IZQUIERDA, y += 6, 11, { negrita: true });
    for (const d of documentosPara(t, nacionalidad)) texto(pdf, `-  ${d}`, IZQUIERDA, y += 6);
    if (t.tipo !== 'MENOR') {
      linea(pdf, 258, TINTA);
      texto(pdf, 'Firma', IZQUIERDA, 263, 9, { color: GRIS });
    }
    texto(pdf, NOTA, IZQUIERDA, 285, 8, { color: GRIS });
  });
  pdf.save(`${t.folio}.pdf`);
}

export async function pdfReporte(r: Reporte, titulo: string, paso: string, medidas: [string, string][]) {
  const { pdf, membrete } = await crear();
  membrete();
  texto(pdf, titulo, IZQUIERDA, 44, 17, { negrita: true });
  texto(pdf, `Del ${dia(r.desde)} al ${dia(r.hasta)}. ${paso || 'Todos los pasos'}.`, IZQUIERDA, 51, 11, { color: GRIS });
  medidas.forEach(([nombre, valor], i) => {
    const x = IZQUIERDA + i * (170 / medidas.length);
    texto(pdf, nombre, x, 63, 9, { color: GRIS });
    texto(pdf, valor, x, 70, 14, { negrita: true });
  });

  const maximo = Math.max(...r.serie.map((s) => s.ingresos + s.salidas), 1);
  const ancho = 170 / r.serie.length;
  r.serie.forEach((s, i) => {
    const alto = ((s.ingresos + s.salidas) / maximo) * 40;
    pdf.setFillColor('#457b9d').rect(IZQUIERDA + i * ancho, 120 - alto, ancho * 0.8, Math.max(alto, 0.3), 'F');
  });
  linea(pdf, 120, TINTA);
  texto(pdf, r.serie[0]?.etiqueta ?? '', IZQUIERDA, 125, 8.5, { color: GRIS });
  texto(pdf, r.serie.at(-1)?.etiqueta ?? '', DERECHA, 125, 8.5, { color: GRIS, derecha: true });

  let y = tabla(pdf, 136, [IZQUIERDA, 90, 120, 150, DERECHA], [r.porHora ? 'Hora' : 'Día', 'Ingresos', 'Salidas', 'Total', 'Personas'],
    r.serie.map((s) => [s.etiqueta, numero(s.ingresos), numero(s.salidas), numero(s.ingresos + s.salidas), numero(s.personas)]));
  if (y > 240) { pdf.addPage(); y = 14; }
  tabla(pdf, y + 8, [IZQUIERDA, 90, 120, 150, DERECHA], ['Paso fronterizo', 'Ingresos', 'Salidas', 'Total', 'Aprobados'],
    r.pasos.map((p) => [p.nombre, numero(p.ingresos), numero(p.salidas), numero(p.total), `${numero(p.aprobados, 1)} %`]));
  texto(pdf, NOTA, IZQUIERDA, 288, 8, { color: GRIS });
  pdf.save(`${titulo}.pdf`);
}
