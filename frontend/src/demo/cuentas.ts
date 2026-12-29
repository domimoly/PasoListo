import type { Sesion } from '../tipos';
import { anotar, ahora, base, campos, CASILLA_SAG, enviarCorreo, invalido, limpiar, noExiste, nuevoId, type Cuenta } from './base';

export const CLAVE = 'transito2026';

const PRUEBAS = [['Pasajera', '44.444.444-4'], ['Funcionaria PDI', '11.111.111-1'], ['Inspector SAG', '22.222.222-2'], ['Administradora', '33.333.333-3']];
const MAX_FALLOS = 5;
const BLOQUEO = 5 * 60_000;

const codigos = new Map<string, string>();
const fallos = new Map<string, { cantidad: number; ultimo: number }>();

const buscar = (documento: string) => base.cuentas.find((c) => c.documento === limpiar(documento));

export const publica = ({ clave, ...cuenta }: Cuenta) => cuenta;

const sesion = (c: Cuenta): Sesion => ({
  token: c.documento, nombre: c.nombre, documento: c.documento, nacionalidad: c.nacionalidad, rol: c.rol, supervisor: c.supervisor,
});

function crearCodigo(uso: string, documento: string) {
  const codigo = String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0');
  codigos.set(uso + documento, codigo);
  return codigo;
}

function usarCodigo(uso: string, documento: string, codigo: string) {
  if (codigos.get(uso + documento) !== codigo.trim()) throw campos({ codigo: 'El código no es correcto o ya venció.' });
  codigos.delete(uso + documento);
}

export const pruebas = () => PRUEBAS.map(([nombre, documento]) => ({ nombre, documento, clave: CLAVE, funcionario: nombre !== 'Pasajera' }));

type Entrada = { documento: string; clave: string; codigo: string; funcionario: boolean };

export function entrar(d: Entrada) {
  const documento = limpiar(d.documento);
  const previos = fallos.get(documento);
  if (previos && Date.now() - previos.ultimo > BLOQUEO) fallos.delete(documento);
  else if (previos && previos.cantidad >= MAX_FALLOS) throw invalido('Demasiados intentos. Espere 5 minutos y vuelva a probar.', 429);

  const cuenta = buscar(documento);
  if (cuenta?.clave !== d.clave) {
    anotar(cuenta, 'Falló al entrar', 'Contraseña o documento incorrectos', true);
    fallos.set(documento, { cantidad: (fallos.get(documento)?.cantidad ?? 0) + 1, ultimo: Date.now() });
    throw invalido('El documento o la contraseña no son correctos.', 401);
  }
  if (!cuenta.activo) throw invalido('Su cuenta está desactivada. Pida ayuda al administrador.', 403);
  if (d.funcionario === (cuenta.rol === 'TURISTA')) {
    throw invalido(d.funcionario
      ? 'Esta cuenta es de pasajero. Entre por la pestaña Pasajeros.'
      : 'Esta cuenta es de funcionario. Entre por la pestaña Funcionarios.');
  }
  if (cuenta.rol === 'ADMIN') {
    if (!d.codigo) return { pideCodigo: true, codigoDemo: crearCodigo('entrar', documento) };
    usarCodigo('entrar', documento, d.codigo);
  }
  fallos.delete(documento);
  anotar(cuenta, 'Entró al sistema');
  return { ...sesion(cuenta), pideCodigo: false, codigoDemo: null };
}

export const salir = (cuenta?: Cuenta) => cuenta && anotar(cuenta, 'Cerró su sesión');

type Registro = Pick<Cuenta, 'documento' | 'nombre' | 'correo' | 'nacionalidad' | 'nacimiento' | 'clave'> & { codigo?: string };

export function registrar(d: Registro) {
  if (buscar(d.documento)) throw campos({ documento: 'Ya existe una cuenta con este documento.' });
  const llave = `${limpiar(d.documento)} ${d.correo.trim().toLowerCase()}`;
  if (!d.codigo) return { pideCodigo: true, codigoDemo: crearCodigo('registro', llave) };
  usarCodigo('registro', llave, d.codigo);
  const cuenta: Cuenta = {
    id: nuevoId(), documento: limpiar(d.documento), nombre: d.nombre.trim(), correo: d.correo.trim(), nacionalidad: d.nacionalidad, nacimiento: d.nacimiento,
    clave: d.clave, rol: 'TURISTA', supervisor: false, activo: true, paso: null, accesoAnterior: null, creado: ahora(),
  };
  base.cuentas.push(cuenta);
  anotar(cuenta, 'Creó su cuenta');
  enviarCorreo(cuenta.documento, 'Su cuenta está lista', 'Ya puede declarar su vehículo, a los menores que viajan con usted y lo que trae para el SAG.', '/nuevo');
  return sesion(cuenta);
}

export function recuperar(d: { documento: string; correo: string }) {
  const cuenta = buscar(d.documento);
  const coincide = cuenta?.correo.toLowerCase() === d.correo.trim().toLowerCase();
  return {
    mensaje: 'Si los datos coinciden, enviamos un código de 6 dígitos a su correo.',
    codigoDemo: cuenta && coincide ? crearCodigo('clave', cuenta.documento) : null,
  };
}

