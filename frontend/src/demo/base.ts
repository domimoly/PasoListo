import type { Alerta, Control, Correo, DetalleTransito, Dispositivo, Registro, Tramite, Usuario } from '../tipos';
import { FalloApi } from '../util/api';
import { sembrar } from './azar';

export type Cuenta = Usuario & { clave: string; supervisor: boolean };

export const CASILLA_SAG = 'SAG';

export const base = {
  cuentas: [] as Cuenta[],
  tramites: [] as Tramite[],
  alertas: [] as Alerta[],
  correos: [] as (Correo & { destino: string })[],
  controles: [] as Control[],
  transitos: [] as DetalleTransito[],
  dispositivos: [] as Dispositivo[],
  registros: [] as Registro[],
};

const dos = (n: number) => String(n).padStart(2, '0');
export const soloFecha = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const aTexto = (d: Date) => `${soloFecha(d)}T${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;

export function enDias(n: number, d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds());
}

let atraso = 0;

export const ahora = () => aTexto(new Date(Math.max(Date.now() - atraso * 60_000, new Date().setHours(0, 0, 0, 0))));

export function hace<T>(minutos: number, accion: () => T) {
  atraso = minutos;
  const resultado = accion();
  atraso = 0;
  return resultado;
}

let ultimo = 0;
export const nuevoId = () => ++ultimo;

const azar = sembrar(20261223);
export const folio = (prefijo: string) => `${prefijo}-${100_000 + azar.entero(900_000)}`;

export const limpiar = (documento: string) => documento.replace(/[.\s]/g, '').toUpperCase();
export const limpiarPatente = (patente: string) => patente.replace(/[\s·-]/g, '').toUpperCase();

export const invalido = (mensaje: string, estado = 400) => new FalloApi(mensaje, estado);
export const noExiste = (mensaje: string) => new FalloApi(mensaje, 404);
export const campos = (errores: Record<string, string>) => new FalloApi('Revise los datos marcados.', 400, errores);

export function anotar(quien: Cuenta | undefined, accion: string, detalle = '', atencion = false) {
  base.registros.unshift({ id: nuevoId(), fecha: ahora(), nombre: quien?.nombre ?? 'Desconocido', rol: quien?.rol ?? null, accion, detalle, ip: '127.0.0.1', atencion });
}

export function enviarCorreo(destino: string, asunto: string, texto: string, enlace: string | null = null) {
  const para = destino === CASILLA_SAG ? 'control@sag.ejemplo.cl' : base.cuentas.find((c) => c.documento === destino)?.correo ?? '';
  base.correos.unshift({ id: nuevoId(), destino, para, asunto, texto, enlace, fecha: ahora() });
}

export const documentoVigente = (documento: string) => !['99999999-9', 'AB000000'].includes(limpiar(documento));
export const notariaValida = (numero: string) => numero.trim() !== '0000';
export const sinAvisosEnArgentina = (patente: string) => patente !== 'AF123GT';
