import { useState, type FormEvent } from 'react';
import Aviso, { Datos } from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import Titulo from '../../componentes/Titulo';
import type { Control } from '../../tipos';
import { pedir } from '../../util/api';
import { useFormulario } from '../../util/useFormulario';
import { errorFechaNotarial, folioValido, nombreValido, notariaValida } from '../../util/validaciones';
import Resultado from './Resultado';

const VACIO = { folio: '', menor: '', notaria: '', fecha: '' };

export default function Notarial() {
  const [control, setControl] = useState<Control | null>(null);
  const f = useFormulario(VACIO);
  const d = f.datos;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      folio: folioValido(d.folio) ? '' : 'El folio debe tener entre 4 y 10 números.',
      menor: nombreValido(d.menor) ? '' : 'Escriba el nombre completo, sin números.',
      notaria: notariaValida(d.notaria) ? '' : 'Escriba el nombre de la notaría.',
      fecha: errorFechaNotarial(d.fecha),
    }, async () => setControl(await pedir<Control>('/control/notarial', 'POST', d)));
  };

  if (control) {
    return (
      <div className="max-w-2xl">
        <Titulo>Permiso notarial</Titulo>
        <Resultado bien={control.aprobado} titulo={control.aprobado ? 'Permiso válido' : 'Permiso rechazado'}>
          <p className="mb-3 text-lg">{control.detalle}</p>
          <Datos filas={[['Menor', control.nombre], ['Documento', control.documento], ['Control', control.folio]]} />
        </Resultado>
        <button type="button" className="boton mt-6 min-h-14 w-full" onClick={() => { setControl(null); f.setDatos(VACIO); }}>Verificar otro</button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex max-w-2xl flex-col gap-6">
      <Titulo>Verificar permiso notarial</Titulo>
      <Campo etiqueta="Folio del documento" inputMode="numeric" placeholder="48213" {...f.campo('folio')} />
      <Campo etiqueta="Nombre completo del menor" {...f.campo('menor')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Notaría" placeholder="Notaría de Los Andes" {...f.campo('notaria')} />
        <Campo etiqueta="Fecha de firma" type="date" {...f.campo('fecha')} />
      </div>
      {f.aviso && <Aviso>{f.aviso}</Aviso>}
      <button type="submit" className="boton min-h-14" disabled={f.enviando}>Verificar</button>
    </form>
  );
}
