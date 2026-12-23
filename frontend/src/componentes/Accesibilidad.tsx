import { useEffect, useRef, useState } from 'react';
import { PersonStanding, RotateCcw, Save, Volume2, VolumeX } from 'lucide-react';
import Ventana from './Ventana';

type Ajustes = { texto: number; contraste: boolean; lectura: boolean };

const LLAVE = 'accesibilidad';
const NORMAL: Ajustes = { texto: 0, contraste: false, lectura: false };

function leer(): Ajustes {
  try {
    return { ...NORMAL, ...JSON.parse(localStorage.getItem(LLAVE) ?? '{}') };
  } catch {
    return NORMAL;
  }
}

export function aplicarAjustes(a = leer()) {
  const raiz = document.documentElement.classList;
  raiz.toggle('texto-1', a.texto === 1);
  raiz.toggle('texto-2', a.texto === 2);
  raiz.toggle('contraste', a.contraste);
  raiz.toggle('lectura', a.lectura);
}

export default function Accesibilidad({ className = '', flotante = false }: { className?: string; flotante?: boolean }) {
  const [ajustes, setAjustes] = useState(leer);
  const [leyendo, setLeyendo] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const caja = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mensaje) return;
    const reloj = setTimeout(() => setMensaje(''), 3500);
    return () => clearTimeout(reloj);
  }, [mensaje]);

  const abrir = () => {
    setAjustes(leer());
    setMensaje('');
    caja.current?.showModal();
  };

  const probar = (a: Ajustes) => {
    setAjustes(a);
    aplicarAjustes(a);
  };

  const guardar = (a: Ajustes, aviso: string) => {
    localStorage.setItem(LLAVE, JSON.stringify(a));
    probar(a);
    setMensaje(aviso);
    caja.current?.close();
  };

  const escuchar = () => {
    const voz = window.speechSynthesis;
    voz.cancel();
    if (leyendo) return setLeyendo(false);
    const lectura = new SpeechSynthesisUtterance(document.querySelector('main')?.innerText ?? '');
    lectura.lang = 'es-CL';
    lectura.onend = () => setLeyendo(false);
    voz.speak(lectura);
    setLeyendo(true);
  };

  const casilla = (nombre: 'contraste' | 'lectura', titulo: string, detalle: string) => (
    <label className="flex cursor-pointer gap-3.5 border-b border-linea py-3.5">
      <input
        type="checkbox"
        checked={ajustes[nombre]}
        onChange={(e) => probar({ ...ajustes, [nombre]: e.target.checked })}
        className="size-6 shrink-0 accent-rojo"
      />
      <span><strong className="block">{titulo}</strong><span className="text-gris">{detalle}</span></span>
    </label>
  );

  const Voz = leyendo ? VolumeX : Volume2;
  return (
    <>
      <button
        type="button"
        title={flotante ? 'Accesibilidad' : undefined}
        onClick={abrir}
        className={flotante
          ? 'no-imprimir fixed right-6 bottom-6 z-10 hidden size-14 place-items-center border-2 border-papel bg-tinta text-papel hover:brightness-125 lg:grid'
          : `flex min-h-11 items-center gap-2 lg:hidden ${className}`}
      >
        <PersonStanding aria-hidden className={flotante ? 'size-8' : 'size-5'} /> <span className={flotante ? 'sr-only' : ''}>Accesibilidad</span>
      </button>
      {mensaje && (
        <p role="status" className="fixed inset-x-6 bottom-6 z-20 border-2 border-tinta bg-campo px-4 py-3 font-semibold whitespace-normal text-tinta lg:right-24 lg:left-auto">{mensaje}</p>
      )}
      <Ventana caja={caja} titulo="¿Cómo quiere ver la página?" alCerrar={() => aplicarAjustes()}>
        <fieldset className="mt-4">
          <legend className="mb-2 font-bold">Tamaño del texto</legend>
          <div className="grid grid-cols-3 gap-2">
            {['Normal', 'Grande', 'Muy grande'].map((nombre, i) => (
              <button
                key={nombre}
                type="button"
                aria-pressed={ajustes.texto === i}
                onClick={() => probar({ ...ajustes, texto: i })}
                className="min-h-14 border-2 border-tinta bg-campo px-1 leading-tight font-semibold aria-pressed:bg-tinta aria-pressed:text-papel"
              >
                {nombre}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-3">
          {casilla('contraste', 'Más contraste', 'Fondo negro y letras blancas')}
          {casilla('lectura', 'Lectura más fácil', 'Más espacio entre letras y enlaces marcados')}
        </div>
        {'speechSynthesis' in window && (
          <button type="button" className="boton-borde mt-5 w-full" onClick={escuchar}><Voz aria-hidden className="size-5" /> {leyendo ? 'Detener la lectura' : 'Escuchar esta página'}</button>
        )}
        <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(10rem,100%),1fr))] gap-2">
          <button type="button" className="boton-borde" onClick={() => guardar(NORMAL, 'La página volvió a su vista normal.')}><RotateCcw aria-hidden className="size-5" /> Restablecer</button>
          <button type="button" className="boton justify-center" onClick={() => guardar(ajustes, 'Guardamos sus cambios.')}><Save aria-hidden className="size-5" /> Guardar</button>
        </div>
      </Ventana>
    </>
  );
}
