import type { ReactNode } from 'react';

export default function Resultado({ bien, titulo, children }: { bien: boolean; titulo: string; children: ReactNode }) {
  return (
    <section role={bien ? 'status' : 'alert'} className={`mt-8 border-t-4 pt-4 ${bien ? 'border-acento' : 'border-rojo'}`}>
      <h2 className={`text-3xl font-extrabold ${bien ? 'text-acento' : 'text-rojo'}`}>{titulo}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
