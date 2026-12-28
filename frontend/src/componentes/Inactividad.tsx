import { useEffect, useRef, useState } from 'react';
import { useSesion } from '../util/sesion';
import Ventana from './Ventana';

const ACTIVIDAD = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'];
const AVISO = 60;

export default function Inactividad({ minutos }: { minutos: number }) {
  const { salir } = useSesion();
  const caja = useRef<HTMLDialogElement>(null);
  const ultima = useRef(Date.now());
  const [quedan, setQuedan] = useState(AVISO);

  useEffect(() => {
    const resto = () => Math.ceil(minutos * 60 - (Date.now() - ultima.current) / 1000);
    const revisar = () => {
      if (resto() <= 0) return salir('Cerramos su sesión porque pasó un rato sin usarla.');
      if (resto() > AVISO) return;
      setQuedan(resto());
      if (!caja.current?.open) caja.current?.showModal();
    };
    // Al despertar un equipo suspendido, mover el mouse no debe revivir una sesión vencida
    const mover = () => { if (!caja.current?.open && resto() > 0) ultima.current = Date.now(); };

    ACTIVIDAD.forEach((e) => window.addEventListener(e, mover, { passive: true }));
    const reloj = setInterval(revisar, 1000);
    return () => {
      ACTIVIDAD.forEach((e) => window.removeEventListener(e, mover));
      clearInterval(reloj);
    };
  }, [minutos]);

  return (
    <Ventana caja={caja} titulo="¿Sigue ahí?" alCerrar={() => { ultima.current = Date.now(); }}>
      <p className="mt-3 leading-relaxed">
        Por seguridad cerraremos su sesión en <strong role="timer">{quedan} {quedan === 1 ? 'segundo' : 'segundos'}</strong>. Lo que no haya guardado se perderá.
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <button type="button" className="boton-borde" onClick={() => salir()}>Cerrar sesión</button>
        <button type="button" className="boton justify-center" onClick={() => caja.current?.close()}>Sigo aquí</button>
      </div>
    </Ventana>
  );
}
