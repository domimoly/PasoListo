import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from './App';
import type { Rol } from './tipos';
import { guardarSesion } from './util/api';
import { ProveedorSesion } from './util/sesion';

const u = userEvent.setup();
const servidor = vi.fn<(ruta: string, metodo: string, datos: any) => [number, unknown]>();
const haceAnios = (n: number) => `${new Date().getFullYear() - n}-01-01`;
const boton = (nombre: string | RegExp) => u.click(screen.getByRole('button', { name: nombre }));

const llenar = async (campos: Record<string, string>) => {
  for (const [etiqueta, valor] of Object.entries(campos)) {
    const campo = screen.getByLabelText(etiqueta);
    if (campo.tagName === 'SELECT') {
      await u.selectOptions(campo, valor);
      continue;
    }
    await u.clear(campo);
    if (valor) await u.type(campo, valor);
  }
};

const BASE: Record<string, unknown> = {
  '/control/turno': { controles: 3, conAlerta: 1, enInspeccion: 2 },
  '/sag/turno': { porRevisar: 0, ultima: null, enviada: null },
  '/sag/alertas/novedades': { abiertas: 0, sinResolver: 0, ultima: 0 },
  '/cuenta': { nombre: 'Persona de Prueba', documento: '11111111-1', paso: 'Chacalluta', accesoAnterior: null },
};
const responder = (rutas: Record<string, unknown> = {}) => servidor.mockImplementation((ruta) => [200, { ...BASE, ...rutas }[ruta] ?? []]);

const envios = () => servidor.mock.calls.filter(([, metodo]) => metodo !== 'GET');

const abrir = (ruta: string, rol?: Rol) => {
  if (rol) guardarSesion({ token: 'x', nombre: 'Persona de Prueba', documento: '11111111-1', nacionalidad: 'Chile', rol, supervisor: false });
  render(<MemoryRouter initialEntries={[ruta]}><ProveedorSesion><App /></ProveedorSesion></MemoryRouter>);
};

beforeEach(() => {
  servidor.mockReset();
  responder();
  vi.stubGlobal('fetch', async (url: string, o: RequestInit) => {
    const [estado, cuerpo] = servidor(url.replace('/api', ''), o.method!, o.body && JSON.parse(o.body as string));
    return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado });
  });
});

describe('Entrar', () => {
  const entrar = async (documento: string, clave: string) => {
    await llenar({ 'RUN o pasaporte': documento, 'Contraseña': clave });
    await boton('Entrar');
  };

  test('CP-001 entra con credenciales válidas y llega a la vista de su rol', async () => {
    responder({ '/acceso/entrar': { token: 'x', nombre: 'Andrea', documento: '11111111-1', rol: 'PDI' } });
    abrir('/');
    await boton('Funcionarios');
    await entrar('11.111.111-1', 'transito2026');
    expect(await screen.findByText('¿Qué va a controlar?')).toBeTruthy();
  });

  test.each([['CP-002', '111111111-9'], ['CP-003', '224-3']])('%s no envía el documento %s', async (_, documento) => {
    abrir('/');
    await entrar(documento, 'algo');
    expect(screen.getByText(/El documento no es válido/)).toBeTruthy();
    expect(envios()).toHaveLength(0);
  });

  test('CP-004 pide la contraseña', async () => {
    abrir('/');
    await entrar('11.111.111-1', '');
    expect(screen.getByText('Escriba su contraseña.')).toBeTruthy();
  });

  test('CP-005 muestra el error del servidor', async () => {
    abrir('/');
    servidor.mockReturnValue([401, { mensaje: 'El documento o la contraseña no son correctos.', campos: {} }]);
    await entrar('11.111.111-1', 'otra');
    expect((await screen.findByRole('alert')).textContent).toBe('El documento o la contraseña no son correctos.');
  });

  test('la cuenta de administrador pide un segundo paso', async () => {
    abrir('/');
    servidor.mockReturnValue([200, { pideCodigo: true, codigoDemo: '123456' }]);
    await entrar('33.333.333-3', 'transito2026');
    expect(await screen.findByLabelText('Código de 6 dígitos')).toBeTruthy();
  });

  test('una cuenta nueva se crea después de confirmar el correo', async () => {
    abrir('/crear-cuenta');
    servidor.mockReturnValueOnce([200, { pideCodigo: true, codigoDemo: '123456' }]);
    await llenar({
      'Nombre completo': 'Persona Nueva', 'RUN o pasaporte': '12.345.678-5', Nacionalidad: 'Chile', 'Fecha de nacimiento': '1995-01-01',
      Correo: 'nueva@ejemplo.cl', 'Contraseña': 'primera123', 'Repita la contraseña': 'primera123',
    });
    await boton('Crear cuenta');
    expect(await screen.findByText(/Enviamos un código a nueva@ejemplo.cl/)).toBeTruthy();
    await boton('Crear cuenta');
    expect(envios()).toHaveLength(1);
    responder({ '/acceso/registro': { token: 'x', nombre: 'Persona Nueva', documento: '12345678-5', rol: 'TURISTA' } });
    await llenar({ 'Código de 6 dígitos': '123456' });
    await boton('Crear cuenta');
    expect(await screen.findByText('Mis trámites', { selector: 'h1' })).toBeTruthy();
    expect(envios()[1][2]).toMatchObject({ codigo: '123456', correo: 'nueva@ejemplo.cl' });
  });

  test('sin conexión explica qué hacer', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')));
    abrir('/');
    await entrar('11.111.111-1', 'transito2026');
    expect((await screen.findByRole('alert')).textContent).toMatch(/No hay conexión con el servidor/);
  });
});

