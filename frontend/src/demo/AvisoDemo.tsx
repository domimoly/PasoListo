import { useEffect, useRef } from 'react';
import Ventana from '../componentes/Ventana';

const LLAVE = 'pasolisto-demo';

export default function AvisoDemo() {
  const caja = useRef<HTMLDialogElement>(null);
  const listo = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(LLAVE)) return;
    caja.current?.showModal();
    listo.current?.focus();
  }, []);

  return (
    <Ventana caja={caja} titulo="Esta es una versión de demostración" alCerrar={() => sessionStorage.setItem(LLAVE, 'visto')}>
      <p className="mt-3 leading-relaxed">Los trámites, los cruces y el estado de los servicios son inventados. Lo que escriba queda solo en esta pestaña y se borra al recargar la página.</p>
      <p className="mt-3 leading-relaxed">Para entrar, use una de las cuentas de prueba. Puede enviar un trámite como pasajera y después revisarlo como funcionaria o inspector.</p>
      <button ref={listo} type="button" className="boton mt-5 w-full" onClick={() => caja.current?.close()}>Entendido</button>
    </Ventana>
  );
}
