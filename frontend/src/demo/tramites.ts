import type { Alerta, Hallado, Tramite } from '../tipos';
import { RESTRINGIDOS } from '../util/textos';
import { pidePermiso } from '../util/validaciones';
import {
  ahora, anotar, base, campos, CASILLA_SAG, documentoVigente, enviarCorreo, folio as nuevoFolio, invalido, limpiar, limpiarPatente, noExiste,
  notariaValida, nuevoId, sinAvisosEnArgentina, soloFecha, type Cuenta,
} from './base';
import { abierto, porManifiesto, registrarMenor } from './cruces';

type Tipo = Tramite['tipo'];
export type Solicitud = Partial<Tramite> & { tipo: Tipo; borrador?: boolean };

const PREFIJOS: Record<Tipo, string> = { VEHICULO: 'VH', SAG: 'SAG', MENOR: 'ME' };

const VACIO = {
  paso: null, cruce: null, fecha: null, patente: null, paisPatente: null, tipoVehiculo: null, marca: null, modelo: null, anio: null, dias: null,
  categoria: null, producto: null, cantidad: null, certificado: null, paisOrigen: null, descripcion: null, numeroCertificado: null,
  menor: null, documentoMenor: null, nacimientoMenor: null, compania: null, folioNotarial: null, notaria: null,
  motivo: null, revisadoPor: null, revisado: null,
};

const vacio = (quien: Cuenta, tipo: Tipo): Tramite => ({
  ...VACIO, tipo, folio: nuevoFolio(PREFIJOS[tipo]), estado: 'BORRADOR', pasajero: quien.nombre, documento: quien.documento, creado: ahora(),
});

const recientes = (lista: Tramite[]) => [...lista].sort((a, b) => b.creado.localeCompare(a.creado));

export const deCuenta = (quien: Cuenta) => recientes(base.tramites.filter((t) => t.documento === quien.documento));
export const enviados = (tipo: Tipo) => recientes(base.tramites.filter((t) => t.tipo === tipo && t.estado !== 'BORRADOR'));
export const declaraciones = (revisadas: boolean) => enviados('SAG').filter((t) => (t.estado !== 'PENDIENTE') === revisadas);

export function declaracion(folio: string) {
  const t = enviados('SAG').find((x) => x.folio === folio);
  if (!t) throw noExiste(`No encontramos la declaración ${folio}.`);
  return t;
}

export function turnoSag() {
  const [ultima] = enviados('SAG');
  return { porRevisar: declaraciones(false).length, ultima: ultima?.folio ?? null, enviada: ultima?.creado ?? null };
}

export const alertas = () => [...base.alertas].sort((a, b) => Number(a.estado === 'RESUELTA') - Number(b.estado === 'RESUELTA'));

export const novedades = () => ({
  abiertas: base.alertas.filter((a) => a.estado === 'ABIERTA').length,
  sinResolver: base.alertas.filter((a) => a.estado !== 'RESUELTA').length,
  ultima: Math.max(0, ...base.alertas.map((a) => a.id)),
});

export function propio(quien: Cuenta, folio: string) {
  const t = base.tramites.find((x) => x.folio === folio && x.documento === quien.documento);
  if (!t) throw noExiste('No encontramos ese trámite en su cuenta.');
  return t;
}

function borrador(quien: Cuenta, folio: string) {
  const t = propio(quien, folio);
  if (t.estado !== 'BORRADOR') throw invalido('Este trámite ya fue enviado y no se puede cambiar.');
  return t;
}

function ordenar(d: Partial<Tramite>, tipo: Tipo): Partial<Tramite> {
  if (tipo === 'VEHICULO') return { patente: limpiarPatente(d.patente ?? '') };
  if (tipo === 'SAG') {
    return {
      cruce: 'Ingreso al país',
      descripcion: d.categoria === 'Animal' ? null : d.descripcion,
      numeroCertificado: d.certificado ? d.numeroCertificado : null,
    };
  }
  const permiso = pidePermiso(d.cruce ?? null, d.compania ?? null);
  return { documentoMenor: limpiar(d.documentoMenor ?? ''), folioNotarial: permiso ? d.folioNotarial : null, notaria: permiso ? d.notaria : null };
}

