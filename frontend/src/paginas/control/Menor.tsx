import { useState, type FormEvent } from 'react';
import Aviso, { Datos } from '../../componentes/Aviso';
import Campo, { Opciones } from '../../componentes/Campo';
import Titulo from '../../componentes/Titulo';
import type { Control } from '../../tipos';
import { pedir } from '../../util/api';
import { COMPANIAS, CRUCES, documento } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { documentoValido, errorNacimiento, folioValido, mismoDocumento, nombreValido, pidePermiso } from '../../util/validaciones';
import Resultado from './Resultado';

const VACIO = { nombre: '', documento: '', nacimiento: '', adulto: '', documentoAdulto: '', movimiento: CRUCES[0], compania: '', folioNotarial: '' };
const NOMBRE = 'Escriba el nombre completo, sin números.';
const DOCUMENTO = 'Use un RUN como 12.345.678-5 o un pasaporte.';

export default function Menor() {
  const [control, setControl] = useState<Control | null>(null);
  const f = useFormulario(VACIO);
  const d = f.datos;
  const permiso = pidePermiso(d.movimiento, d.compania);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      nombre: nombreValido(d.nombre) ? '' : NOMBRE,
      documento: documentoValido(d.documento) ? '' : DOCUMENTO,
      nacimiento: errorNacimiento(d.nacimiento),
      adulto: nombreValido(d.adulto) ? '' : NOMBRE,
      compania: d.compania ? '' : 'Elija con quién viaja.',
      folioNotarial: !permiso || folioValido(d.folioNotarial) ? '' : 'El folio debe tener entre 4 y 10 números.',
      documentoAdulto: !documentoValido(d.documentoAdulto) ? DOCUMENTO : mismoDocumento(d.documento, d.documentoAdulto) ? 'Es el mismo documento del menor.' : '',
    }, async () => setControl(await pedir<Control>('/control/menor', 'POST', d)));
  };

  if (control) {
    return (
      <div className="max-w-2xl">
        <Titulo>Registro de menores</Titulo>
        <Resultado bien={control.aprobado} titulo={control.aprobado ? 'Menor registrado' : 'No puede pasar'}>
          <p className="mb-3 text-lg">{control.detalle}</p>
          <Datos filas={[['Menor', control.nombre], ['Documento', documento(control.documento)], ['Movimiento', control.movimiento], ['Control', control.folio]]} />
        </Resultado>
        <button type="button" className="boton mt-6 min-h-14 w-full" onClick={() => { setControl(null); f.setDatos(VACIO); }}>Registrar a otro</button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex max-w-2xl flex-col gap-6">
      <Titulo>Registrar a un menor</Titulo>
      <Campo etiqueta="Nombre completo del menor" {...f.campo('nombre')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="Documento del menor" placeholder="23.456.789-6" {...f.campo('documento')} />
        <Campo etiqueta="Fecha de nacimiento" type="date" {...f.campo('nacimiento')} />
        <Campo etiqueta="Adulto que lo acompaña" {...f.campo('adulto')} />
        <Campo etiqueta="Documento del adulto" placeholder="12.345.678-5" {...f.campo('documentoAdulto')} />
      </div>
      <Opciones etiqueta="Movimiento" opciones={CRUCES} {...f.campo('movimiento')} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="¿Con quién viaja?" opciones={COMPANIAS} {...f.campo('compania')} />
        {permiso && <Campo etiqueta="Folio del permiso notarial" inputMode="numeric" maxLength={10} placeholder="48213" {...f.campo('folioNotarial')} />}
      </div>
      {f.aviso && <Aviso>{f.aviso}</Aviso>}
      <button type="submit" className="boton min-h-14" disabled={f.enviando}>Registrar</button>
    </form>
  );
}
