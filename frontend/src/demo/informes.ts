import type { EstadoTransito, Infraestructura, Reporte, Resumen, Tramo } from '../tipos';
import { corta } from '../util/textos';
import { aTexto, base, campos, enDias, soloFecha } from './base';

type Cruce = { fecha: string; paso: string | null; ingreso: boolean; personas: number; estado: EstadoTransito; minutos: number | null; toneladas: number };

const MAX_DIAS = 92;
const DIA = 86_400_000;
const ESTADOS: EstadoTransito[] = ['EN_TRANSITO', 'INSPECCION', 'APROBADO', 'RECHAZADO'];
const DE_TRAMITE: Record<string, EstadoTransito> = { APROBADO: 'APROBADO', RECHAZADO: 'RECHAZADO', PENDIENTE: 'INSPECCION' };

function todos(tipo: Reporte['tipo']): Cruce[] {
  if (tipo === 'MENORES') {
    return base.controles.filter((c) => c.tipo === 'MENOR').map((c) => ({
      fecha: c.fecha, paso: c.paso, ingreso: c.movimiento !== 'Salida del país', personas: 1, estado: c.aprobado ? 'APROBADO' : 'RECHAZADO', minutos: null, toneladas: 0,
    }));
  }
  if (tipo === 'SAG') {
    return base.tramites.filter((t) => t.tipo === 'SAG' && t.estado !== 'BORRADOR').map((t) => ({
      fecha: t.creado, paso: t.paso, ingreso: true, personas: 1, estado: DE_TRAMITE[t.estado], minutos: null, toneladas: 0,
    }));
  }
  return base.transitos.map(({ transito: t }) => ({ ...t, ingreso: t.sentido === 'INGRESO', toneladas: t.toneladas ?? 0 }));
}

const cruces = (tipo: Reporte['tipo'], paso: string | null, desde: string, hasta: string) => todos(tipo).filter((c) =>
  c.fecha >= desde && c.fecha <= hasta && (!paso || c.paso === paso) && (tipo !== 'INGRESOS' || c.ingreso) && (tipo !== 'SALIDAS' || !c.ingreso));

const redondear = (n: number) => Math.round(n * 10) / 10;
const sumar = (lista: Cruce[], valor: (c: Cruce) => number) => lista.reduce((total, c) => total + valor(c), 0);
const contar = (lista: Cruce[], estado: EstadoTransito) => lista.filter((c) => c.estado === estado).length;
const porEstado = (lista: Cruce[]) => Object.fromEntries(ESTADOS.map((e) => [e, contar(lista, e)])) as Record<EstadoTransito, number>;

function aprobados(lista: Cruce[]) {
  const si = contar(lista, 'APROBADO');
  const terminados = si + contar(lista, 'RECHAZADO');
  return terminados ? redondear((si * 100) / terminados) : 0;
}

function minutos(lista: Cruce[]) {
  const conTiempo = lista.filter((c) => c.minutos !== null);
  return conTiempo.length ? Math.round(sumar(conTiempo, (c) => c.minutos!) / conTiempo.length) : 0;
}

function tramo(etiqueta: string, lista: Cruce[]): Tramo {
  const ingresos = lista.filter((c) => c.ingreso).length;
  return { etiqueta, ingresos, salidas: lista.length - ingresos, personas: sumar(lista, (c) => c.personas) };
}

