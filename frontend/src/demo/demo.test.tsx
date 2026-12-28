import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Alerta, Correo, Esperas, Hallado, Pagina, Precision, Reporte, Resumen, Tramite, Transito } from '../tipos';

let responder: typeof import('./servidor').responder;

const CAMILA = '44444444-4';
const PDI = '11111111-1';
const SAG = '22222222-2';
const ADMIN = '33333333-3';
const SUPERVISORA = '55555555-5';

const ver = <T,>(quien: string, ruta: string) => responder(ruta, 'GET', undefined, quien) as T;
const enviar = <T,>(quien: string, ruta: string, datos: object = {}, metodo = 'POST') => responder(ruta, metodo, datos, quien) as T;
const entrar = (documento: string, clave: string, funcionario = false, codigo = '') => enviar<any>('', '/acceso/entrar', { documento, clave, funcionario, codigo });
const manana = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const miel = () => ({
  tipo: 'SAG', borrador: false, categoria: 'Producto', producto: 'Miel', cantidad: '1 frasco', descripcion: 'Miel de abeja artesanal',
  certificado: false, paisOrigen: 'Perú', paso: 'Chacalluta', fecha: manana(),
});

beforeEach(async () => {
  vi.resetModules();
  ({ responder } = await import('./servidor'));
});

