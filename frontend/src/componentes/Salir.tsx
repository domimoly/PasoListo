import { useRef } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSesion } from '../util/sesion';
import Ventana from './Ventana';

export default function Salir({ className }: { className: string }) {
  const { salir } = useSesion();
  const ir = useNavigate();
  const caja = useRef<HTMLDialogElement>(null);

  const confirmar = () => {
    salir();
    ir('/');
  };

  return (
    <>
      <button type="button" title="Cerrar sesión" onClick={() => caja.current?.showModal()} className={className}>
        <LogOut aria-hidden className="size-5 shrink-0" /> <span className="lg:sr-only">Cerrar sesión</span>
      </button>
      <Ventana caja={caja} titulo="¿Quiere cerrar su sesión?">
        <p className="mt-3 leading-relaxed">Lo que ya guardó o envió no se pierde. Para volver a entrar necesita su documento y su contraseña.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button type="button" className="boton-borde" onClick={() => caja.current?.close()}>Cancelar</button>
          <button type="button" className="boton justify-center" onClick={confirmar}><LogOut aria-hidden className="size-5" /> Sí, salir</button>
        </div>
      </Ventana>
    </>
  );
}
