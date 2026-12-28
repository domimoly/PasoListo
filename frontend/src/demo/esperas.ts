import type { Precision, Transito } from '../tipos';
import { PASOS } from '../util/textos';
import { aTexto, base, enDias } from './base';

const DIAS = 60;
const DIAS_PRUEBA = 7;
const PESO = 10;
const MIN_CRUCES = 5;

const finde = (fecha: string) => [0, 6].includes(new Date(`${fecha.slice(0, 10)}T12:00`).getDay());
const promediar = (lista: number[]) => (lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : 0);
const redondear = (n: number) => Math.round(n * 10) / 10;

const cruces = (paso: string, desde: string, hasta: string) =>
  base.transitos.map((d) => d.transito).filter((t) => t.paso === paso && t.minutos !== null && t.fecha >= desde && t.fecha < hasta);

function modelo(lista: Transito[]) {
  const promedio = promediar(lista.map((t) => t.minutos!));
  const celda = (fecha: string, hora: number) => lista.filter((t) => finde(t.fecha) === finde(fecha) && Number(t.fecha.slice(11, 13)) === hora).map((t) => t.minutos!);
  const estimar = (fecha: string, hora: number) => {
    const suyos = celda(fecha, hora);
    return (suyos.reduce((a, b) => a + b, 0) + PESO * promedio) / (suyos.length + PESO);
  };
  return { promedio, celda, estimar };
}

export function dia(filtros: URLSearchParams) {
  const paso = filtros.get('paso')!;
  const fecha = filtros.get('fecha')!;
  const { celda, estimar } = modelo(cruces(paso, aTexto(enDias(-DIAS)), aTexto(new Date())));
  const horas = Array.from({ length: 24 }, (_, hora) => hora).filter((hora) => celda(fecha, hora).length >= MIN_CRUCES);
  return { paso, fecha, horas: horas.map((hora) => ({ hora, minutos: Math.round(estimar(fecha, hora)) })) };
}

export function precision(): Precision[] {
  const corte = aTexto(enDias(-DIAS_PRUEBA)).slice(0, 10);
  return PASOS.map((paso) => {
    const { promedio, estimar } = modelo(cruces(paso, '', corte));
    const reales = cruces(paso, corte, aTexto(new Date()));
    return {
      paso, cruces: reales.length,
      error: redondear(promediar(reales.map((t) => Math.abs(t.minutos! - estimar(t.fecha, Number(t.fecha.slice(11, 13))))))),
      errorPromedio: redondear(promediar(reales.map((t) => Math.abs(t.minutos! - promedio)))),
    };
  });
}
