import type { Control, EstadoTransito, Pagina, Tramite, Transito } from '../tipos';
import { pidePermiso } from '../util/validaciones';
import { ahora, anotar, base, documentoVigente, folio, invalido, limpiar, limpiarPatente, noExiste, notariaValida, nuevoId, soloFecha, type Cuenta } from './base';

const POR_PAGINA = 12;

export const controlesDe = (quien: Cuenta) => base.controles.filter((c) => c.funcionario === quien.nombre).slice(0, 10);

export function turno(quien: Cuenta) {
  const mios = base.controles.filter((c) => c.funcionario === quien.nombre && c.fecha >= soloFecha(new Date()));
  return { controles: mios.length, conAlerta: mios.filter((c) => !c.aprobado).length, enInspeccion: enInspeccion().length };
}

type Nuevo = Pick<Control, 'tipo' | 'documento' | 'nombre' | 'aprobado' | 'detalle'> & Partial<Control>;

export function agregarControl(datos: Nuevo) {
  const control: Control = { id: nuevoId(), folio: folio('CT'), movimiento: null, paso: null, acompanante: null, funcionario: '', fecha: ahora(), ...datos };
  base.controles.unshift(control);
  return control;
}

function controlar(quien: Cuenta, accion: string, datos: Nuevo) {
  const control = agregarControl({ ...datos, funcionario: quien.nombre, paso: quien.paso });
  anotar(quien, accion, control.aprobado ? control.folio : `${control.folio}, con alerta`, !control.aprobado);
  return control;
}

export function identidad(quien: Cuenta, d: { documento: string }) {
  const documento = limpiar(d.documento);
  const aprobado = documentoVigente(documento);
  return controlar(quien, 'Validó una identidad', {
    tipo: 'IDENTIDAD', documento, aprobado,
    nombre: base.cuentas.find((c) => c.documento === documento)?.nombre ?? 'Sin cuenta en el sistema',
    detalle: aprobado ? 'Documento vigente y sin alertas.' : 'El documento está vencido o tiene una orden de retención.',
  });
}

type Menor = { nombre: string; documento: string; adulto: string; documentoAdulto: string; movimiento: string; compania: string; folioNotarial: string };

export function menor(quien: Cuenta, d: Menor) {
  const permiso = pidePermiso(d.movimiento, d.compania);
  const vigentes = documentoVigente(d.documento) && documentoVigente(d.documentoAdulto);
  const autorizado = !permiso || notariaValida(d.folioNotarial);
  let detalle = `Viaja con: ${d.compania.toLowerCase()}.${permiso ? ' Permiso notarial válido.' : ''}`;
  if (!autorizado) detalle = 'El permiso notarial no figura en el registro de notarías.';
  if (!vigentes) detalle = 'Uno de los documentos está vencido o tiene una orden de retención.';
  return controlar(quien, 'Registró a un menor', {
    tipo: 'MENOR', documento: limpiar(d.documento), nombre: d.nombre.trim(), acompanante: d.adulto.trim(), movimiento: d.movimiento, aprobado: vigentes && autorizado, detalle,
  });
}

export function notarial(quien: Cuenta, d: { folio: string; menor: string; notaria: string }) {
  const aprobado = notariaValida(d.folio);
  return controlar(quien, 'Verificó una autorización notarial', {
    tipo: 'NOTARIAL', documento: `Folio ${d.folio.trim()}`, nombre: d.menor.trim(), aprobado,
    detalle: aprobado ? `Autorización válida de ${d.notaria.trim()}.` : 'El folio no figura en el registro de notarías.',
  });
}

export const registrarMenor = (t: Tramite) => agregarControl({
  tipo: 'MENOR', documento: t.documentoMenor!, nombre: t.menor!, aprobado: true, detalle: `Registrado con el trámite ${t.folio}.`,
  movimiento: t.cruce, acompanante: t.pasajero, paso: t.paso, funcionario: t.revisadoPor!, fecha: t.revisado!,
});

export function detalle(id: number) {
  const d = base.transitos.find((x) => x.transito.id === id);
  if (!d) throw noExiste('Ese tránsito no existe.');
  return d;
}

