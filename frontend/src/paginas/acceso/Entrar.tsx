import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Aviso from '../../componentes/Aviso';
import Campo from '../../componentes/Campo';
import type { Sesion } from '../../tipos';
import { pedir } from '../../util/api';
import { useSesion } from '../../util/sesion';
import { useDatos } from '../../util/useDatos';
import { useFormulario } from '../../util/useFormulario';
import { documentoValido } from '../../util/validaciones';
import Portada from './Portada';

type Respuesta = Sesion & { pideCodigo: boolean; codigoDemo: string | null };

type Prueba = { nombre: string; documento: string; clave: string; funcionario: boolean };

export default function Entrar({ funcionario = false }: { funcionario?: boolean }) {
  const { entrar } = useSesion();
  const ir = useNavigate();
  const { datos: pruebas } = useDatos<Prueba[]>('/acceso/pruebas');
  const [pideCodigo, setPideCodigo] = useState(false);
  const [codigoDemo, setCodigoDemo] = useState<string | null>(null);
  const f = useFormulario({ documento: '', clave: '', codigo: '' });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({
      documento: documentoValido(f.datos.documento) ? '' : 'El documento no es válido. Ejemplo: 12.345.678-5',
      clave: f.datos.clave ? '' : 'Escriba su contraseña.',
      codigo: pideCodigo && !f.datos.codigo ? 'Escriba el código de 6 dígitos.' : '',
    }, async () => {
      const r = await pedir<Respuesta>('/acceso/entrar', 'POST', { ...f.datos, funcionario });
      if (!r.pideCodigo) return entrar(r);
      setPideCodigo(true);
      setCodigoDemo(r.codigoDemo);
    });
  };

  const cambiarPestana = (valor: boolean) => {
    ir(valor ? '/funcionarios' : '/');
    setPideCodigo(false);
    f.setDatos({ documento: '', clave: '', codigo: '' });
  };

  if (pideCodigo) {
    return (
      <Portada>
        <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
          <h1 className="titulo">Confirme que es usted</h1>
          <p className="text-lg text-gris">Las cuentas de administrador piden un código además de la contraseña. Lo enviamos a su correo.</p>
          {codigoDemo && <Aviso tono="azul">Correo de prueba: su código es <strong>{codigoDemo}</strong></Aviso>}
          <Campo etiqueta="Código de 6 dígitos" inputMode="numeric" autoComplete="one-time-code" maxLength={6} {...f.campo('codigo')} />
          {f.aviso && <Aviso>{f.aviso}</Aviso>}
          <button type="submit" className="boton min-h-14" disabled={f.enviando}>Entrar <ArrowRight aria-hidden className="size-5" /></button>
          <button type="button" className="enlace self-start py-2" onClick={() => cambiarPestana(true)}>Volver</button>
        </form>
      </Portada>
    );
  }

  return (
    <Portada>
      <h1 className="titulo">Entrar</h1>
      <div role="group" aria-label="Tipo de cuenta" className="mt-7 flex gap-7 border-b border-tinta">
        {[false, true].map((valor) => (
          <button
            key={String(valor)}
            type="button"
            aria-pressed={funcionario === valor}
            onClick={() => cambiarPestana(valor)}
            className="border-b-3 border-transparent py-3 text-lg text-gris aria-pressed:border-rojo aria-pressed:font-bold aria-pressed:text-tinta"
          >
            {valor ? 'Funcionarios' : 'Pasajeros'}
          </button>
        ))}
      </div>
      <form onSubmit={enviar} noValidate className="mt-6 flex flex-col gap-5">
        <Campo etiqueta="RUN o pasaporte" placeholder="12.345.678-5" autoComplete="username" {...f.campo('documento')} />
        <Campo etiqueta="Contraseña" type="password" autoComplete="current-password" {...f.campo('clave')} />
        {f.aviso && <Aviso>{f.aviso}</Aviso>}
        <button type="submit" className="boton min-h-14" disabled={f.enviando}>Entrar <ArrowRight aria-hidden className="size-5" /></button>
      </form>
      <div className="mt-3 flex flex-wrap gap-x-6">
        <Link to="/recuperar" className="enlace py-2">Olvidé mi contraseña</Link>
        {!funcionario && <Link to="/crear-cuenta" className="enlace py-2">Crear una cuenta</Link>}
        {!funcionario && <Link to="/consultar" className="enlace py-2">Consultar un folio</Link>}
        <Link to="/ayuda" className="enlace py-2">Ayuda</Link>
      </div>
      {Boolean(pruebas?.length) && (
        <section className="mt-8 border-t border-linea pt-4">
          <h2 className="font-bold">Cuentas de prueba</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {pruebas!.map((p) => (
              <button
                key={p.nombre}
                type="button"
                onClick={() => { cambiarPestana(p.funcionario); f.setDatos({ documento: p.documento, clave: p.clave, codigo: '' }); }}
                className="min-h-11 border border-tinta bg-campo px-3 text-left hover:bg-fondo"
              >
                {p.nombre}
              </button>
            ))}
          </div>
        </section>
      )}
    </Portada>
  );
}