function guardarClave(cuenta: Cuenta, clave: string) {
  cuenta.clave = clave;
  anotar(cuenta, 'Cambió su contraseña');
  enviarCorreo(cuenta.documento, 'Cambió su contraseña', 'Si no fue usted, recupere su cuenta desde la pantalla de entrada.');
}

export function restablecer(d: { documento: string; codigo: string; clave: string }) {
  usarCodigo('clave', limpiar(d.documento), d.codigo);
  guardarClave(buscar(d.documento)!, d.clave);
}

export function cambiarClave(cuenta: Cuenta, d: { actual: string; clave: string }) {
  if (cuenta.clave !== d.actual) throw campos({ actual: 'La contraseña actual no es correcta.' });
  guardarClave(cuenta, d.clave);
  return sesion(cuenta);
}

export function editar(cuenta: Cuenta, d: Pick<Cuenta, 'nombre' | 'correo' | 'nacionalidad' | 'clave'>) {
  if (d.correo.trim().toLowerCase() !== cuenta.correo.toLowerCase()) {
    if (cuenta.clave !== d.clave) throw campos({ clave: 'La contraseña actual no es correcta.' });
    enviarCorreo(cuenta.documento, 'Cambió su correo', `Desde ahora le escribiremos a ${d.correo.trim()}. Si no fue usted, cambie su contraseña.`);
  }
  Object.assign(cuenta, { nombre: d.nombre.trim(), correo: d.correo.trim(), nacionalidad: d.nacionalidad });
  anotar(cuenta, 'Editó su perfil');
  return publica(cuenta);
}

export const mensajes = (cuenta: Cuenta) =>
  base.correos.filter((c) => c.destino === (cuenta.rol === 'SAG' ? CASILLA_SAG : cuenta.documento)).slice(0, 50);

export const usuarios = () =>
  base.cuentas.map(publica).sort((a, b) => Number(a.rol === 'TURISTA') - Number(b.rol === 'TURISTA') || b.creado.localeCompare(a.creado));

type Funcionario = Pick<Cuenta, 'documento' | 'nombre' | 'correo' | 'rol' | 'paso' | 'supervisor'>;

export function crear(admin: Cuenta, d: Funcionario) {
  if (buscar(d.documento)) throw campos({ documento: 'Ya existe una cuenta con este documento.' });
  const cuenta: Cuenta = {
    id: nuevoId(), documento: limpiar(d.documento), nombre: d.nombre.trim(), correo: d.correo.trim(), nacionalidad: 'Chile', nacimiento: null,
    clave: String(Math.random()), rol: d.rol, supervisor: d.supervisor, activo: true, paso: d.paso, accesoAnterior: null, creado: ahora(),
  };
  base.cuentas.push(cuenta);
  anotar(admin, 'Creó una cuenta de funcionario', cuenta.nombre);
  enviarCorreo(cuenta.documento, 'Su cuenta está lista', 'Elija su contraseña en Olvidé mi contraseña, con su RUN y este correo.', '/recuperar');
  return publica(cuenta);
}

export function activar(admin: Cuenta, id: number, activo: boolean) {
  const cuenta = base.cuentas.find((c) => c.id === id);
  if (!cuenta) throw noExiste('Esa cuenta no existe.');
  if (cuenta === admin) throw invalido('No puede desactivar su propia cuenta.');
  cuenta.activo = activo;
  anotar(admin, activo ? 'Activó una cuenta' : 'Desactivó una cuenta', cuenta.nombre);
  return publica(cuenta);
}

function olvidar(cuenta: Cuenta) {
  if (cuenta.rol !== 'TURISTA') throw invalido('Las cuentas de funcionarios no se eliminan. Puede desactivarla.');
  const suyos = base.tramites.filter((t) => t.documento === cuenta.documento);
  if (suyos.some((t) => t.estado === 'PENDIENTE')) throw invalido('La cuenta tiene trámites en revisión. Se puede eliminar cuando los respondan.');
  const enviados = suyos.filter((t) => t.estado !== 'BORRADOR');
  const folios = enviados.map((t) => t.folio);
  enviados.forEach((t) => Object.assign(t, {
    documento: 'ELIMINADO', pasajero: 'Cuenta eliminada', patente: null, numeroCertificado: null, descripcion: null,
    menor: null, documentoMenor: null, nacimientoMenor: null, folioNotarial: null, notaria: null,
  }));
  base.tramites = base.tramites.filter((t) => t.documento !== cuenta.documento);
  base.correos = base.correos.filter((c) => c.destino !== cuenta.documento && !folios.some((f) => c.enlace === `/sag/declaraciones/${f}`));
  base.alertas.filter((a) => folios.includes(a.folio)).forEach((a) => { a.pasajero = 'Cuenta eliminada'; });
  base.cuentas = base.cuentas.filter((c) => c !== cuenta);
}

export function eliminarMia(cuenta: Cuenta, { clave }: { clave: string }) {
  if (cuenta.clave !== clave) throw campos({ clave: 'La contraseña actual no es correcta.' });
  olvidar(cuenta);
  anotar(cuenta, 'Eliminó su cuenta');
}

export function eliminar(admin: Cuenta, id: number) {
  const cuenta = base.cuentas.find((c) => c.id === id);
  if (!cuenta) throw noExiste('Esa cuenta no existe.');
  olvidar(cuenta);
  anotar(admin, 'Eliminó una cuenta de pasajero');
}
