import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Tramite } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { useFormulario } from '../../util/useFormulario';
import type { Errores } from '../../util/validaciones';

export function useTramite<T extends Record<string, string>>(
  tipo: Tramite['tipo'],
  inicial: T,
  preparar: (datos: T) => object,
) {
  const { folio } = useParams();
  const ir = useNavigate();
  const sesion = useSesion().sesion!;
  const f = useFormulario(inicial);
  const [fallo, setFallo] = useState('');
  const { setDatos } = f;

  useEffect(() => {
    if (!folio) return;
    pedir<Tramite>(`/pasajero/tramites/${folio}`).then((t) => {
      if (t.estado !== 'BORRADOR') return ir(`/tramites/${folio}`, { replace: true });
      const guardado = t as unknown as Record<string, unknown>;
      setDatos((d) => Object.fromEntries(Object.keys(d).map((k) => {
        const valor = guardado[k];
        return [k, valor === true ? 'Sí' : valor === false ? 'No' : String(valor ?? '')];
      })) as T);
    }, (e: Error) => setFallo(e.message));
  }, [folio, ir, setDatos]);

  const guardar = (borrador: boolean, revision: Errores = {}) => f.enviar(borrador ? {} : revision, async () => {
    const cuerpo = { ...f.datos, ...preparar(f.datos), fecha: f.datos.fecha || null, tipo, borrador };
    const t = await pedir<Tramite>(`/pasajero/tramites${folio ? `/${folio}` : ''}`, folio ? 'PUT' : 'POST', cuerpo);
    ir(borrador ? '/tramites' : `/tramites/${t.folio}`);
  });

  return { ...f, guardar, fallo, sesion };
}