describe('Recuperar contraseña', () => {
  const llegarAlCodigo = async () => {
    servidor.mockReturnValue([200, { mensaje: 'Enviamos un código.', codigoDemo: '123456' }]);
    abrir('/recuperar');
    await llenar({ 'RUN o pasaporte': '11.111.111-1', 'Correo de su cuenta': 'a@b.cl' });
    await boton('Enviar código');
    await screen.findByLabelText('Código de 6 dígitos');
  };
  const cambiar = async (codigo: string, clave: string, repetida: string) => {
    await llenar({ 'Código de 6 dígitos': codigo, 'Contraseña nueva': clave, 'Repita la contraseña': repetida });
    await boton('Cambiar contraseña');
  };

  test('CP-006 cambia la contraseña', async () => {
    await llegarAlCodigo();
    servidor.mockReturnValue([200, undefined]);
    await cambiar('123456', 'nueva12345', 'nueva12345');
    expect(await screen.findByText('Contraseña cambiada')).toBeTruthy();
  });

  test('CP-007 muestra el rechazo del código junto al campo', async () => {
    await llegarAlCodigo();
    servidor.mockReturnValue([400, { mensaje: 'Revise los datos marcados.', campos: { codigo: 'El código no es correcto o ya venció.' } }]);
    await cambiar('999999', 'nueva12345', 'nueva12345');
    expect(await screen.findByText('El código no es correcto o ya venció.')).toBeTruthy();
  });

  test.each([
    ['CP-008', 'nueva12345', 'distinta123', 'Las contraseñas no son iguales.'],
    ['Extra', 'abc', 'abc', 'La contraseña debe tener al menos 8 caracteres.'],
  ])('%s rechaza %s y %s', async (_, clave, repetida, mensaje) => {
    await llegarAlCodigo();
    await cambiar('123456', clave, repetida);
    expect(screen.getByText(mensaje)).toBeTruthy();
  });
});

