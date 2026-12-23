import type { ReactNode } from 'react';

type Tono = 'bien' | 'curso' | 'atencion' | 'mal' | 'nada';

const COLOR: Record<Tono, string> = {
  bien: 'bg-bien', curso: 'bg-curso', atencion: 'bg-atencion', mal: 'bg-falla', nada: 'bg-campo',
};

const ESTADOS: Record<string, [string, Tono]> = {
  BORRADOR: ['Borrador', 'nada'],
  PENDIENTE: ['En revisión', 'curso'],
  APROBADO: ['Aprobado', 'bien'],
  RECHAZADO: ['Rechazado', 'mal'],
  EN_TRANSITO: ['En tránsito', 'curso'],
  INSPECCION: ['Inspección', 'atencion'],
  ABIERTA: ['Abierta', 'mal'],
  ESCALADA: ['Escalada', 'atencion'],
  RESUELTA: ['Resuelta', 'bien'],
  EN_LINEA: ['En línea', 'bien'],
  AJUSTE: ['Necesita ajuste', 'atencion'],
  SIN_RESPUESTA: ['Sin respuesta', 'mal'],
};

export const nombreEstado = (estado: string) => ESTADOS[estado]?.[0] ?? estado;

export function Marca({ tono, children }: { tono: Tono; children: ReactNode }) {
  return (
    <strong className="inline-flex items-center gap-2 font-semibold sm:whitespace-nowrap">
      <span aria-hidden className={`size-3 shrink-0 border border-tinta ${COLOR[tono]}`} />
      {children}
    </strong>
  );
}

export default function Estado({ valor }: { valor: string }) {
  return <Marca tono={ESTADOS[valor]?.[1] ?? 'nada'}>{nombreEstado(valor)}</Marca>;
}
