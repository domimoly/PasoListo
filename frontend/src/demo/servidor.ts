import { cerrarSesion } from '../util/api';
import { base, invalido, limpiar, noExiste, type Cuenta } from './base';
import * as cruces from './cruces';
import * as cuentas from './cuentas';
import { preparar } from './datos';
import { infraestructura, reporte, resumen } from './informes';
import * as tramites from './tramites';

type Pedido = { quien: Cuenta; clave: string; id: number; datos: any; filtros: URLSearchParams };

const RUTAS: Record<string, (p: Pedido) => unknown> = {
  'GET /acceso/pruebas': cuentas.pruebas,
  'POST /acceso/entrar': (p) => cuentas.entrar(p.datos),
  'POST /acceso/salir': (p) => cuentas.salir(p.quien),
  'POST /acceso/registro': (p) => cuentas.registrar(p.datos),
  'POST /acceso/recuperar': (p) => cuentas.recuperar(p.datos),
  'POST /acceso/restablecer': (p) => cuentas.restablecer(p.datos),
  'POST /consulta': (p) => tramites.consultar(p.datos),

  'GET /cuenta': (p) => cuentas.publica(p.quien),
  'PUT /cuenta': (p) => cuentas.editar(p.quien, p.datos),
  'PUT /cuenta/clave': (p) => cuentas.cambiarClave(p.quien, p.datos),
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

  'GET /sag/declaraciones': () => tramites.enviados('SAG'),
  'POST /sag/declaraciones/:': (p) => tramites.decidir(p.quien, p.clave, p.datos),
  'GET /sag/alertas': () => base.alertas,
  'POST /sag/alertas/:/resolver': (p) => tramites.resolverAlerta(p.quien, p.id, p.datos.accion),
  'POST /sag/alertas/:/escalar': (p) => tramites.escalarAlerta(p.quien, p.id),

  'GET /admin/resumen': resumen,
  'GET /admin/reportes': (p) => reporte(p.filtros),
  'GET /admin/infraestructura': infraestructura,
  'GET /admin/auditoria': () => base.registros.slice(0, 200),
  'GET /admin/personas': () => base.controles.slice(0, 200),
  'GET /admin/vehiculos': () => tramites.enviados('VEHICULO'),
  'GET /admin/declaraciones': () => tramites.enviados('SAG'),
  'GET /admin/alertas': () => base.alertas,
  'GET /admin/usuarios': cuentas.usuarios,
  'POST /admin/usuarios': (p) => cuentas.crear(p.quien, p.datos),
  'POST /admin/usuarios/:/activo': (p) => cuentas.activar(p.quien, p.id, p.datos.activo),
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
