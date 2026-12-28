import { useState, type FormEvent } from 'react';
import Aviso, { Datos } from '../../componentes/Aviso';
import Titulo from '../../componentes/Titulo';
import type { Control } from '../../tipos';
import { pedir } from '../../util/api';
import { documento } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { pasaporteValido, rutValido } from '../../util/validaciones';
import Resultado from './Resultado';

export default function Identidad() {
  const [pasaporte, setPasaporte] = useState(false);
  const [control, setControl] = useState<Control | null>(null);
  const f = useFormulario({ documento: '' });
  const { valor, error, alCambiar } = f.campo('documento');

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setControl(null);
    f.enviar({
      documento: (pasaporte ? pasaporteValido : rutValido)(valor) ? '' : pasaporte
        ? 'El pasaporte debe tener entre 6 y 9 letras o números.'
        : 'El RUN no es válido. Ejemplo: 12.345.678-5',
    }, async () => setControl(await pedir<Control>('/control/identidad', 'POST', { documento: valor, pasaporte })));
  };

  const otro = () => {
    setControl(null);
    f.cambiar('documento', '');
  };

  return (
    <>
      <form onSubmit={enviar} noValidate className="max-w-2xl">
        <Titulo><label htmlFor="documento">{pasaporte ? '¿Cuál es el pasaporte?' : '¿Cuál es el RUN del pasajero?'}</label></Titulo>
        <p className="mt-3 text-lg text-gris">{pasaporte ? 'Letras y números, sin espacios.' : 'Está en el frente de la cédula.'}</p>
        <input
          id="documento"
          value={valor}
          onChange={(e) => { alCambiar(e.target.value); setControl(null); }}
          aria-invalid={Boolean(error)}
          autoComplete="off"
          className="entrada mt-5 h-18 px-4 text-3xl font-semibold"
        />
        {error && <p className="mt-2 font-medium text-mal">{error}</p>}
        <button type="button" className="enlace mt-2 py-2" onClick={() => { setPasaporte(!pasaporte); otro(); }}>
          {pasaporte ? 'Presenta una cédula' : 'Presenta un pasaporte'}
        </button>
        {f.aviso && !error && <div className="mt-3"><Aviso>{f.aviso}</Aviso></div>}
        {!control && <button type="submit" className="boton mt-5 min-h-14 w-full" disabled={f.enviando}>Verificar</button>}
      </form>
      {control && (
        <div className="max-w-2xl">
          <Resultado bien={control.aprobado} titulo={control.aprobado ? 'Documento vigente' : 'No puede pasar'}>
            {!control.aprobado && <p className="mb-3 text-lg">{control.detalle} Derive a la persona al supervisor.</p>}
            <Datos filas={[['Nombre', control.nombre], ['Documento', documento(control.documento)], ['Alertas', control.aprobado ? 'Ninguna' : 'Retener'], ['Control', control.folio]]} />
          </Resultado>
          <button type="button" className="boton mt-6 min-h-14 w-full" onClick={otro}>Siguiente pasajero</button>
        </div>
      )}
    </>
  );
}
