import { useState, type FormEvent } from 'react';
import { FileCheck } from 'lucide-react';
import Campo from '../Campo';
import { BOTON, FORMULARIO, Pantalla, Resultado, type Aviso } from '../Pantalla';
import { FOLIO_RECHAZADO } from '../datos';
import { useFormulario } from '../useFormulario';
import { errorFechaNotarial, folioValido, nombreValido, notariaValida, sinVacios } from '../validaciones';

export default function Notarial({ volver }: { volver: () => void }) {
  const f = useFormulario({ folio: '', menor: '', notaria: '', fecha: '' });
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const { folio, menor, notaria, fecha } = f.datos;
    const correcto = f.revisar(sinVacios({
      folio: folioValido(folio) ? '' : 'El folio debe contener entre 4 y 10 dígitos numéricos.',
      menor: nombreValido(menor) ? '' : 'Ingrese un nombre válido (mínimo 5 letras, sin números).',
      notaria: notariaValida(notaria) ? '' : 'Ingrese un nombre de notario o notaría válido.',
      fecha: errorFechaNotarial(fecha),
    }));
    if (!correcto) return setAviso(null);
    setAviso(folio.trim() === FOLIO_RECHAZADO
      ? { ok: false, texto: 'Autorización RECHAZADA: el folio no figura en el registro.' }
      : { ok: true, texto: 'Autorización VÁLIDA: documento notarial verificado.' });
  };

  return (
    <Pantalla titulo="Verificar Documento Notarial" bajada="Autorizaciones de viaje de menores" volver={volver}>
      <form onSubmit={enviar} onChange={() => setAviso(null)} noValidate className={FORMULARIO}>
        <Campo etiqueta="Número de escritura o folio" ejemplo="Ej: 12345" {...f.campo('folio')} />
        <Campo etiqueta="Nombre del menor" ejemplo="Ej: Sofía Soto Rojas" {...f.campo('menor')} />
        <Campo etiqueta="Nombre del notario o la notaría" ejemplo="Ej: Notaría N° 12" {...f.campo('notaria')} />
        <Campo etiqueta="Fecha de firma" tipo="date" {...f.campo('fecha')} />
        <button type="submit" className={BOTON}><FileCheck className="w-4 h-4" /> Verificar Autorización</button>
      </form>
      <Resultado aviso={aviso} />
    </Pantalla>
  );
}