describe('Funcionario', () => {
  test('CP-009 cada control abre su pantalla', async () => {
    for (const [enlace, titulo] of [['Validar identidad', /RUN del pasajero/], ['Registrar a un menor', 'Registrar a un menor'], ['Verificar permiso notarial', 'Verificar permiso notarial'], ['Revisar un trámite', 'Revisar un trámite']] as const) {
      abrir('/control', 'PDI');
      await u.click(screen.getByRole('link', { name: enlace }));
      expect(screen.getByRole('heading', { level: 1, name: titulo })).toBeTruthy();
      document.body.innerHTML = '';
    }
  });

  test.each([
    ['CP-010', '12.345.678-5', true, 'Documento vigente'],
    ['Extra', '99.999.999-9', false, 'No puede pasar'],
  ])('%s muestra el resultado de %s', async (_, documento, aprobado, titulo) => {
    abrir('/control/identidad', 'PDI');
    servidor.mockReturnValue([200, { folio: 'CT-1', nombre: 'Juan', documento, aprobado, detalle: '' }]);
    await u.type(screen.getByLabelText(/RUN del pasajero/), documento);
    await boton('Verificar');
    expect(await screen.findByRole('heading', { name: titulo })).toBeTruthy();
  });

  test('CP-011 no envía una cédula inválida', async () => {
    abrir('/control/identidad', 'PDI');
    await u.type(screen.getByLabelText(/RUN del pasajero/), 'asdasd');
    await boton('Verificar');
    expect(screen.getByText(/El RUN no es válido/)).toBeTruthy();
    expect(servidor).not.toHaveBeenCalled();
  });

  test('CP-012 acepta un pasaporte', async () => {
    abrir('/control/identidad', 'PDI');
    await boton('Presenta un pasaporte');
    servidor.mockReturnValue([200, { folio: 'CT-1', nombre: 'María', documento: 'AB123456', aprobado: true, detalle: '' }]);
    await u.type(screen.getByLabelText('¿Cuál es el pasaporte?'), 'AB123456');
    await boton('Verificar');
    expect(await screen.findByText('Documento vigente')).toBeTruthy();
    expect(servidor).toHaveBeenLastCalledWith('/control/identidad', 'POST', { documento: 'AB123456', pasaporte: true });
  });

  const MENOR = {
    'Nombre completo del menor': 'Sofía Soto Rojas', 'Documento del menor': '23.456.789-6', 'Fecha de nacimiento': haceAnios(10),
    'Adulto que lo acompaña': 'Carlos Soto Díaz', 'Documento del adulto': '14.567.890-0', '¿Con quién viaja?': 'Sus dos padres',
  };

  test('CP-014 registra a un menor y entrega el control', async () => {
    abrir('/control/menor', 'PDI');
    servidor.mockReturnValue([200, { folio: 'CT-123456', nombre: 'Sofía', documento: '23456789-6', aprobado: true, detalle: 'Salida registrada.', movimiento: 'Salida del país' }]);
    await llenar(MENOR);
    await boton('Registrar');
    expect(await screen.findByText('CT-123456')).toBeTruthy();
  });

  test.each([
    ['CP-015', { 'Nombre completo del menor': 'sss' }, 'Escriba el nombre completo, sin números.'],
    ['CP-016', { 'Fecha de nacimiento': '2000-01-01' }, 'La persona registrada debe ser menor de 18 años.'],
    ['CP-017', { 'Documento del adulto': '1111' }, 'Use un RUN como 12.345.678-5 o un pasaporte.'],
    ['Extra', { 'Documento del adulto': '23456789-6' }, 'Es el mismo documento del menor.'],
  ])('%s rechaza %o', async (_, cambios, mensaje) => {
    abrir('/control/menor', 'PDI');
    await llenar({ ...MENOR, ...(cambios as object) });
    await boton('Registrar');
    expect(screen.getByText(mensaje)).toBeTruthy();
    expect(servidor).not.toHaveBeenCalled();
  });

  test('un menor que sale sin sus dos padres necesita el folio del permiso', async () => {
    abrir('/control/menor', 'PDI');
    await llenar({ ...MENOR, '¿Con quién viaja?': 'Otro adulto' });
    await boton('Registrar');
    expect(screen.getByText('El folio debe tener entre 4 y 10 números.')).toBeTruthy();
    await u.click(screen.getByLabelText('Ingreso al país'));
    expect(screen.queryByLabelText('Folio del permiso notarial')).toBeNull();
  });

  test('un vehículo con aviso de Argentina lo muestra antes de decidir', async () => {
    abrir('/control/tramite', 'PDI');
    responder({ '/control/tramites/AF123GT': {
      tramite: { folio: 'VH-1', tipo: 'VEHICULO', estado: 'PENDIENTE', patente: 'AF123GT', documento: 'AAB123456', creado: '2026-12-01T10:00:00' },
      revisiones: [{ nombre: 'Aduana argentina', bien: false, detalle: 'Permiso vencido' }], transito: null,
    } });
    expect(document.activeElement).toBe(screen.getByLabelText('Folio o patente'));
    await u.keyboard('AF123GT{Enter}');
    expect(await screen.findByText('Permiso vencido')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Autorizar el cruce' })).toBeTruthy();
  });

  const PERMISO = { 'Folio del documento': '12345', 'Nombre completo del menor': 'Sofía Soto Rojas', 'Notaría': 'Notaría N° 12', 'Fecha de firma': haceAnios(1) };

  test('CP-018 verifica un permiso válido', async () => {
    abrir('/control/notarial', 'PDI');
    servidor.mockReturnValue([200, { folio: 'CT-1', nombre: 'Sofía', documento: 'Folio 12345', aprobado: true, detalle: '' }]);
    await llenar(PERMISO);
    await boton('Verificar');
    expect(await screen.findByText('Permiso válido')).toBeTruthy();
  });

  test.each([
    ['CP-019', { 'Folio del documento': 'AB12' }, /entre 4 y 10 números/],
    ['CP-020', { 'Fecha de firma': haceAnios(-2) }, /no puede ser futura/],
    ['CP-021', { 'Fecha de firma': haceAnios(12) }, /más de 10 años/],
  ])('%s rechaza %o', async (_, cambios, mensaje) => {
    abrir('/control/notarial', 'PDI');
    await llenar({ ...PERMISO, ...(cambios as object) });
    await boton('Verificar');
    expect(screen.getByText(mensaje)).toBeTruthy();
  });

  test('CP-022 al salir se pide confirmar y se cierra la sesión', async () => {
    abrir('/control', 'PDI');
    await boton('Cerrar sesión');
    await boton('Cancelar');
    expect(sessionStorage.length).toBe(1);
    await boton('Cerrar sesión');
    await boton('Sí, salir');
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeTruthy();
    expect(sessionStorage.length).toBe(0);
    expect(servidor).toHaveBeenCalledWith('/acceso/salir', 'POST', { token: 'x' });
  });
});

describe('Pasajero', () => {
  test('no envía un vehículo incompleto, pero sí lo guarda como borrador', async () => {
    abrir('/nuevo/vehiculo', 'TURISTA');
    await boton('Enviar');
    expect(screen.getByText('La patente no tiene el formato de Chile.')).toBeTruthy();
    expect(servidor).not.toHaveBeenCalled();
    servidor.mockReturnValue([200, []]);
    await boton('Guardar borrador');
    expect(servidor).toHaveBeenCalledWith('/pasajero/tramites', 'POST', expect.objectContaining({ borrador: true, tipo: 'VEHICULO' }));
  });

  test('al elegir el paso y la fecha muestra la hora con menos espera', async () => {
    const anio = new Date().getFullYear() + 1;
    responder({ [`/esperas?paso=Chacalluta&fecha=${anio}-01-05`]: { horas: [{ hora: 8, minutos: 9 }, { hora: 15, minutos: 24 }] } });
    abrir('/nuevo/vehiculo', 'TURISTA');
    await llenar({ 'Paso fronterizo': 'Chacalluta', 'Fecha del cruce': `${anio}-01-05` });
    expect((await screen.findByText(/La menor espera suele ser/)).textContent).toContain('08:00, unos 9 minutos');
  });

  test('un viaje con un solo padre pide la autorización notarial', async () => {
    abrir('/nuevo/menor', 'TURISTA');
    expect(screen.queryByLabelText('Folio de la autorización')).toBeNull();
    await llenar({ '¿Con quién viaja?': 'Uno de sus padres' });
    expect(screen.getByLabelText('Folio de la autorización')).toBeTruthy();
    expect(screen.getByText('Autorización notarial del padre o la madre que no viaja')).toBeTruthy();
    await boton('Enviar');
    expect(screen.getByText('El folio debe tener entre 4 y 10 números.')).toBeTruthy();
    expect(envios()).toHaveLength(0);
  });

  test('un trámite rechazado se puede corregir', async () => {
    const rechazado = { folio: 'SAG-1', tipo: 'SAG', estado: 'RECHAZADO', motivo: 'Sin certificado.', documento: '11111111-1', categoria: 'Producto', producto: 'Miel', cantidad: '1 kg', creado: '2026-12-01T10:00:00' };
    const corregido = { ...rechazado, folio: 'SAG-2', estado: 'BORRADOR', motivo: null };
    responder({ '/pasajero/tramites/SAG-1': rechazado, '/pasajero/tramites/SAG-1/corregir': corregido, '/pasajero/tramites/SAG-2': corregido });
    abrir('/tramites/SAG-1', 'TURISTA');
    await u.click(await screen.findByRole('button', { name: 'Corregir y enviar de nuevo' }));
    expect(servidor).toHaveBeenCalledWith('/pasajero/tramites/SAG-1/corregir', 'POST', undefined);
    expect(await screen.findByRole('heading', { name: 'Declaración para el SAG' })).toBeTruthy();
    expect(await screen.findByDisplayValue('1 kg')).toBeTruthy();
  });

  test('la lista de documentos cambia según lo que declara', async () => {
    abrir('/nuevo/sag', 'TURISTA');
    expect(screen.getByText('Carné de vacunas al día')).toBeTruthy();
    await u.click(screen.getByLabelText('Producto'));
    expect(screen.queryByText('Carné de vacunas al día')).toBeNull();
    expect(screen.getByText('Certificado sanitario del producto')).toBeTruthy();
  });
});

describe('Inactividad', () => {
  const pasan = (minutos: number) => act(() => { vi.advanceTimersByTime(minutos * 60_000); });
  const ventana = () => screen.queryByRole('dialog', { name: '¿Sigue ahí?' });

  beforeEach(() => { vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] }); });
  afterEach(() => { vi.useRealTimers(); });

  test('avisa un minuto antes y se puede seguir', () => {
    abrir('/control', 'PDI');
    pasan(10);
    fireEvent.keyDown(window);
    pasan(13);
    expect(ventana()).toBeNull();
    pasan(1);
    expect(ventana()).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Sigo aquí' }));
    pasan(13);
    expect(ventana()).toBeNull();
    expect(sessionStorage.length).toBe(1);
  });

  test('cierra la sesión del funcionario a los 15 minutos y explica por qué', () => {
    abrir('/control', 'PDI');
    pasan(15);
    expect(screen.getByRole('button', { name: 'Funcionarios', pressed: true })).toBeTruthy();
    expect(screen.getByText('Cerramos su sesión porque pasó un rato sin usarla.')).toBeTruthy();
    expect(sessionStorage.length).toBe(0);
    expect(servidor).toHaveBeenCalledWith('/acceso/salir', 'POST', { token: 'x' });
  });

  test('un equipo que estuvo suspendido no sigue con la sesión abierta', () => {
    abrir('/control', 'PDI');
    vi.setSystemTime(Date.now() + 60 * 60_000);
    fireEvent.pointerMove(window);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(sessionStorage.length).toBe(0);
  });

  test('el pasajero tiene 30 minutos', () => {
    abrir('/tramites', 'TURISTA');
    pasan(28);
    expect(ventana()).toBeNull();
    pasan(2);
    expect(sessionStorage.length).toBe(0);
  });
});