export function guardar(quien: Cuenta, { borrador: pendiente, tipo, ...datos }: Solicitud, folio?: string) {
  const t = folio ? borrador(quien, folio) : vacio(quien, tipo);
  Object.assign(t, datos, ordenar(datos, t.tipo), { pasajero: quien.nombre });
  if (!folio) base.tramites.push(t);
  if (pendiente) return t;
  t.estado = 'PENDIENTE';
  anotar(quien, 'Envió un trámite', t.folio);
  recibido(t);
  return t;
}

function recibido(t: Tramite) {
  enviarCorreo(t.documento, `Recibimos su trámite ${t.folio}`, `Ya puede descargar su comprobante. Muestre el código QR al llegar a ${t.paso}.`, `/tramites/${t.folio}`);
  if (t.tipo !== 'SAG') return;
  enviarCorreo(CASILLA_SAG, `Nueva declaración ${t.folio}`,
    `${t.pasajero}, documento ${t.documento}, declara: ${t.producto}, ${t.cantidad}. Llega por ${t.paso}.`, `/sag/declaraciones/${t.folio}`);
  if (!t.certificado) alertar(t);
}

export function corregir(quien: Cuenta, folio: string) {
  const rechazado = propio(quien, folio);
  if (rechazado.estado !== 'RECHAZADO') throw invalido('Solo se corrigen los trámites rechazados.');
  const { folio: _, estado, motivo, revisadoPor, revisado, creado, ...datos } = rechazado;
  const t = { ...vacio(quien, rechazado.tipo), ...datos };
  if (t.fecha && t.fecha < soloFecha(new Date())) t.fecha = null;
  base.tramites.push(t);
  return t;
}

export function eliminar(quien: Cuenta, folio: string) {
  base.tramites.splice(base.tramites.indexOf(borrador(quien, folio)), 1);
}

export function consultar(d: { folio: string; documento: string }) {
  const t = base.tramites.find((x) => x.folio === d.folio.trim().toUpperCase() && x.documento === limpiar(d.documento) && x.estado !== 'BORRADOR');
  if (!t) throw noExiste('No hay ningún trámite con ese folio y ese documento. Revise los dos datos.');
  return t;
}

function porFolio(folio: string) {
  const t = base.tramites.find((x) => x.folio === folio && x.estado !== 'BORRADOR');
  if (!t) throw noExiste('No hay ningún trámite con ese folio. Revise que esté completo, por ejemplo VH-482910.');
  return t;
}

const revision = (nombre: string, bien: boolean, si: string, no: string) => ({ nombre, bien, detalle: bien ? si : no });
const documento = (nombre: string, valor: string) => revision(nombre, documentoVigente(valor), 'Vigente', 'Con alerta');

function conRevisiones(t: Tramite): Hallado {
  const revisiones = t.tipo === 'VEHICULO'
    ? [documento('Documento del conductor', t.documento), revision('Aduana argentina', sinAvisosEnArgentina(t.patente!), 'Sin avisos', 'Permiso vencido')]
    : [
      documento('Documento del menor', t.documentoMenor!),
      documento('Documento del adulto', t.documento),
      t.folioNotarial
        ? revision('Permiso notarial', notariaValida(t.folioNotarial), `Folio ${t.folioNotarial} válido`, 'No figura en el registro')
        : revision('Permiso notarial', true, 'No lo necesita', ''),
    ];
  return { tramite: t, revisiones, transito: null };
}

export function buscar(codigo: string): Hallado {
  const valor = codigo.trim().toUpperCase();
  if (valor.startsWith('SAG-')) throw invalido('Esa declaración la revisa el SAG.');
  if (/^(VH|ME)-/.test(valor)) return conRevisiones(porFolio(valor));

  const manifiesto = valor.startsWith('PL-');
  const patente = limpiarPatente(valor);
  const t = manifiesto ? undefined : enviados('VEHICULO').find((x) => x.patente === patente);
  if (t?.estado === 'PENDIENTE') return conRevisiones(t);
  const transito = manifiesto ? porManifiesto(valor) : abierto(patente);
  if (transito) return { tramite: null, revisiones: [], transito };
  if (t) return conRevisiones(t);
  throw noExiste(manifiesto ? 'Ese manifiesto no existe.' : 'Esa patente no tiene trámites ni tránsitos abiertos.');
}

