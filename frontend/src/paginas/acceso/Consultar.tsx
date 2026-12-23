import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Aviso, { Datos } from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import Estado from '../../componentes/Estado';
import type { Tramite } from '../../tipos';
import { pedir } from '../../util/api';
import { dia } from '../../util/textos';
import { useFormulario } from '../../util/useFormulario';
import { documentoValido } from '../../util/validaciones';
import Portada from './Portada';

type Consulta = Pick<Tramite, 'folio' | 'tipo' | 'estado' | 'motivo' | 'paso' | 'fecha'>;

const TIPOS = { VEHICULO: 'Vehículo', SAG: 'Declaración SAG', MENOR: 'Viaje de un menor' };

export default function Consultar() {
  const [resultado, setResultado] = useState<Consulta | null>(null);
  const f = useFormulario({ folio: '', documento: '' });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setResultado(null);
    f.enviar({
      folio: /^(VH|SAG|ME)-\d{6}$/i.test(f.datos.folio.trim()) ? '' : 'El folio empieza con VH, SAG o ME. Ejemplo: VH-482910',
      documento: documentoValido(f.datos.documento) ? '' : 'El documento no es válido. Ejemplo: 12.345.678-5',
    }, async () => setResultado(await pedir<Consulta>('/consulta', 'POST', f.datos)));
  };

  return (
    <Portada>
      <Link to="/" className="enlace self-start py-2">Volver</Link>
      <h1 className="titulo mt-3">Consultar un folio</h1>
      <form onSubmit={enviar} noValidate className="mt-7 flex flex-col gap-5">
        <Campo etiqueta="Folio del trámite" placeholder="VH-482910" {...f.campo('folio')} />
        <Campo etiqueta="Documento de quien hizo el trámite" placeholder="12.345.678-5" {...f.campo('documento')} />
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={f.enviando}>Consultar</button>
      </form>
      {resultado && (
        <section role="status" className="mt-8 border-t-3 border-tinta pt-4">
          <h2 className="text-2xl font-extrabold">{resultado.folio}</h2>
          <div className="mt-2">
            <Datos filas={[
              ['Estado', <Estado key="e" valor={resultado.estado} />],
              ['Trámite', TIPOS[resultado.tipo]],
              ['Paso', resultado.paso],
              ['Fecha del cruce', dia(resultado.fecha)],
            ]} />
          </div>
          {resultado.motivo && <p className="mt-4 leading-relaxed">{resultado.motivo}</p>}
        </section>
      )}
    </Portada>
  );
}