describe('Usuarios', () => {
  test('el administrador crea la cuenta de un funcionario', async () => {
    const nuevo = { id: 9, documento: '12312312-3', nombre: 'Rosa Peña Díaz', correo: 'rosa@ejemplo.cl', rol: 'PDI', activo: true };
    servidor.mockImplementation((_, metodo) => (metodo === 'POST' ? [201, nuevo] : [200, []]));
    abrir('/admin/usuarios', 'ADMIN');
    await u.click(await screen.findByRole('button', { name: 'Crear cuenta' }));
    await boton('Crear');
    expect(screen.getByText('Elija el cargo.')).toBeTruthy();
    expect(envios()).toHaveLength(0);
    await llenar({ 'Nombre completo': 'Rosa Peña Díaz', RUN: '12.312.312-3', Correo: 'rosa@ejemplo.cl', Cargo: 'Funcionario PDI y Aduanas' });
    await llenar({ 'Paso fronterizo': 'Chacalluta' });
    await boton('Crear');
    expect(servidor).toHaveBeenCalledWith('/admin/usuarios', 'POST', expect.objectContaining({ rol: 'PDI', supervisor: false, paso: 'Chacalluta' }));
    expect(await screen.findByRole('heading', { name: 'Cuenta creada' })).toBeTruthy();
    expect(screen.getByRole('cell', { name: '12.312.312-3' })).toBeTruthy();
  });
});

