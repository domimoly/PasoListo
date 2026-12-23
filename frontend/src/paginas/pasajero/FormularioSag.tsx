import { Apple, PawPrint } from 'lucide-react';
import Aviso from '../../componentes/Aviso';
import Campo, { Opciones } from '../../componentes/Campo';
import { ANIMALES, documentosPara, PAISES, PASOS, PRODUCTOS, RESTRINGIDOS } from '../../util/textos';
import { errorCruce } from '../../util/validaciones';
import Formulario from './Formulario';
import { useTramite } from './useTramite';

const VACIO = {
  categoria: 'Animal', producto: '', cantidad: '', descripcion: '', certificado: '', numeroCertificado: '', paisOrigen: '', paso: '', fecha: '',
};

export default function FormularioSag() {
  const f = useTramite('SAG', VACIO, (d) => ({ certificado: d.certificado === 'Sí' }));
  const d = f.datos;
  const animal = d.categoria === 'Animal';

  const revisar = () => ({
    producto: d.producto ? '' : 'Elija qué va a declarar.',
    cantidad: animal ? (/^([1-9]|1\d|20)$/.test(d.cantidad.trim()) ? '' : 'Escriba un número entre 1 y 20.') : d.cantidad.trim() ? '' : 'Escriba la cantidad. Ejemplo: 2 kg',
    descripcion: animal || d.descripcion.trim().length >= 10 ? '' : 'Describa el producto con 10 letras o más.',
    certificado: d.certificado ? '' : 'Responda si tiene el certificado.',
    numeroCertificado: d.certificado !== 'Sí' || /^[A-Za-z0-9-]{5,30}$/.test(d.numeroCertificado.trim()) ? '' : 'El número de certificado tiene al menos 5 letras o números.',
    paisOrigen: d.paisOrigen ? '' : 'Elija el país de origen.',
    paso: d.paso ? '' : 'Elija el paso fronterizo.',
    fecha: errorCruce(d.fecha),
  });

  return (
    <Formulario
      icono={d.categoria === 'Producto' ? Apple : PawPrint}
      titulo="Declaración para el SAG"
      documentos={documentosPara({ tipo: 'SAG', categoria: d.categoria, cruce: null, compania: null }, f.sesion.nacionalidad)}
      aviso={f.aviso || f.fallo}
      enviando={f.enviando}
      enviar={() => f.guardar(false, revisar())}
      guardar={() => f.guardar(true)}
    >
      <Opciones etiqueta="¿Qué lleva?" opciones={['Animal', 'Producto']} valor={d.categoria} alCambiar={(v) => { f.cambiar('categoria', v); f.cambiar('producto', ''); }} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta={animal ? 'Animal' : 'Producto'} opciones={animal ? ANIMALES : PRODUCTOS} {...f.campo('producto')} />
        <Campo etiqueta="Cantidad" maxLength={40} placeholder={animal ? '1' : '2 kg'} {...f.campo('cantidad')} />
      </div>
      {!animal && <Campo etiqueta="Descripción" maxLength={200} placeholder="Duraznos frescos en una bolsa" {...f.campo('descripcion')} />}
      {RESTRINGIDOS.includes(d.producto) && <Aviso tono="azul">El SAG no deja entrar esto sin un certificado. Si no lo declara, puede recibir una multa.</Aviso>}
      <Opciones etiqueta="¿Tiene certificado sanitario?" opciones={['Sí', 'No']} {...f.campo('certificado')} />
      {d.certificado === 'Sí' && <Campo etiqueta="Número del certificado" maxLength={30} placeholder="CZE-48213" {...f.campo('numeroCertificado')} />}
      {d.certificado === 'No' && <Aviso tono="azul">Sin certificado, un inspector del SAG lo revisará en el paso y puede retenerlo.</Aviso>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo etiqueta="País de origen" opciones={PAISES} {...f.campo('paisOrigen')} />
        <Campo etiqueta="Paso fronterizo" opciones={PASOS} {...f.campo('paso')} />
        <Campo etiqueta="Fecha de llegada" type="date" {...f.campo('fecha')} />
      </div>
    </Formulario>
  );
}
