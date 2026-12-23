import { useEffect, useState } from 'react';
import { Espera } from '../../componentes/Aviso';
import type { Infraestructura as Datos } from '../../tipos';
import { numero } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

const MAX_LINEAS = 60;

function Medidor({ nombre, valor, nota, limite = 70 }: { nombre: string; valor: number; nota: string; limite?: number }) {
  const alto = valor >= limite;
  return (
    <div className="min-w-0 flex-[1_1_min(15rem,100%)]">
      <div className="flex items-baseline justify-between"><span className="text-gris">{nombre}</span><strong className={`text-3xl font-extrabold ${alto ? 'text-mal' : ''}`}>{numero(valor, 1)} %</strong></div>
      <div role="meter" aria-label={nombre} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-4 bg-linea">
        <div className={`h-full ${alto ? 'bg-rojo' : 'bg-acento'}`} style={{ width: `${valor}%` }} />
      </div>
      <p className="mt-2 text-gris">{nota}</p>
    </div>
  );
}

const tiempo = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`);

export default function Infraestructura() {
  const { datos: d, error, recargar } = useDatos<Datos>('/admin/infraestructura', 5);
  const [lineas, setLineas] = useState<string[]>([]);

  useEffect(() => {
    if (d) setLineas((l) => [...l, ...d.registro].slice(-MAX_LINEAS));
  }, [d]);

  if (!d) return <div className="px-6 py-8 lg:px-9"><h1 className="titulo">Infraestructura</h1><Espera error={error} reintentar={recargar} /></div>;

  return (
    <div className="flex flex-col gap-10 px-6 py-8 lg:px-9">
      <div>
        <h1 className="titulo">Infraestructura</h1>
        <p className="mt-3 text-lg text-gris">Medidas reales del servidor, cada 5 segundos</p>
      </div>
      <div className="flex flex-wrap gap-x-10 gap-y-8">
        <Medidor nombre="Procesador" valor={d.cpu} nota={`${d.hilos} hilos activos`} />
        <Medidor nombre="Memoria" valor={d.memoria} nota={`${numero(d.memoriaUsada)} de ${numero(d.memoriaTotal)} MB`} />
        <Medidor nombre="Disco" valor={d.disco} nota="Espacio usado" limite={90} />
      </div>
      <dl className="flex flex-wrap gap-6">
        {[['Base de datos', d.base], ['Respuesta de la base', `${numero(d.latencia, 1)} ms`], ['Conexiones en uso', `${d.conexiones} de ${d.maximoConexiones}`], ['Tiempo encendido', tiempo(d.minutosActivo)]].map(([a, b]) => (
          <div key={a} className="min-w-[min(10rem,100%)] flex-1 border-t-2 border-tinta pt-2"><dt className="text-gris">{a}</dt><dd className="text-3xl font-extrabold tracking-tight">{b}</dd></div>
        ))}
      </dl>
      <section>
        <h2 className="mb-3 text-xl font-bold">Registro</h2>
        <pre tabIndex={0} aria-label="Registro del servidor" className="flex h-64 flex-col-reverse overflow-y-auto bg-[#1d3557] p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-white">{lineas.join('\n')}</pre>
      </section>
    </div>
  );
}
