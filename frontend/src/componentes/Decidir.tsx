import { useState, type FormEvent } from 'react';
import { pedir } from '../util/api';
import { useFormulario } from '../util/useFormulario';
import Aviso from './Aviso';

type Props<T> = { ruta: string; aprobar: string; rechazar: string; alTerminar: (resultado: T) => void };

export default function Decidir<T>({ ruta, aprobar, rechazar, alTerminar }: Props<T>) {
  const [rechazando, setRechazando] = useState(false);
  const f = useFormulario({ motivo: '' });
  const { valor, error, alCambiar } = f.campo('motivo');

  const decidir = (si: boolean) => f.enviar(
    { motivo: si || valor.trim() ? '' : 'Explique el motivo para que el pasajero sepa qué corregir.' },
    async () => alTerminar(await pedir<T>(ruta, 'POST', { aprobar: si, motivo: valor })),
  );

  if (!rechazando) {
    return (
      <div className="flex flex-col gap-3">
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className="boton min-h-14 sm:flex-1" disabled={f.enviando} onClick={() => decidir(true)}>{aprobar}</button>
          <button type="button" className="boton-borde min-h-14" onClick={() => setRechazando(true)}>{rechazar}</button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); decidir(false); }} className="flex flex-col gap-3">
      <label htmlFor="motivo" className="text-lg font-bold">¿Por qué se rechaza?</label>
      <textarea id="motivo" rows={3} maxLength={400} value={valor} aria-invalid={Boolean(error)} onChange={(e) => alCambiar(e.target.value)} className="entrada h-auto py-2" />
      {error && <span className="font-medium text-mal">{error}</span>}
      {f.aviso && !error && <Aviso>{f.aviso}</Aviso>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" className="boton min-h-14 sm:flex-1" disabled={f.enviando}>Confirmar el rechazo</button>
        <button type="button" className="boton-borde min-h-14" onClick={() => setRechazando(false)}>Cancelar</button>
      </div>
    </form>
  );
}
