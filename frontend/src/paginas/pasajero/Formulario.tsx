import type { FormEvent, ReactNode } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import Aviso from '../../componentes/Aviso';
import Documentos from '../../componentes/Documentos';
import Icono from '../../componentes/Icono';
import Titulo from '../../componentes/Titulo';

type Props = {
  icono: LucideIcon;
  titulo: string;
  documentos: string[];
  aviso: string;
  enviando: boolean;
  enviar: () => void;
  guardar: () => void;
  children: ReactNode;
};

export default function Formulario({ icono, titulo, documentos, aviso, enviando, enviar, guardar, children }: Props) {
  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar();
  };
  return (
    <>
      <Link to="/nuevo" className="enlace self-start py-2">Volver</Link>
      <div className="mt-3 flex items-start gap-4"><Icono de={icono} /><Titulo>{titulo}</Titulo></div>
      <form onSubmit={alEnviar} noValidate className="mt-8 flex max-w-2xl flex-col gap-6">
        {children}
        <section className="bg-fondo p-5">
          <h2 className="text-lg font-bold">Lleve estos documentos</h2>
          <Documentos lista={documentos} />
        </section>
        {aviso && <Aviso>{aviso}</Aviso>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="boton min-h-14 sm:flex-1" disabled={enviando}>Enviar <ArrowRight aria-hidden className="size-5" /></button>
          <button type="button" className="boton-borde min-h-14" disabled={enviando} onClick={guardar}>Guardar borrador</button>
        </div>
      </form>
    </>
  );
}
