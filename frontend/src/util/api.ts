import type { Sesion } from '../tipos';

const LLAVE = 'pasolisto';

export class FalloApi extends Error {
  constructor(mensaje: string, public estado: number, public campos: Record<string, string> = {}) {
    super(mensaje);
  }
}

export function leerSesion(): Sesion | null {
  const guardada = sessionStorage.getItem(LLAVE);
  return guardada ? JSON.parse(guardada) : null;
}

export function guardarSesion(sesion: Sesion | null) {
  if (sesion) sessionStorage.setItem(LLAVE, JSON.stringify(sesion));
  else sessionStorage.removeItem(LLAVE);
}

export async function pedir<T = void>(ruta: string, metodo = 'GET', datos?: unknown): Promise<T> {
  const token = leerSesion()?.token;
  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: {
        ...(datos !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: datos === undefined ? undefined : JSON.stringify(datos),
    });
  } catch {
    throw new FalloApi('No hay conexión con el servidor. Revise su internet y vuelva a intentar.', 0);
  }
  const cuerpo = await respuesta.text();
  let json;
  try {
    json = cuerpo ? JSON.parse(cuerpo) : undefined;
  } catch {
    throw new FalloApi('El servidor no está disponible. Intente de nuevo en unos minutos.', respuesta.status);
  }
  if (respuesta.ok) return json as T;
  if (respuesta.status === 401 && token) {
    guardarSesion(null);
    window.dispatchEvent(new Event('sesion-terminada'));
  }
  throw new FalloApi(json?.mensaje ?? 'El servidor no está disponible. Intente de nuevo en unos minutos.', respuesta.status, json?.campos);
}
