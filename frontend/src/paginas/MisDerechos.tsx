import { useRef, useState, type FormEvent } from 'react';
import { Download, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';
import Aviso from '../componentes/Aviso';
import Campo from '../componentes/Campo';
import Ventana from '../componentes/Ventana';
import type { Correo, Tramite, Usuario } from '../tipos';
import { pedir } from '../util/api';
import { useSesion } from '../util/sesion';
import { useFormulario } from '../util/useFormulario';

async function descargar() {
  const [cuenta, tramites, mensajes] = await Promise.all([pedir<Usuario>('/cuenta'), pedir<Tramite[]>('/pasajero/tramites'), pedir<Correo[]>('/cuenta/mensajes')]);
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([JSON.stringify({ cuenta, tramites, mensajes }, null, 2)], { type: 'application/json' }));
  enlace.download = 'mis-datos-pasolisto.json';
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

export default function MisDerechos() {
  const { salir } = useSesion();
  const caja = useRef<HTMLDialogElement>(null);
  const [fallo, setFallo] = useState('');
  const f = useFormulario({ clave: '' });

  const eliminar = (e: FormEvent) => {
    e.preventDefault();
    f.enviar({ clave: f.datos.clave ? '' : 'Escriba su contraseña actual.' }, async () => {
      await pedir('/cuenta/eliminar', 'POST', f.datos);
      salir('Su cuenta fue eliminada.');
    });
  };

  return (
    <section className="mt-12 max-w-xl">
      <h2 className="text-2xl font-extrabold">Sus datos</h2>
      <p className="mt-3 text-lg text-gris">Puede llevarse una copia de su cuenta, sus trámites y sus últimos mensajes, o eliminarla. Vea qué se guarda en <Link to="/privacidad" className="enlace">Privacidad</Link>.</p>
      {fallo && <div className="mt-5"><Aviso>{fallo}</Aviso></div>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="boton-borde" onClick={() => descargar().then(() => setFallo(''), (e: Error) => setFallo(e.message))}><Download aria-hidden className="size-5" /> Descargar mis datos</button>
        <button type="button" className="boton-borde" onClick={() => caja.current?.showModal()}><UserX aria-hidden className="size-5" /> Eliminar mi cuenta</button>
      </div>
      <Ventana caja={caja} titulo="¿Quiere eliminar su cuenta?" alCerrar={() => f.cambiar('clave', '')}>
        <form onSubmit={eliminar} noValidate className="mt-3 flex flex-col gap-5">
          <p className="leading-relaxed">Se borran su cuenta, sus borradores y sus mensajes. No se puede deshacer.</p>
          <Campo etiqueta="Su contraseña" type="password" autoComplete="current-password" {...f.campo('clave')} />
          {f.aviso && <Aviso>{f.aviso}</Aviso>}
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="boton-borde" onClick={() => caja.current?.close()}>Cancelar</button>
            <button type="submit" className="boton justify-center" disabled={f.enviando}>Eliminar</button>
          </div>
        </form>
      </Ventana>
    </section>
  );
}
