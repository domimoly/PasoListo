import { useEffect, useRef, useState } from 'react';
import { PersonStanding, X } from 'lucide-react';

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

export default function Accesibilidad({ className = '' }: { className?: string }) {
  const [ajustes, setAjustes] = useState(leer);
  const [leyendo, setLeyendo] = useState(false);
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    aplicarAjustes(ajustes);
    localStorage.setItem(LLAVE, JSON.stringify(ajustes));
  }, [ajustes]);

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
        onChange={(e) => setAjustes({ ...ajustes, [nombre]: e.target.checked })}
        className="size-6 shrink-0 accent-rojo"
      />
      <span><strong className="block">{titulo}</strong><span className="text-gris">{detalle}</span></span>
    </label>
  );

  return (
    <>
      <button type="button" onClick={() => ventana.current?.showModal()} className={`flex min-h-11 items-center gap-2 ${className}`}>
        <PersonStanding aria-hidden className="size-5" /> Accesibilidad
      </button>
      <dialog
        ref={ventana}
        aria-labelledby="titulo-accesibilidad"
        onClick={(e) => e.target === ventana.current && ventana.current.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] border-2 border-tinta bg-papel text-tinta backdrop:bg-black/60"
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h2 id="titulo-accesibilidad" className="text-2xl font-extrabold">¿Cómo quiere ver la página?</h2>
            <button type="button" aria-label="Cerrar" onClick={() => ventana.current?.close()} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center">
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <fieldset className="mt-4">
            <legend className="mb-2 font-bold">Tamaño del texto</legend>
            <div className="grid grid-cols-3 gap-2">
              {['Normal', 'Grande', 'Muy grande'].map((nombre, i) => (
                <button
                  key={nombre}
                  type="button"
                  aria-pressed={ajustes.texto === i}
                  onClick={() => setAjustes({ ...ajustes, texto: i })}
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
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" className="boton-borde" onClick={escuchar} disabled={!('speechSynthesis' in window)}>{leyendo ? 'Detener' : 'Escuchar'}</button>
            <button type="button" className="boton-borde" onClick={() => setAjustes(NORMAL)}>Vista normal</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