export function reporte(filtros: URLSearchParams): Reporte {
  const tipo = (filtros.get('tipo') ?? 'TODO') as Reporte['tipo'];
  const paso = filtros.get('paso');
  const [primero, ultimo] = [filtros.get('desde')!, filtros.get('hasta')!];
  const dias = Math.round((Date.parse(ultimo) - Date.parse(primero)) / DIA) + 1;
  const ahora = aTexto(new Date());
  if (ultimo > ahora.slice(0, 10)) throw campos({ hasta: 'La fecha final no puede ser futura.' });
  if (dias < 1) throw campos({ hasta: 'La fecha final debe ser igual o posterior a la inicial.' });
  if (dias > MAX_DIAS) throw campos({ desde: `Elija un período de ${MAX_DIAS} días o menos.` });

  const desde = `${primero}T00:00:00`;
  const cierre = `${ultimo}T23:59:59`;
  const hasta = cierre > ahora ? ahora : cierre;
  const lista = cruces(tipo, paso, desde, hasta);
  const antes = (texto: string) => aTexto(enDias(-dias, new Date(texto)));
  const hayAntes = base.transitos.at(-1)!.transito.fecha < aTexto(enDias(1 - dias, new Date(desde)));
  const previos = hayAntes ? cruces(tipo, paso, antes(desde), antes(hasta)).length : 0;

  const porHora = dias === 1;
  const serie = Array.from({ length: porHora ? 24 : dias }, (_, i) => {
    const inicio = porHora ? `${primero}T${String(i).padStart(2, '0')}` : soloFecha(enDias(i, new Date(desde)));
    return tramo(porHora ? `${inicio.slice(11)}:00` : corta(inicio), lista.filter((c) => c.fecha.startsWith(inicio)));
  });
  const flujo = (t: Tramo) => t.ingresos + t.salidas;
  const mayor = serie.reduce((a, b) => (flujo(b) > flujo(a) ? b : a));

  const pasos = [...new Set(lista.map((c) => c.paso))].filter((p) => p !== null).map((nombre) => {
    const suyos = lista.filter((c) => c.paso === nombre);
    return { ...tramo('', suyos), nombre, total: suyos.length, minutos: minutos(suyos), aprobados: aprobados(suyos) };
  }).sort((a, b) => b.total - a.total);

  return {
    ...tramo('', lista), tipo, desde, hasta, porHora, total: lista.length, aprobados: aprobados(lista), minutos: minutos(lista),
    toneladas: redondear(sumar(lista, (c) => c.toneladas)), variacion: previos ? redondear(((lista.length - previos) * 100) / previos) : null,
    mayor: flujo(mayor) ? mayor.etiqueta : null, serie, pasos, estados: porEstado(lista),
  };
}

export function resumen(): Resumen {
  const ahora = new Date();
  const hoy = `${soloFecha(ahora)}T00:00:00`;
  const recientes = cruces('TODO', null, `${soloFecha(enDias(-1))}T00:00:00`, aTexto(ahora));
  const deHoy = recientes.filter((c) => c.fecha >= hoy);
  const pendientes = (tipo: string) => base.tramites.filter((t) => t.tipo === tipo && t.estado === 'PENDIENTE').length;
  return {
    transitosHoy: deHoy.length,
    transitosAyer: recientes.filter((c) => c.fecha < aTexto(enDias(-1))).length,
    enInspeccion: contar(deHoy, 'INSPECCION'),
    alertas: base.alertas.filter((a) => a.estado !== 'RESUELTA').length,
    vehiculosPendientes: pendientes('VEHICULO'),
    declaracionesPendientes: pendientes('SAG'),
    dispositivosEnLinea: base.dispositivos.filter((d) => d.estado !== 'SIN_RESPUESTA').length,
    dispositivos: base.dispositivos.length,
    horas: Array.from({ length: 12 }, (_, i) => {
      const hora = aTexto(new Date(ahora.getTime() - (11 - i) * 3_600_000)).slice(0, 13);
      return { etiqueta: `${hora.slice(11)}:00`, total: recientes.filter((c) => c.fecha.startsWith(hora)).length };
    }),
    estados: porEstado(deHoy),
    actividad: base.registros.slice(0, 7),
  };
}

const SERVICIOS = [
  ['ms-seguridad', 'Seguridad'], ['ms-identidad', 'Gestión de identidad'], ['ms-documentos', 'Formularios y documentos'],
  ['ms-vehiculos', 'Gestión de vehículos'], ['ms-notificaciones', 'Alertas y notificaciones'], ['ms-reportes', 'Reportes y monitoreo'],
];

const inicio = Date.now();
const cerca = (valor: number, margen: number) => redondear(valor + (Math.random() * 2 - 1) * margen);

export function infraestructura(): Infraestructura {
  const memoria = cerca(61, 1.5);
  return {
    cpu: cerca(18, 7), memoria, memoriaUsada: Math.round(memoria * 81.92), memoriaTotal: 8192, disco: 43.2, base: 'simulada',
    servicios: SERVICIOS.map(([id, nombre], i) => ({
      id, nombre,
      estado: {
        memoria: Math.round(cerca(118 + i * 9, 6)), memoriaMaxima: 512, hilos: 34, latencia: cerca(1.4 + i * 0.2, 0.5), conexiones: Math.random() < 0.3 ? 2 : 1, maximoConexiones: 5,
        minutos: 1510 + Math.floor((Date.now() - inicio) / 60_000),
      },
    })),
  };
}
