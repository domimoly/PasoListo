import { useCallback, useEffect, useState } from 'react';
import { pedir } from './api';

export const PARTE = 100;

export function usePartes<T>(ruta: string, id: (fila: T) => string | number) {
  const [datos, setDatos] = useState<T[] | null>(null);
  const [error, setError] = useState('');
  const [partes, setPartes] = useState(1);
  const [hayMas, setHayMas] = useState(false);

  const traer = useCallback(async (cuantas: number) => {
    const direccion = (n: number) => (n ? `${ruta}${ruta.includes('?') ? '&' : '?'}pagina=${n}` : ruta);
    try {
      const listas = await Promise.all(Array.from({ length: cuantas }, (_, n) => pedir<T[]>(direccion(n))));
      setDatos([...new Map(listas.flat().map((fila) => [id(fila), fila])).values()]);
      setHayMas(listas[cuantas - 1].length === PARTE);
      setPartes(cuantas);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [ruta]);

  useEffect(() => { traer(1); }, [traer]);

  return { datos, setDatos, error, hayMas, recargar: () => traer(partes), cargarMas: () => traer(partes + 1) };
}
