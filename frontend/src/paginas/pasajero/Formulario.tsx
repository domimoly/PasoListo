import type { FormEvent, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Aviso from '../../componentes/Aviso';

type Props = {
  titulo: string;
  documentos: string[];
  aviso: string;
  enviando: boolean;
  enviar: () => void;
  guardar: () => void;
  children: ReactNode;
};

export default function Formulario({ titulo, documentos, aviso, enviando, enviar, guardar, children }: Props) {
  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    enviar();
  };
  return (
    <>
      <Link to="/nuevo" className="enlace self-start py-2">Volver</Link>
      <h1 className="titulo mt-3">{titulo}</h1>
      <form onSubmit={alEnviar} noValidate className="mt-8 flex max-w-2xl flex-col gap-6">
        {children}
        <section className="bg-fondo p-5">
          <h2 className="text-lg font-bold">Lleve estos documentos</h2>
          <ul className="mt-2 list-disc pl-5 leading-relaxed">{documentos.map((d) => <li key={d}>{d}</li>)}</ul>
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
