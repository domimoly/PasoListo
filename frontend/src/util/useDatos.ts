import { useCallback, useEffect, useState } from 'react';
import { pedir } from './api';

export function useDatos<T>(ruta: string, cadaSegundos = 0) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState('');

  const recargar = useCallback(() => pedir<T>(ruta).then(
    (d) => { setDatos(d); setError(''); },
    (e: Error) => setError(e.message),
  ), [ruta]);

  useEffect(() => {
    let vigente = true;
    const traer = () => pedir<T>(ruta).then(
      (d) => { if (vigente) { setDatos(d); setError(''); } },
      (e: Error) => { if (vigente) setError(e.message); },
    );
    traer();
    const reloj = cadaSegundos ? setInterval(traer, cadaSegundos * 1000) : undefined;
    return () => { vigente = false; clearInterval(reloj); };
  }, [ruta, cadaSegundos]);

  return { datos, setDatos, error, recargar };
}
