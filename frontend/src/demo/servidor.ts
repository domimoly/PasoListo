import { cerrarSesion } from '../util/api';
import { PARTE } from '../util/usePartes';
import { base, invalido, limpiar, noExiste, type Cuenta } from './base';
import * as cruces from './cruces';
import * as cuentas from './cuentas';
import { preparar } from './datos';
import * as esperas from './esperas';
import { infraestructura, reporte, resumen } from './informes';
import * as tramites from './tramites';

type Pedido = { quien: Cuenta; clave: string; id: number; datos: any; filtros: URLSearchParams };

function parte<T>(lista: T[], { filtros }: Pedido) {
  const desde = Number(filtros.get('pagina') ?? 0) * PARTE;
  return lista.slice(desde, desde + PARTE);
}

const RUTAS: Record<string, (p: Pedido) => unknown> = {
  'GET /acceso/pruebas': cuentas.pruebas,
  'POST /acceso/entrar': (p) => cuentas.entrar(p.datos),
  'POST /acceso/salir': (p) => cuentas.salir(p.quien),
  'POST /acceso/registro': (p) => cuentas.registrar(p.datos),
  'POST /acceso/recuperar': (p) => cuentas.recuperar(p.datos),
  'POST /acceso/restablecer': (p) => cuentas.restablecer(p.datos),
  'POST /consulta': (p) => tramites.consultar(p.datos),

  'GET /esperas': (p) => esperas.dia(p.filtros),
  'GET /admin/esperas': esperas.precision,

  'GET /cuenta': (p) => cuentas.publica(p.quien),
  'PUT /cuenta': (p) => cuentas.editar(p.quien, p.datos),
  'PUT /cuenta/clave': (p) => cuentas.cambiarClave(p.quien, p.datos),
  'POST /cuenta/eliminar': (p) => cuentas.eliminarMia(p.quien, p.datos),
  'GET /cuenta/mensajes': (p) => cuentas.mensajes(p.quien),

  'GET /pasajero/tramites': (p) => tramites.deCuenta(p.quien),
  'POST /pasajero/tramites': (p) => tramites.guardar(p.quien, p.datos),
  'GET /pasajero/tramites/:': (p) => tramites.propio(p.quien, p.clave),
  'PUT /pasajero/tramites/:': (p) => tramites.guardar(p.quien, p.datos, p.clave),
  'DELETE /pasajero/tramites/:': (p) => tramites.eliminar(p.quien, p.clave),
  'POST /pasajero/tramites/:/corregir': (p) => tramites.corregir(p.quien, p.clave),

  'GET /control': (p) => cruces.controlesDe(p.quien),
  'GET /control/turno': (p) => cruces.turno(p.quien),
  'POST /control/identidad': (p) => cruces.identidad(p.quien, p.datos),
  'POST /control/menor': (p) => cruces.menor(p.quien, p.datos),
  'POST /control/notarial': (p) => cruces.notarial(p.quien, p.datos),
  'GET /control/tramites/:': (p) => tramites.buscar(p.clave),
  'POST /control/tramites/:': (p) => tramites.decidirCruce(p.quien, p.clave, p.datos),
  'GET /control/transitos': cruces.enInspeccion,
  'POST /control/transitos/:': (p) => cruces.cambiarTransito(p.quien, p.id, p.datos.estado),

  'GET /sag/turno': tramites.turnoSag,
  'GET /sag/declaraciones': (p) => parte(tramites.declaraciones(p.filtros.get('revisadas') === 'true'), p),
  'GET /sag/declaraciones/:': (p) => tramites.declaracion(p.clave),
  'POST /sag/declaraciones/:': (p) => tramites.decidir(p.quien, p.clave, p.datos),
  'GET /sag/alertas': (p) => parte(tramites.alertas(), p),
  'GET /sag/alertas/novedades': tramites.novedades,
  'POST /sag/alertas/:/resolver': (p) => tramites.resolverAlerta(p.quien, p.id, p.datos.accion),
  'POST /sag/alertas/:/escalar': (p) => tramites.escalarAlerta(p.quien, p.id),

  'GET /admin/resumen': resumen,
  'GET /admin/reportes': (p) => reporte(p.filtros),
  'GET /admin/infraestructura': infraestructura,
  'GET /admin/auditoria': (p) => parte(base.registros, p),
  'GET /admin/personas': (p) => parte(base.controles, p),
  'GET /admin/vehiculos': (p) => parte(tramites.enviados('VEHICULO'), p),
  'GET /admin/declaraciones': (p) => parte(tramites.enviados('SAG'), p),
  'GET /admin/alertas': (p) => parte(tramites.alertas(), p),
  'GET /admin/usuarios': (p) => parte(cuentas.usuarios(), p),
  'POST /admin/usuarios': (p) => cuentas.crear(p.quien, p.datos),
  'POST /admin/usuarios/:/activo': (p) => cuentas.activar(p.quien, p.id, p.datos.activo),
  'POST /admin/usuarios/:/eliminar': (p) => cuentas.eliminar(p.quien, p.id),
  'GET /admin/dispositivos': () => base.dispositivos,
  'POST /admin/dispositivos/:/probar': (p) => cruces.usarDispositivo(p.quien, p.id, 'probar'),
  'POST /admin/dispositivos/:/calibrar': (p) => cruces.usarDispositivo(p.quien, p.id, 'calibrar'),
  'POST /admin/dispositivos/:/reiniciar': (p) => cruces.usarDispositivo(p.quien, p.id, 'reiniciar'),
  'GET /admin/transitos': (p) => cruces.buscarTransitos(p.filtros),
  'POST /admin/transitos': (p) => cruces.registrarTransito(p.quien, p.datos),
  'GET /admin/transitos/:': (p) => cruces.detalle(p.id),
  'POST /admin/transitos/:/inspeccion': (p) => cruces.cambiarTransito(p.quien, p.id, 'INSPECCION'),
};

preparar();

export function responder(ruta: string, metodo: string, datos: unknown, token?: string) {
  const [camino, consulta] = ruta.split('?');
  const partes = camino.split('/');
  const exacta = `${metodo} ${camino}`;
  const conClave = `${metodo} ${partes.map((p, i) => (i === 3 ? ':' : p)).join('/')}`;
  const accion = RUTAS[exacta] ?? RUTAS[conClave];
  if (!accion) throw noExiste('Esa página no existe.');

  const libre = /^\/(acceso|consulta)/.test(camino);
  const quien = base.cuentas.find((c) => c.documento === limpiar(token ?? '') && c.activo);
  if (!libre && !quien) {
    cerrarSesion();
    throw invalido('Su sesión terminó. Vuelva a entrar.', 401);
  }
  const clave = decodeURIComponent(partes[3] ?? '');
  return structuredClone(accion({ quien: quien!, clave, id: Number(clave), datos, filtros: new URLSearchParams(consulta) }));
}
