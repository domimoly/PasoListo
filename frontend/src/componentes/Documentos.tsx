import { FileCheck } from 'lucide-react';

export default function Documentos({ lista }: { lista: string[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-2.5 leading-snug">
      {lista.map((d) => <li key={d} className="flex gap-3"><FileCheck aria-hidden className="size-5.5 shrink-0 text-azul" /> {d}</li>)}
    </ul>
  );
}