describe('Cuentas de la demostración', () => {
  test('entran con la contraseña de prueba y el administrador necesita el código', () => {
    const [pasajera, , , administradora] = ver<any[]>('', '/acceso/pruebas');
    expect(entrar(pasajera.documento, pasajera.clave).rol).toBe('TURISTA');
    const paso = entrar(administradora.documento, administradora.clave, true);
    expect(paso.pideCodigo).toBe(true);
    expect(() => entrar(administradora.documento, administradora.clave, true, 'otro')).toThrow('Revise los datos marcados.');
    expect(entrar(administradora.documento, administradora.clave, true, paso.codigoDemo).rol).toBe('ADMIN');
  });

  test('bloquea después de cinco contraseñas incorrectas', () => {
    for (let i = 0; i < 5; i++) expect(() => entrar(CAMILA, 'otra')).toThrow('no son correctos');
    expect(() => entrar(CAMILA, 'transito2026')).toThrow('Demasiados intentos');
  });

  test('una cuenta nueva puede cambiar su contraseña y nunca la muestra', () => {
    const datos = { documento: '12.345.678-5', nombre: 'Persona Nueva', correo: 'nueva@ejemplo.cl', nacionalidad: 'Chile', nacimiento: '1995-01-01', clave: 'primera123' };
    const { codigoDemo } = enviar<any>('', '/acceso/registro', datos);
    expect(() => enviar('', '/acceso/registro', { ...datos, correo: 'otro@ejemplo.cl', codigo: codigoDemo })).toThrow('Revise los datos marcados.');
    const { token } = enviar<any>('', '/acceso/registro', { ...datos, codigo: codigoDemo });
    enviar(token, '/cuenta/clave', { actual: 'primera123', clave: 'segunda123' }, 'PUT');
    expect(entrar('12345678-5', 'segunda123').nombre).toBe('Persona Nueva');
    expect(ver(token, '/cuenta')).not.toHaveProperty('clave');
    expect(() => enviar('', '/acceso/registro', datos)).toThrow('Revise los datos marcados.');
  });

  test('cambiar el correo pide la contraseña y avisa', () => {
    const datos = { nombre: 'Camila Soto Rojas', correo: 'otro@ejemplo.cl', nacionalidad: 'Chile', clave: '' };
    expect(() => enviar(CAMILA, '/cuenta', datos, 'PUT')).toThrow('Revise los datos marcados.');
    expect(enviar<any>(CAMILA, '/cuenta', { ...datos, clave: 'transito2026' }, 'PUT').correo).toBe('otro@ejemplo.cl');
    expect(ver<Correo[]>(CAMILA, '/cuenta/mensajes')[0]).toMatchObject({ asunto: 'Cambió su correo', para: 'camila@ejemplo.cl' });
  });

  test('el administrador crea un funcionario y él elige su contraseña', () => {
    const datos = { documento: '12.312.312-3', nombre: 'Rosa Peña Díaz', correo: 'rosa@ejemplo.cl', rol: 'SAG', supervisor: true, paso: null };
    expect(enviar(ADMIN, '/admin/usuarios', datos)).not.toHaveProperty('clave');
    expect(() => enviar(ADMIN, '/admin/usuarios', datos)).toThrow('Revise los datos marcados.');
    const { codigoDemo } = enviar<any>('', '/acceso/recuperar', { documento: datos.documento, correo: datos.correo });
    enviar('', '/acceso/restablecer', { documento: datos.documento, codigo: codigoDemo, clave: 'primera123' });
    expect(entrar(datos.documento, 'primera123', true)).toMatchObject({ rol: 'SAG', supervisor: true });
  });

  test('al eliminar la cuenta no quedan sus datos', () => {
    expect(() => enviar(CAMILA, '/cuenta/eliminar', { clave: 'transito2026' })).toThrow('en revisión');
    const datos = { documento: 'PRUEBA01', nombre: 'Persona Temporal', correo: 't@ejemplo.cl', nacionalidad: 'Otro', nacimiento: '1995-01-01', clave: 'primera123' };
    const { codigoDemo } = enviar<any>('', '/acceso/registro', datos);
    const { token } = enviar<any>('', '/acceso/registro', { ...datos, codigo: codigoDemo });
    const { folio } = enviar<Tramite>(token, '/pasajero/tramites', miel());
    enviar(SAG, `/sag/declaraciones/${folio}`, { aprobar: true });
    expect(() => enviar(token, '/cuenta/eliminar', { clave: 'otra' })).toThrow('Revise los datos marcados.');
    enviar(token, '/cuenta/eliminar', { clave: 'primera123' });
    expect(() => ver(token, '/cuenta')).toThrow('Su sesión terminó');
    expect(ver<Tramite>(SAG, `/sag/declaraciones/${folio}`)).toMatchObject({ pasajero: 'Cuenta eliminada', documento: 'ELIMINADO', producto: 'Miel' });
    expect(JSON.stringify([ver(SAG, '/sag/alertas'), ver(SAG, '/cuenta/mensajes'), ver(ADMIN, '/admin/declaraciones')])).not.toContain('Persona Temporal');
  });

  test('sin una cuenta activa la sesión termina', () => {
    const camila = ver<any[]>(ADMIN, '/admin/usuarios').find((u) => u.documento === CAMILA);
    enviar(ADMIN, `/admin/usuarios/${camila.id}/activo`, { activo: false });
    expect(() => ver(CAMILA, '/pasajero/tramites')).toThrow('Su sesión terminó');
  });
});

describe('Espera estimada de la demostración', () => {
  test('la tarde demora más y la estimación gana al promedio', () => {
    const { horas } = ver<Esperas>(CAMILA, `/esperas?paso=Los Libertadores&fecha=${manana()}`);
    const a = (hora: number) => horas.find((h) => h.hora === hora)!.minutos;
    expect(a(15)).toBeGreaterThan(a(9));
    const precision = ver<Precision[]>(ADMIN, '/admin/esperas');
    expect(precision).toHaveLength(3);
    precision.forEach((p) => expect(p.error).toBeLessThan(p.errorPromedio));
  });
});

