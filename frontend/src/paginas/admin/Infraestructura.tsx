import { Espera } from '../../componentes/Aviso';
import Estado from '../../componentes/Estado';
import type { Columna } from '../../componentes/Listado';
import { Tabla } from '../../componentes/Tabla';
import Titulo from '../../componentes/Titulo';
import type { Infraestructura as Datos } from '../../tipos';
import { numero } from '../../util/textos';
import { useDatos } from '../../util/useDatos';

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

type Servicio = Datos['servicios'][number];

const COLUMNAS: Columna<Servicio>[] = [
  { titulo: 'Servicio', texto: (s) => s.nombre },
  { titulo: 'Nombre técnico', texto: (s) => s.id },
  { titulo: 'Estado', texto: (s) => (s.estado ? 'En línea' : 'Sin respuesta'), ver: (s) => <Estado valor={s.estado ? 'EN_LINEA' : 'SIN_RESPUESTA'} /> },
  { titulo: 'Memoria', texto: (s) => (s.estado ? `${numero(s.estado.memoria)} de ${numero(s.estado.memoriaMaxima)} MB` : '') },
  { titulo: 'Su base responde en', texto: (s) => (s.estado ? `${numero(s.estado.latencia, 1)} ms` : '') },
  { titulo: 'Conexiones', texto: (s) => (s.estado ? `${s.estado.conexiones} de ${s.estado.maximoConexiones}` : '') },
  { titulo: 'Encendido', texto: (s) => (s.estado ? tiempo(s.estado.minutos) : '') },
];

export default function Infraestructura() {
  const { datos: d, error, recargar } = useDatos<Datos>('/admin/infraestructura', 5);
  if (!d) return <div className="px-6 py-8 lg:px-9"><Titulo>Infraestructura</Titulo><Espera error={error} reintentar={recargar} /></div>;

  const vivos = d.servicios.filter((s) => s.estado).length;
  return (
    <div className="flex flex-col gap-10 px-6 py-8 lg:px-9">
      <div>
        <Titulo>Infraestructura</Titulo>
        <p className="mt-3 text-lg text-gris">{vivos} de {d.servicios.length} microservicios en línea. Se mide cada 5 segundos.</p>
      </div>
      <div className="flex flex-wrap gap-x-10 gap-y-8">
        <Medidor nombre="Procesador" valor={d.cpu} nota="Uso del equipo" />
        <Medidor nombre="Memoria" valor={d.memoria} nota={`${numero(d.memoriaUsada)} de ${numero(d.memoriaTotal)} MB`} limite={90} />
        <Medidor nombre="Disco" valor={d.disco} nota="Espacio usado" limite={90} />
      </div>
      <section>
        <h2 className="text-xl font-bold">Microservicios</h2>
        <p className="mt-1 mb-3 text-gris">Cada uno tiene su propia base de datos{d.base && ` ${d.base}`}.</p>
        <Tabla columnas={COLUMNAS} filas={d.servicios} id={(s) => s.id} vacio="" />
      </section>
    </div>
  );
}
