import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import { pedir } from '../../util/api';
import { useFormulario } from '../../util/useFormulario';
import { documentoValido } from '../../util/validaciones';
import Portada from './Portada';

type Respuesta = { mensaje: string; codigoDemo: string | null };

export default function Recuperar() {
  const [enviado, setEnviado] = useState<Respuesta | null>(null);
  const [listo, setListo] = useState(false);
  const f = useFormulario({ documento: '', correo: '', codigo: '', clave: '', repetida: '' });

  const pedirCodigo = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      documento: documentoValido(f.datos.documento) ? '' : 'El documento no es válido. Ejemplo: 12.345.678-5',
      correo: f.datos.correo ? '' : 'Escriba el correo de su cuenta.',
    }, async () => setEnviado(await pedir<Respuesta>('/acceso/recuperar', 'POST', f.datos)));
  };

  const cambiar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      codigo: /^\d{6}$/.test(f.datos.codigo) ? '' : 'El código tiene 6 dígitos.',
      clave: f.datos.clave.length >= 8 ? '' : 'La contraseña debe tener al menos 8 caracteres.',
      repetida: f.datos.clave === f.datos.repetida ? '' : 'Las contraseñas no son iguales.',
    }, async () => {
      await pedir('/acceso/restablecer', 'POST', f.datos);
      setListo(true);
    });
  };

  if (listo) {
    return (
      <Portada>
        <h1 className="titulo">Contraseña cambiada</h1>
        <p className="mt-4 text-lg text-gris">Ya puede entrar con su contraseña nueva.</p>
        <Link to="/" className="boton mt-7 min-h-14">Entrar <ArrowRight aria-hidden className="size-5" /></Link>
      </Portada>
    );
  }

  return (
    <Portada>
      <Link to="/" className="enlace self-start py-2">Volver</Link>
      <h1 className="titulo mt-3">Recuperar contraseña</h1>
      {!enviado ? (
        <form onSubmit={pedirCodigo} noValidate className="mt-7 flex flex-col gap-5">
          <Campo etiqueta="RUN o pasaporte" placeholder="12.345.678-5" {...f.campo('documento')} />
          <Campo etiqueta="Correo de su cuenta" type="email" {...f.campo('correo')} />
          {f.aviso && <Aviso>{f.aviso}</Aviso>}
          <button type="submit" className="boton min-h-14" disabled={f.enviando}>Enviar código <ArrowRight aria-hidden className="size-5" /></button>
        </form>
      ) : (
        <form onSubmit={cambiar} noValidate className="mt-7 flex flex-col gap-5">
          <p className="text-lg text-gris">{enviado.mensaje}</p>
          {enviado.codigoDemo && <Aviso tono="azul">Correo de prueba: su código es <strong>{enviado.codigoDemo}</strong></Aviso>}
          <Campo etiqueta="Código de 6 dígitos" inputMode="numeric" maxLength={6} {...f.campo('codigo')} />
          <Campo etiqueta="Contraseña nueva" type="password" ayuda="Mínimo 8 caracteres" {...f.campo('clave')} />
          <Campo etiqueta="Repita la contraseña" type="password" {...f.campo('repetida')} />
          {f.aviso && <Aviso>{f.aviso}</Aviso>}
          <button type="submit" className="boton min-h-14" disabled={f.enviando}>Cambiar contraseña <ArrowRight aria-hidden className="size-5" /></button>
        </form>
      )}
    </Portada>
  );
}