describe('Trámites de la demostración', () => {
  test('el SAG se entera de una declaración nueva y la ve aparte cuando la revisa', () => {
    const antes = ver<any>(SAG, '/sag/alertas/novedades');
    const { folio } = enviar<Tramite>(CAMILA, '/pasajero/tramites', miel());
    expect(ver<any>(SAG, '/sag/alertas/novedades').ultima).toBeGreaterThan(antes.ultima);
    expect(ver<any>(SAG, '/sag/turno').ultima).toBe(folio);
    enviar(SAG, `/sag/declaraciones/${folio}`, { aprobar: true });
    expect(ver<Tramite[]>(SAG, '/sag/declaraciones').some((t) => t.folio === folio)).toBe(false);
    expect(ver<Tramite[]>(SAG, '/sag/declaraciones?revisadas=true')[0].folio).toBe(folio);
    expect(ver<Tramite>(SAG, `/sag/declaraciones/${folio}`).estado).toBe('APROBADO');
  });

  test('un producto sin certificado llega al SAG con su alerta y vuelve con el motivo', () => {
    const { folio } = enviar<Tramite>(CAMILA, '/pasajero/tramites', miel());
    const alerta = ver<Alerta[]>(SAG, '/sag/alertas').find((a) => a.folio === folio)!;
    expect(alerta).toMatchObject({ estado: 'ABIERTA', nivel: 'ALTA', titulo: 'Miel sin certificado' });

    enviar(SAG, `/sag/alertas/${alerta.id}/resolver`, { accion: 'Decomiso' });
    expect(ver<Tramite>(CAMILA, `/pasajero/tramites/${folio}`)).toMatchObject({ estado: 'RECHAZADO', motivo: 'Decomiso del producto: no tenía certificado sanitario.' });
    expect(ver<Correo[]>(CAMILA, '/cuenta/mensajes')[0].asunto).toBe(`Rechazamos su trámite ${folio}`);

    const copia = enviar<Tramite>(CAMILA, `/pasajero/tramites/${folio}/corregir`);
    expect(copia).toMatchObject({ estado: 'BORRADOR', producto: 'Miel', motivo: null });
    expect(copia.folio).not.toBe(folio);
  });

  test('una alerta escalada solo la resuelve la supervisora', () => {
    const escalada = ver<Alerta[]>(SAG, '/sag/alertas').find((a) => a.estado === 'ESCALADA')!;
    expect(() => enviar(SAG, `/sag/alertas/${escalada.id}/resolver`, { accion: 'Decomiso' })).toThrow('supervisor regional');
    expect(() => enviar(SAG, `/sag/declaraciones/${escalada.folio}`, { aprobar: true })).toThrow('supervisor regional');
    enviar(SUPERVISORA, `/sag/declaraciones/${escalada.folio}`, { aprobar: true });
    expect(ver<Alerta[]>(SAG, '/sag/alertas').find((a) => a.id === escalada.id)?.resolucion).toBe('Ingreso autorizado');
  });

  test('el funcionario ve el aviso de la aduana argentina y registra al menor que autoriza', () => {
    const auto = ver<Hallado>(PDI, '/control/tramites/af%20123%20gt');
    expect(auto.revisiones.map((r) => r.detalle)).toEqual(['Vigente', 'Permiso vencido']);

    const menor = ver<Tramite[]>(CAMILA, '/pasajero/tramites').find((t) => t.tipo === 'MENOR')!;
    enviar(PDI, `/control/tramites/${menor.folio}`, { aprobar: true });
    expect(ver<any[]>(PDI, '/control')[0]).toMatchObject({ tipo: 'MENOR', nombre: 'Sofía Soto Rojas', detalle: `Registrado con el trámite ${menor.folio}.` });
    expect(() => enviar(PDI, `/control/tramites/${menor.folio}`, { aprobar: true })).toThrow('ya fue revisado');
  });

  test('un borrador se cambia y se elimina, uno enviado no', () => {
    const lista = () => ver<Tramite[]>(CAMILA, '/pasajero/tramites');
    const borrador = lista().find((t) => t.estado === 'BORRADOR')!;
    const enviado = lista().find((t) => t.estado === 'PENDIENTE')!;
    expect(() => enviar(CAMILA, `/pasajero/tramites/${enviado.folio}`, {}, 'DELETE')).toThrow('ya fue enviado');
    enviar(CAMILA, `/pasajero/tramites/${borrador.folio}`, {}, 'DELETE');
    expect(lista().some((t) => t.folio === borrador.folio)).toBe(false);
  });

  test('nadie ve los trámites de otra cuenta', () => {
    const { folio } = ver<Tramite[]>(CAMILA, '/pasajero/tramites')[0];
    expect(() => ver('AAB123456', `/pasajero/tramites/${folio}`)).toThrow('No encontramos ese trámite');
    expect(() => enviar('', '/consulta', { folio, documento: PDI })).toThrow('No hay ningún trámite');
  });
});