export const enInspeccion = () => base.transitos.map((d) => d.transito).filter((t) => t.estado === 'INSPECCION');
export const porManifiesto = (manifiesto: string) => base.transitos.find((d) => d.transito.manifiesto === manifiesto);
export const abierto = (patente: string) => base.transitos.find(({ transito: t }) => t.patente === patente && ['EN_TRANSITO', 'INSPECCION'].includes(t.estado));

export function buscarTransitos(filtros: URLSearchParams): Pagina<Transito> {
  const [paso, estado, texto] = ['paso', 'estado', 'texto'].map((f) => filtros.get(f) ?? '');
  const busca = texto.trim().toLowerCase();
  const filas = base.transitos.map((d) => d.transito).filter((t) =>
    (!paso || t.paso === paso) && (!estado || t.estado === estado)
    && (!busca || [t.patente, t.conductor, t.manifiesto, t.transportista].some((v) => v.toLowerCase().includes(busca))));
  const pagina = Number(filtros.get('pagina') ?? 0);
  return { filas: filas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA), total: filas.length, pagina, paginas: Math.ceil(filas.length / POR_PAGINA) };
}

type NuevoTransito = Pick<Transito, 'patente' | 'conductor' | 'transportista' | 'paso' | 'sentido' | 'carga' | 'toneladas'>;

export function registrarTransito(quien: Cuenta, d: NuevoTransito) {
  const fecha = ahora();
  const nuevo = {
    transito: {
      id: nuevoId(), manifiesto: `PL-${fecha.slice(0, 4)}-${String(base.transitos.length + 1).padStart(5, '0')}`, patente: limpiarPatente(d.patente),
      conductor: d.conductor.trim(), transportista: d.transportista.trim(), paso: d.paso, carga: d.carga.trim(), toneladas: d.toneladas, sentido: d.sentido,
      tipo: 'Camión', personas: 1, minutos: null, fecha, estado: 'EN_TRANSITO' as const,
    },
    eventos: [{ id: nuevoId(), hora: fecha, titulo: 'Ingreso a la fila', detalle: `${d.paso}, registrado por ${quien.nombre}.`, grave: false }],
  };
  base.transitos.unshift(nuevo);
  anotar(quien, 'Registró un tránsito', nuevo.transito.manifiesto);
  return nuevo;
}

const TITULOS: Record<EstadoTransito, string> = {
  APROBADO: 'Salida autorizada', RECHAZADO: 'Cruce rechazado', INSPECCION: 'Enviado a inspección', EN_TRANSITO: 'Vuelve a la fila',
};

export function cambiarTransito(quien: Cuenta, id: number, estado: EstadoTransito) {
  const d = detalle(id);
  const { transito: t } = d;
  if (t.estado === 'APROBADO' || t.estado === 'RECHAZADO') throw invalido('Este tránsito ya terminó.');
  t.estado = estado;
  if (estado === 'APROBADO' || estado === 'RECHAZADO') t.minutos = Math.floor((Date.now() - new Date(t.fecha).getTime()) / 60_000);
  d.eventos.unshift({ id: nuevoId(), hora: ahora(), titulo: TITULOS[estado], detalle: `Registrado por ${quien.nombre}.`, grave: estado === 'RECHAZADO' });
  anotar(quien, TITULOS[estado], t.manifiesto);
  return d;
}

export function usarDispositivo(quien: Cuenta, id: number, accion: string) {
  const d = base.dispositivos.find((x) => x.id === id);
  if (!d) throw noExiste('Ese dispositivo no existe.');
  if (d.estado === 'SIN_RESPUESTA' && accion === 'probar') throw invalido(`${d.nombre} no responde. Pruebe a reiniciarlo.`);
  if (d.estado === 'SIN_RESPUESTA' && accion === 'calibrar') throw invalido(`Reinicie ${d.nombre} antes de calibrarlo.`);
  if (accion !== 'probar') d.estado = 'EN_LINEA';
  Object.assign(d, { latencia: 18 + Math.floor(Math.random() * 42), senal: ahora() });
  anotar(quien, `Usó ${accion} en un dispositivo`, `${d.nombre}, ${d.paso}`);
  return d;
}
