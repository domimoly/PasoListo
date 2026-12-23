import { useState } from 'react';
import { FalloApi } from './api';
import { sinVacios, type Errores } from './validaciones';

export function useFormulario<T extends Record<string, string>>(inicial: T) {
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState<Errores>({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (nombre: keyof T, valor: string) => {
    setDatos((d) => ({ ...d, [nombre]: valor }));
    setErrores(({ [nombre as string]: _, ...resto }) => resto);
    setAviso('');
  };

  const enviar = async (revision: Errores, accion: () => Promise<void>) => {
    const problemas = sinVacios(revision);
    setErrores(problemas);
    setAviso('');
    if (Object.keys(problemas).length) return;
    setEnviando(true);
    try {
      await accion();
    } catch (e) {
      const fallo = e as FalloApi;
      setErrores(fallo.campos ?? {});
      setAviso(fallo.message);
    } finally {
      setEnviando(false);
    }
  };

  const campo = (nombre: keyof T & string) => ({
    valor: datos[nombre],
    error: errores[nombre],
    alCambiar: (valor: string) => cambiar(nombre, valor),
  });

  return { datos, setDatos, cambiar, enviar, campo, aviso, enviando };
}
