export type ColumnaExcel<T> = { titulo: string; texto: (fila: T) => string | number };

export async function bajarExcel<T extends object>(nombre: string, filas: T[], columnas: ColumnaExcel<T>[]) {
  const { default: escribir } = await import('write-excel-file/browser');
  const cabecera = columnas.map((c) => ({ value: c.titulo, fontWeight: 'bold' as const }));
  const cuerpo = filas.map((fila) => columnas.map((c) => ({ value: c.texto(fila) })));
  await escribir([cabecera, ...cuerpo], { columns: columnas.map(() => ({ width: 22 })) }).toFile(`${nombre}.xlsx`);
}
