import { useEffect, useRef, type ReactNode } from 'react';

export default function Titulo({ children }: { children: ReactNode }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = `${h1.current!.textContent} | PasoListo`; });
  return <h1 ref={h1} className="titulo">{children}</h1>;
}
