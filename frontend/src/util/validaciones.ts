export type Errores = Record<string, string>;

const soloRut = (valor: string) => valor.replace(/[.\s-]/g, '').toUpperCase();

export function rutValido(valor: string) {
  if (!/^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/.test(valor.trim())) return false;
  const limpio = soloRut(valor);
  let suma = 0;
  let factor = 2;
  for (const digito of limpio.slice(0, -1).split('').reverse()) {
    suma += Number(digito) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  const dv = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return limpio.endsWith(dv);
}

export const mismoDocumento = (a: string, b: string) => soloRut(a) === soloRut(b);

export const pasaporteValido = (valor: string) => /^[A-Za-z0-9]{6,9}$/.test(valor.trim());

export const documentoValido = (valor: string) => rutValido(valor) || pasaporteValido(valor);

export const nombreValido = (valor: string) => /^\p{Script=Latin}[\p{Script=Latin}\p{M} '’-]{4,99}$/u.test(valor.trim());

export const notariaValida = (valor: string) => /^[\p{Script=Latin}\p{M}\d °.,&'’-]{5,80}$/u.test(valor.trim());

export const folioValido = (valor: string) => /^\d{4,10}$/.test(valor.trim());

// new Date('2010-03-15') se lee en UTC y en Chile queda el día anterior
function leerFecha(valor: string) {
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

export function edad(nacimiento: string, hoy = new Date()) {
  const fecha = leerFecha(nacimiento);
  const cumplio = new Date(hoy.getFullYear(), fecha.getMonth(), fecha.getDate()) <= hoy;
  return hoy.getFullYear() - fecha.getFullYear() - (cumplio ? 0 : 1);
}

export function errorNacimiento(valor: string, hoy = new Date()) {
  if (!valor) return 'Seleccione una fecha de nacimiento válida.';
  if (leerFecha(valor) > hoy) return 'La fecha de nacimiento no puede ser futura.';
  if (edad(valor, hoy) >= 18) return 'La persona registrada debe ser menor de 18 años.';
  return '';
}

export function errorFechaNotarial(valor: string, hoy = new Date()) {
  if (!valor) return 'Seleccione la fecha del documento.';
  const limite = new Date(hoy.getFullYear() - 10, hoy.getMonth(), hoy.getDate());
  if (leerFecha(valor) > hoy) return 'La fecha del documento no puede ser futura.';
  if (leerFecha(valor) < limite) return 'El documento es demasiado antiguo (más de 10 años).';
  return '';
}

export function errorCruce(valor: string, hoy = new Date()) {
  if (!valor) return 'Elija la fecha del cruce.';
  return leerFecha(valor) < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) ? 'La fecha del cruce ya pasó.' : '';
}

export const pidePermiso = (cruce: string | null, compania: string | null) =>
  cruce === 'Salida del país' && Boolean(compania) && compania !== 'Sus dos padres';

export function patenteValida(pais: string, valor: string) {
  const patente = valor.replace(/[\s·-]/g, '').toUpperCase();
  if (pais === 'Chile') return /^([BCDFGHJKLPRSTVWXYZ]{4}\d{2}|[A-Z]{2}\d{4})$/.test(patente);
  if (pais === 'Argentina') return /^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/.test(patente);
  return /^[A-Z0-9]{5,8}$/.test(patente);
}

export function sinVacios(errores: Errores): Errores {
  return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje));
}
