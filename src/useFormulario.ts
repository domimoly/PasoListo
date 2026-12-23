import { useState } from 'react';
import type { Errores } from './validaciones';

export function useFormulario<T extends Record<string, string>>(inicial: T) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState<Errores>({});
  const [revisado, setRevisado] = useState<Record<string, boolean>>({});

  const cambiar = (nombre: keyof T, valor: string) => {
    setDatos((d) => ({ ...d, [nombre]: valor }));
    setErrores(({ [nombre as string]: _, ...resto }) => resto);
    setRevisado((r) => ({ ...r, [nombre]: false }));
  };

  const revisar = (nuevos: Errores) => {
    setErrores(nuevos);
    setRevisado(Object.fromEntries(Object.keys(datos).map((k) => [k, true])));
    return Object.keys(nuevos).length === 0;
  };

  const campo = (nombre: keyof T & string) => ({
    valor: datos[nombre],
    error: errores[nombre],
    valido: Boolean(revisado[nombre] && !errores[nombre]),
    alCambiar: (valor: string) => cambiar(nombre, valor),
  });

  return { datos, cambiar, revisar, campo };
}