describe('Menú', () => {
  test('las secciones con varios apartados se abren con la flecha y se cierran con Escape', async () => {
    servidor.mockReturnValue([200, { cpu: 1, memoria: 1, memoriaUsada: 1, memoriaTotal: 1, disco: 1, base: 'MySQL', servicios: [{ id: 'ms-seguridad', nombre: 'Seguridad', estado: null }] }]);
    abrir('/admin/infraestructura', 'ADMIN');
    const sistema = await screen.findByRole('button', { name: 'Sistema' });
    expect(await screen.findByText('Sin respuesta')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
    await u.click(sistema);
    expect(screen.getByRole('link', { name: 'Usuarios' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Infraestructura' }).getAttribute('aria-current')).toBe('page');
    await u.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
  });
});

describe('Inspector SAG', () => {
  const alerta = (estado: string) => ({ '/sag/alertas/novedades': { abiertas: Number(estado === 'ABIERTA'), sinResolver: Number(estado !== 'RESUELTA'), ultima: 1 }, '/sag/alertas': [{ id: 1, nivel: 'ALTA', estado, titulo: 'Miel sin certificado', detalle: '', folio: 'SAG-1', pasajero: 'Mateo', paso: 'Chacalluta', creada: '2026-12-01T10:00:00' }] });

  test.each([['ABIERTA', 'Alertas, hay alertas nuevas'], ['RESUELTA', 'Alertas']])('con una alerta %s el menú dice «%s»', async (estado, nombre) => {
    responder(alerta(estado));
    abrir('/sag/alertas', 'SAG');
    await screen.findByText('Miel sin certificado');
    expect(await screen.findByRole('link', { name: nombre })).toBeTruthy();
  });

  test('una alerta escalada solo la resuelve el supervisor', async () => {
    responder(alerta('ESCALADA'));
    abrir('/sag/alertas', 'SAG');
    expect(await screen.findByText('La resuelve el supervisor regional.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Resolver' })).toBeNull();
  });
});

describe('Listas largas', () => {
  const registro = (id: number) => ({ id, fecha: '2026-12-01T10:00:00', nombre: `Persona ${id}`, rol: null, accion: 'Entró al sistema', detalle: '', ip: '10.0.0.1', atencion: false });

  test('cada página tiene su propio título', async () => {
    abrir('/ayuda');
    expect(document.title).toBe('Ayuda | PasoListo');
    await u.click(screen.getByRole('link', { name: 'Volver' }));
    expect(document.title).toBe('Entrar | PasoListo');
  });

  test('traen las primeras 100 filas y el resto al pedirlas', async () => {
    const todas = Array.from({ length: 130 }, (_, i) => registro(130 - i));
    responder({ '/admin/auditoria': todas.slice(0, 100), '/admin/auditoria?pagina=1': todas.slice(100) });
    abrir('/admin/auditoria', 'ADMIN');
    expect(await screen.findByText('100 de 100 cargadas')).toBeTruthy();
    expect(servidor.mock.calls.some(([ruta]) => ruta.includes('pagina='))).toBe(false);
    await boton('Cargar más antiguas');
    expect(await screen.findByText('130 de 130')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cargar más antiguas' })).toBeNull();
  });
});

describe('Consultar un folio', () => {
  test('pide también el documento', async () => {
    abrir('/consultar');
    await llenar({ 'Folio del trámite': 'VH-482910' });
    await boton('Consultar');
    expect(screen.getByText(/El documento no es válido/)).toBeTruthy();
    expect(envios()).toHaveLength(0);
  });
});

describe('Permisos y accesibilidad', () => {
  test.each([['/admin', 'TURISTA', 'Mis trámites'], ['/control', 'SAG', 'Declaraciones juradas']] as const)('%s no abre con el rol %s', async (ruta, rol, titulo) => {
    abrir(ruta, rol);
    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeTruthy();
  });

  const ajustar = async () => {
    abrir('/');
    await u.click(screen.getAllByRole('button', { name: 'Accesibilidad' })[0]);
    await u.click(screen.getByRole('checkbox', { name: /Más contraste/ }));
    expect(document.documentElement.classList.contains('contraste')).toBe(true);
  };

  test('los cambios de accesibilidad se guardan con Guardar y se quitan con Restablecer', async () => {
    await ajustar();
    await boton('Guardar');
    expect(screen.getByText('Guardamos sus cambios.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('accesibilidad')!).contraste).toBe(true);
    await u.click(screen.getAllByRole('button', { name: 'Accesibilidad' })[0]);
    await boton('Restablecer');
    expect(document.documentElement.classList.contains('contraste')).toBe(false);
    expect(JSON.parse(localStorage.getItem('accesibilidad')!).contraste).toBe(false);
  });

  test('cerrar la ventana sin guardar deja la página como estaba', async () => {
    await ajustar();
    await boton('Cerrar');
    expect(document.documentElement.classList.contains('contraste')).toBe(false);
  });

  test('para cambiar el correo pide la contraseña', async () => {
    responder({ '/cuenta': { nombre: 'Camila Soto Rojas', documento: '44444444-4', correo: 'camila@ejemplo.cl', nacionalidad: 'Chile', rol: 'TURISTA', accesoAnterior: null, creado: '2026-12-01T10:00:00' } });
    abrir('/perfil', 'TURISTA');
    await screen.findByDisplayValue('camila@ejemplo.cl');
    expect(screen.queryByLabelText('Confirme con su contraseña')).toBeNull();
    await llenar({ Correo: 'otro@ejemplo.cl' });
    await boton('Guardar');
    expect(screen.getByText('Escriba su contraseña actual.')).toBeTruthy();
    expect(envios()).toHaveLength(0);
    await llenar({ 'Confirme con su contraseña': 'transito2026' });
    await boton('Guardar');
    expect(envios()[0]).toMatchObject(['/cuenta', 'PUT', { correo: 'otro@ejemplo.cl', clave: 'transito2026' }]);
  });

  test('eliminar la cuenta pide la contraseña y cierra la sesión', async () => {
    responder({ '/cuenta': { nombre: 'Camila Soto Rojas', documento: '44444444-4', correo: 'camila@ejemplo.cl', nacionalidad: 'Chile', rol: 'TURISTA', accesoAnterior: null, creado: '2026-12-01T10:00:00' } });
    abrir('/perfil', 'TURISTA');
    await u.click(await screen.findByRole('button', { name: 'Eliminar mi cuenta' }));
    await boton('Eliminar');
    expect(envios()).toHaveLength(0);
    await llenar({ 'Su contraseña': 'transito2026' });
    await boton('Eliminar');
    expect(await screen.findByText('Su cuenta fue eliminada.')).toBeTruthy();
    expect(envios()[0]).toMatchObject(['/cuenta/eliminar', 'POST', { clave: 'transito2026' }]);
  });

  test('Mis trámites muestra los datos de la cuenta', async () => {
    responder({ '/pasajero/tramites': [{ folio: 'VH-482910', tipo: 'VEHICULO', estado: 'PENDIENTE', patente: 'KJWP32', paso: 'Chacalluta', cruce: 'Salida del país', fecha: '2099-01-05', creado: '2026-12-01T10:00:00' }] });
    abrir('/tramites', 'TURISTA');
    expect(await screen.findByText('Nacionalidad')).toBeTruthy();
    expect(screen.getByText('5 de enero de 2099')).toBeTruthy();
    expect(screen.getByText('1 de 1')).toBeTruthy();
    expect(screen.getByText('Primera vez')).toBeTruthy();
  });
});
