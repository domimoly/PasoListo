import { useState, type FormEvent } from 'react';
import { UserCheck } from 'lucide-react';
import Campo from '../Campo';
import { BOTON, FORMULARIO, Pantalla, Resultado, type Aviso } from '../Pantalla';
import { DOCUMENTO_CON_ALERTA } from '../datos';
import { useFormulario } from '../useFormulario';
import { mismoDocumento, nombreValido, pasaporteValido, rutValido, sinVacios } from '../validaciones';

const CEDULA = 'Cédula de Identidad';

export default function Identidad({ volver }: { volver: () => void }) {
  const f = useFormulario({ tipo: CEDULA, numero: '', nombre: '' });
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const esCedula = f.datos.tipo === CEDULA;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const { numero, nombre, tipo } = f.datos;
    const numeroValido = esCedula ? rutValido(numero) : pasaporteValido(numero);
    const correcto = f.revisar(sinVacios({
      numero: numeroValido ? '' : esCedula
        ? 'RUT inválido. Ejemplo: 12.345.678-5'
        : 'Pasaporte inválido. Debe tener entre 6 y 9 letras o números.',
      nombre: nombreValido(nombre) ? '' : 'Ingrese un nombre válido (mínimo 5 letras, sin números).',
    }));
    if (!correcto) return setAviso(null);
    setAviso(mismoDocumento(numero, DOCUMENTO_CON_ALERTA)
      ? { ok: false, texto: 'ALERTA: el documento tiene una orden de retención o está vencido.' }
      : { ok: true, texto: `Documento VIGENTE: ${nombre.trim()} (${tipo} N° ${numero.trim()}), sin alertas.` });
  };

  return (
    <Pantalla titulo="Validar Identidad" bajada="Vigencia de la cédula de identidad o el pasaporte" volver={volver}>
      <form onSubmit={enviar} onChange={() => setAviso(null)} noValidate className={FORMULARIO}>
        <Campo
          etiqueta="Tipo de documento"
          opciones={[CEDULA, 'Pasaporte']}
          valor={f.datos.tipo}
          alCambiar={(tipo) => { f.cambiar('tipo', tipo); f.cambiar('numero', ''); }}
        />
        <Campo etiqueta="Número de documento" ejemplo={esCedula ? 'Ej: 12.345.678-5' : 'Ej: AB123456'} {...f.campo('numero')} />
        <Campo etiqueta="Nombre completo del pasajero" ejemplo="Ej: Juan Pérez Rojas" {...f.campo('nombre')} />
        <button type="submit" className={BOTON}><UserCheck className="w-4 h-4" /> Verificar Documento</button>
      </form>
      <Resultado aviso={aviso} />
    </Pantalla>
  );
}