describe('Cruces y reportes de la demostración', () => {
  test('el administrador envía a inspección y el funcionario decide', () => {
    const { transito } = enviar<any>(ADMIN, '/admin/transitos', { patente: 'VXCK-50', conductor: 'Diego Vera', transportista: 'Carga Austral', paso: 'Chacalluta', sentido: 'SALIDA', carga: 'Vinos', toneladas: 12 });
    enviar(ADMIN, `/admin/transitos/${transito.id}/inspeccion`);
    expect(ver<Transito[]>(PDI, '/control/transitos').some((t) => t.patente === 'VXCK50')).toBe(true);
    enviar(PDI, `/control/transitos/${transito.id}`, { estado: 'APROBADO' });
    expect(() => enviar(ADMIN, `/admin/transitos/${transito.id}/inspeccion`)).toThrow('ya terminó');
  });

  test('las cifras del resumen y de los reportes cuadran con la lista de tránsitos', () => {
    const hoy = new Date().toLocaleDateString('sv');
    const r = ver<Reporte>(ADMIN, `/admin/reportes?tipo=TODO&desde=${hoy}&hasta=${hoy}`);
    expect(r.serie).toHaveLength(24);
    expect(r.serie.reduce((n, t) => n + t.ingresos + t.salidas, 0)).toBe(r.total);
    expect(r.pasos.reduce((n, p) => n + p.total, 0)).toBe(r.total);
    expect(ver<Resumen>(ADMIN, '/admin/resumen').transitosHoy).toBe(r.total);
    const { filas, total } = ver<Pagina<Transito>>(ADMIN, '/admin/transitos?paso=Chacalluta&pagina=1');
    expect(filas).toHaveLength(12);
    expect(filas.every((t) => t.paso === 'Chacalluta')).toBe(true);
    expect(total).toBeGreaterThan(200);
  });

  test('una báscula sin respuesta se reinicia antes de calibrarla', () => {
    const { id } = ver<any[]>(ADMIN, '/admin/dispositivos').find((d) => d.estado === 'SIN_RESPUESTA');
    expect(() => enviar(ADMIN, `/admin/dispositivos/${id}/calibrar`)).toThrow('antes de calibrarlo');
    expect(enviar<any>(ADMIN, `/admin/dispositivos/${id}/reiniciar`).estado).toBe('EN_LINEA');
  });
});

describe('La página en modo demostración', () => {
  beforeEach(() => vi.stubEnv('MODE', 'demo'));
  afterEach(() => vi.unstubAllEnvs());

  test('explica qué es una sola vez por visita', async () => {
    const { default: AvisoDemo } = await import('./AvisoDemo');
    render(<AvisoDemo />);
    await userEvent.click(screen.getByRole('button', { name: 'Entendido' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    render(<AvisoDemo />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('la pasajera entra con su cuenta de prueba sin ningún servidor', async () => {
    const red = vi.fn();
    vi.stubGlobal('fetch', red);
    const [{ default: App }, { ProveedorSesion }] = await Promise.all([import('../App'), import('../util/sesion')]);
    render(<MemoryRouter><ProveedorSesion><App /></ProveedorSesion></MemoryRouter>);
    await userEvent.click(await screen.findByRole('button', { name: 'Pasajera' }));
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText(/KJWP32/)).toBeTruthy();
    expect(red).not.toHaveBeenCalled();
  });
});
