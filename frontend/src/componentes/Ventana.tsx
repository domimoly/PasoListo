import type { ReactNode, RefObject } from 'react';
import { X } from 'lucide-react';

type Props = { caja: RefObject<HTMLDialogElement | null>; titulo: string; alCerrar?: () => void; children: ReactNode };

export default function Ventana({ caja, titulo, alCerrar, children }: Props) {
  const cerrar = () => caja.current?.close();
  return (
    <dialog
      ref={caja}
      aria-label={titulo}
      onClose={alCerrar}
      onClick={(e) => e.target === caja.current && cerrar()}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] border-2 border-tinta bg-papel text-left text-base font-normal whitespace-normal text-tinta backdrop:bg-black/60"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl font-extrabold">{titulo}</h2>
          <button type="button" aria-label="Cerrar" onClick={cerrar} className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center">
            <X aria-hidden className="size-6" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
