import { useState, type FormEvent } from 'react';
import { Baby } from 'lucide-react';
import Campo from '../Campo';
import { BOTON, FORMULARIO, Pantalla, Resultado, type Aviso } from '../Pantalla';
import { useFormulario } from '../useFormulario';
import { documentoValido, errorNacimiento, mismoDocumento, nombreValido, sinVacios } from '../validaciones';

const NOMBRE = 'Ingrese un nombre válido (mínimo 5 letras, sin números).';
const DOCUMENTO = 'Documento inválido. Use un RUT (12.345.678-5) o pasaporte (6 a 9 caracteres).';

export default function Menor({ volver }: { volver: () => void }) {
  const f = useFormulario({ menor: '', docMenor: '', nacimiento: '', adulto: '', docAdulto: '', movimiento: 'Salida del país' });
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const { menor, docMenor, nacimiento, adulto, docAdulto, movimiento } = f.datos;
    const repetido = mismoDocumento(docMenor, docAdulto);
    const correcto = f.revisar(sinVacios({
      menor: nombreValido(menor) ? '' : NOMBRE,
      docMenor: documentoValido(docMenor) ? '' : DOCUMENTO,
      nacimiento: errorNacimiento(nacimiento),
      adulto: nombreValido(adulto) ? '' : NOMBRE,
      docAdulto: !documentoValido(docAdulto) ? DOCUMENTO : repetido ? 'Es el mismo documento del menor.' : '',
    }));
    if (!correcto) return setAviso(null);
    setAviso({ ok: true, texto: `Menor registrado: ${movimiento.toLowerCase()}.`, folio: `#${String(Date.now()).slice(-7)}` });
  };

  return (
    <Pantalla titulo="Registrar Menor de Edad" bajada="Control de menores de 18 años" volver={volver}>
      <form onSubmit={enviar} onChange={() => setAviso(null)} noValidate className={FORMULARIO}>
        <Campo etiqueta="Nombre completo del menor" ejemplo="Ej: Sofía Soto Rojas" {...f.campo('menor')} />
        <div className="grid grid-cols-2 gap-2">
          <Campo etiqueta="Documento del menor" ejemplo="Ej: 23.456.789-6" {...f.campo('docMenor')} />
          <Campo etiqueta="Fecha de nacimiento" tipo="date" {...f.campo('nacimiento')} />
        </div>
        <Campo etiqueta="Nombre del acompañante adulto" ejemplo="Ej: Carlos Soto Díaz" {...f.campo('adulto')} />
        <div className="grid grid-cols-2 gap-2">
          <Campo etiqueta="Documento del adulto" ejemplo="Ej: 14.567.890-0" {...f.campo('docAdulto')} />
          <Campo etiqueta="Tipo de movimiento" opciones={['Salida del país', 'Ingreso al país']} {...f.campo('movimiento')} />
        </div>
        <button type="submit" className={BOTON}><Baby className="w-4 h-4" /> Registrar Tránsito de Menor</button>
      </form>
      <Resultado aviso={aviso} />
    </Pantalla>
  );
}