type Decision = { aprobar: boolean; motivo?: string };

export function decidir(quien: Cuenta, folio: string, { aprobar, motivo = '' }: Decision) {
  const t = porFolio(folio);
  if (t.tipo === 'SAG' && !quien.supervisor && base.alertas.some((a) => a.folio === folio && a.estado === 'ESCALADA')) {
    throw invalido('La alerta de este trámite fue escalada. La resuelve el supervisor regional.');
  }
  if (t.estado !== 'PENDIENTE') throw invalido('Este trámite ya fue revisado.');
  if (!aprobar && !motivo.trim()) throw campos({ motivo: 'Explique el motivo para que el pasajero sepa qué corregir.' });
  anotar(quien, aprobar ? 'Aprobó un trámite' : 'Rechazó un trámite', folio);
  return resolver(t, quien.nombre, aprobar ? null : motivo.trim());
}

export const decidirCruce = (quien: Cuenta, folio: string, d: Decision) => conRevisiones(decidir(quien, folio, d));

function resolver(t: Tramite, quien: string, motivo: string | null) {
  const bien = motivo === null;
  Object.assign(t, { estado: bien ? 'APROBADO' : 'RECHAZADO', motivo, revisadoPor: quien, revisado: ahora() });
  enviarCorreo(t.documento, `${bien ? 'Aprobamos' : 'Rechazamos'} su trámite ${t.folio}`,
    bien ? 'Lleve sus documentos y muestre el código QR en el paso.' : `${motivo} Puede corregirlo y enviarlo de nuevo.`, `/tramites/${t.folio}`);
  if (t.tipo === 'SAG') base.alertas.filter((a) => a.folio === t.folio && a.estado !== 'RESUELTA').forEach((a) => cerrar(a, quien, bien ? 'Ingreso autorizado' : 'Ingreso rechazado'));
  if (t.tipo === 'MENOR' && bien) registrarMenor(t);
  return t;
}

function alertar(t: Tramite) {
  const alerta: Alerta = {
    id: nuevoId(), nivel: RESTRINGIDOS.includes(t.producto!) ? 'ALTA' : 'MEDIA', estado: 'ABIERTA', titulo: `${t.producto} sin certificado`,
    detalle: `Se declaró ${t.cantidad} de origen ${t.paisOrigen} sin certificado sanitario.`,
    folio: t.folio, pasajero: t.pasajero, paso: t.paso!, resolucion: null, resueltaPor: null, creada: ahora(), resuelta: null,
  };
  base.alertas.unshift(alerta);
  enviarCorreo(CASILLA_SAG, `Alerta: ${alerta.titulo}`, `${alerta.detalle} Folio ${alerta.folio}, ${alerta.paso}.`, '/sag/alertas');
}

function cerrar(a: Alerta, quien: string, resolucion: string) {
  Object.assign(a, { estado: 'RESUELTA', resolucion, resueltaPor: quien, resuelta: ahora() });
}

function alertaAbierta(id: number) {
  const a = base.alertas.find((x) => x.id === id);
  if (!a) throw noExiste('La alerta no existe.');
  if (a.estado === 'RESUELTA') throw invalido('Esta alerta ya fue resuelta.');
  return a;
}

export function resolverAlerta(quien: Cuenta, id: number, accion: string) {
  const a = alertaAbierta(id);
  if (a.estado === 'ESCALADA' && !quien.supervisor) throw invalido('Esta alerta fue escalada. La resuelve el supervisor regional.');
  cerrar(a, quien.nombre, accion);
  const t = base.tramites.find((x) => x.folio === a.folio && x.estado === 'PENDIENTE');
  if (t && ['Decomiso', 'Destrucción'].includes(accion)) resolver(t, quien.nombre, `${accion} del producto: no tenía certificado sanitario.`);
  anotar(quien, 'Resolvió una alerta', `${a.titulo}: ${accion.toLowerCase()}`);
  return a;
}

export function escalarAlerta(quien: Cuenta, id: number) {
  const a = alertaAbierta(id);
  if (a.estado === 'ESCALADA') throw invalido('Esta alerta ya fue escalada.');
  a.estado = 'ESCALADA';
  anotar(quien, 'Escaló una alerta', a.titulo);
  return a;
}
