import type { Rol, Tramite } from '../tipos';
import { pidePermiso } from './validaciones';

export const PASOS = ['Los Libertadores', 'Cardenal Samoré', 'Chacalluta'];
export const PAISES = ['Chile', 'Argentina', 'Bolivia', 'Brasil', 'Perú', 'Otro'];
export const CRUCES = ['Salida del país', 'Ingreso al país'];
export const VEHICULOS = ['Auto', 'Camioneta', 'Moto', 'Casa rodante', 'Furgón'];
export const ANIMALES = ['Perro', 'Gato', 'Ave', 'Caballo', 'Otro animal'];
export const PRODUCTOS = ['Frutas', 'Verduras', 'Carnes', 'Lácteos', 'Miel', 'Semillas o plantas', 'Madera'];

export const RESTRINGIDOS = ['Frutas', 'Carnes', 'Miel', 'Semillas o plantas', 'Ave'];
export const COMPANIAS = ['Sus dos padres', 'Uno de sus padres', 'Otro adulto', 'Viaja solo'];

export const ROLES: Record<Rol, string> = {
  TURISTA: 'Pasajero',
  PDI: 'Funcionario PDI y Aduanas',
  SAG: 'Inspector SAG',
  ADMIN: 'Administrador TI',
};

const DIA = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
const CORTA = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short' });
const HORA = new Intl.DateTimeFormat('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export const numero = (n: number, decimales = 0) =>
  n.toLocaleString('es-CL', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

const aFecha = (valor: string) => new Date(valor.length === 10 ? `${valor}T12:00:00` : valor);

export const dia = (valor: string | null) => (valor ? DIA.format(aFecha(valor)) : 'Sin fecha');
export const corta = (valor: string | null) => (valor ? CORTA.format(aFecha(valor)) : 'Sin fecha');
export const hora = (valor: string) => HORA.format(aFecha(valor));
export const momento = (valor: string) => `${CORTA.format(aFecha(valor))}, ${hora(valor)}`;

export function documento(valor: string) {
  const rut = /^(\d{1,2})(\d{3})(\d{3})-([\dK])$/.exec(valor);
  return rut ? `${rut[1]}.${rut[2]}.${rut[3]}-${rut[4]}` : valor;
}

export function nombreTramite(t: Tramite) {
  if (t.tipo === 'MENOR') return t.menor ? `Viaje de ${t.menor}` : 'Viaje de un menor';
  if (t.tipo === 'VEHICULO') return t.patente ? `Vehículo ${t.patente}` : 'Vehículo sin patente';
  if (!t.producto) return 'Declaración SAG';
  if (t.categoria === 'Animal') return t.cantidad === '1' ? t.producto : `${t.producto} (${t.cantidad || 'sin cantidad'})`;
  return `${t.producto}, ${t.cantidad || 'sin cantidad'}`;
}

type ParaDocumentos = Pick<Tramite, 'tipo' | 'categoria' | 'cruce' | 'compania'>;

export function documentosPara({ tipo, categoria, cruce, compania }: ParaDocumentos, nacionalidad: string) {
  const lista = [nacionalidad === 'Chile' ? 'Su cédula de identidad o pasaporte vigente' : 'Su pasaporte o el documento vigente de su país'];
  if (tipo === 'VEHICULO') {
    lista.push('Padrón del vehículo', 'Licencia de conducir');
    if (cruce === 'Salida del país') lista.push('Seguro para circular en el extranjero');
    lista.push('Dos copias impresas del formulario');
  } else if (tipo === 'MENOR') {
    lista.push('Cédula de identidad o pasaporte vigente del menor');
    if (pidePermiso(cruce, compania)) {
      lista.push(compania === 'Uno de sus padres' ? 'Autorización notarial del padre o la madre que no viaja' : 'Autorización notarial de sus padres');
    }
  } else if (categoria === 'Animal') {
    lista.push('Certificado sanitario del animal', 'Carné de vacunas al día');
  } else {
    lista.push('Certificado sanitario del producto', 'Boleta o etiqueta con el origen');
  }
  return lista;
}
