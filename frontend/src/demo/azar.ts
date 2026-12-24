// Con la misma semilla salen siempre los mismos datos, así un enlace a un trámite sigue sirviendo al recargar
export function sembrar(semilla: number) {
  let estado = semilla;
  const decimal = () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const entero = (hasta: number) => Math.floor(decimal() * hasta);
  return {
    decimal,
    entero,
    elegir: <T>(lista: readonly T[]) => lista[entero(lista.length)],
    normal: () => Math.sqrt(-2 * Math.log(1 - decimal())) * Math.cos(2 * Math.PI * decimal()),
  };
}
