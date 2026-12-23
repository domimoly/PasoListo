import { useEffect, useRef, type FormEvent } from 'react';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import type { DetalleTransito } from '../../tipos';
import { pedir } from '../../util/api';
import { CRUCES, PASOS } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { nombreValido } from '../../util/validaciones';

export default function NuevoTransito({ cerrar, alCrear }: { cerrar: () => void; alCrear: (id: number) => void }) {
  const ventana = useRef<HTMLDialogElement>(null);
  const f = useFormulario({ patente: '', conductor: '', transportista: '', paso: '', cruce: '', carga: '', toneladas: '' });
  const d = f.datos;

  useEffect(() => ventana.current?.showModal(), []);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const toneladas = Number(d.toneladas.replace(',', '.'));
    f.enviar({
      patente: /^[A-Za-z0-9]{5,8}$/.test(d.patente.replace(/[\s·-]/g, '')) ? '' : 'La patente debe tener entre 5 y 8 letras o números.',
      conductor: nombreValido(d.conductor) ? '' : 'Escriba el nombre completo, sin números.',
      transportista: d.transportista.trim() ? '' : 'Escriba el transportista.',
      paso: d.paso ? '' : 'Elija el paso.',
      cruce: d.cruce ? '' : 'Elija si sale o entra al país.',
      carga: d.carga.trim() ? '' : 'Escriba la carga.',
      toneladas: toneladas > 0 && toneladas <= 45 ? '' : 'El peso debe ser de 0,1 a 45 toneladas.',
    }, async () => alCrear((await pedir<DetalleTransito>('/admin/transitos', 'POST', { ...d, sentido: d.cruce === CRUCES[1] ? 'INGRESO' : 'SALIDA', toneladas })).transito.id));
  };

  return (
    <dialog ref={ventana} onClose={cerrar} aria-labelledby="titulo-nuevo" className="m-auto w-[min(38rem,calc(100vw-2rem))] border-2 border-tinta bg-papel text-tinta backdrop:bg-black/60">
      <form onSubmit={enviar} noValidate className="flex flex-col gap-5 p-6">
        <h2 id="titulo-nuevo" className="text-3xl font-extrabold">Registrar un tránsito</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo etiqueta="Patente" placeholder="VXCK50" {...f.campo('patente')} />
          <Campo etiqueta="Paso" opciones={PASOS} {...f.campo('paso')} />
          <Campo etiqueta="Conductor" {...f.campo('conductor')} />
          <Campo etiqueta="Transportista" {...f.campo('transportista')} />
          <Campo etiqueta="Tipo de cruce" opciones={CRUCES} {...f.campo('cruce')} />
          <Campo etiqueta="Carga" {...f.campo('carga')} />
          <Campo etiqueta="Toneladas" inputMode="decimal" {...f.campo('toneladas')} />
        </div>
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <div className="flex gap-3">
          <button type="submit" className="boton flex-1" disabled={f.enviando}>Registrar</button>
          <button type="button" className="boton-borde" onClick={() => ventana.current?.close()}>Cancelar</button>
        </div>
      </form>
    </dialog>
  );
}
