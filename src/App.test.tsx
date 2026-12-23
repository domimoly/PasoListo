import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import App from './App';

const u = userEvent.setup();
const boton = (nombre: string | RegExp) => u.click(screen.getByRole('button', { name: nombre }));
const ver = (texto: string | RegExp) => expect(screen.getByText(texto)).toBeTruthy();

const llenar = async (campos: Record<string, string>) => {
  for (const [etiqueta, valor] of Object.entries(campos)) {
    const campo = screen.getByLabelText(etiqueta);
    await u.clear(campo);
    if (valor) await u.type(campo, valor);
  }
};

const entrar = async (rut = '11.111.111-1', clave = 'admin1234') => {
  await llenar({ RUT: rut, 'Contraseña': clave });
  await boton('Iniciar Sesión');
};

const haceAnios = (n: number) => `${new Date().getFullYear() - n}-01-01`;

beforeEach(() => { render(<App />); });
afterEach(cleanup);

describe('Inicio de sesión', () => {
  test('CP-001 entra con credenciales válidas', async () => {
    await entrar();
    ver('¡Hola, Oficial de prueba!');
  });

  test.each([['CP-002', '111111111'], ['CP-003', '224-3']])('%s rechaza el RUT %s', async (_, rut) => {
    await entrar(rut);
    ver(/RUT inválido/);
  });

  test('CP-004 rechaza la contraseña vacía', async () => {
    await entrar('11.111.111-1', '');
    ver('Ingrese su contraseña.');
  });

  test('CP-005 rechaza credenciales incorrectas sin decir cuál falló', async () => {
    await entrar('11.111.111-1', 'clave_incorrecta');
    ver('RUT o contraseña incorrectos.');
    await entrar('12.345.678-5', 'admin1234');
    ver('RUT o contraseña incorrectos.');
  });
});

describe('Olvidé mi contraseña', () => {
  const recuperar = async (codigo: string, nueva: string, repetida: string) => {
    await boton('¿Olvidaste tu contraseña?');
    await u.type(screen.getByLabelText('Dígito 1'), codigo[0]);
    await u.keyboard(codigo.slice(1));
    await llenar({ 'Nueva contraseña': nueva, 'Repita la contraseña': repetida });
    await boton('Confirmar nueva contraseña');
  };

  test('CP-006 la contraseña nueva reemplaza a la anterior', async () => {
    await recuperar('1234', 'nueva123', 'nueva123');
    ver(/Contraseña actualizada/);
    await boton('Volver al inicio');
    await entrar('11.111.111-1', 'admin1234');
    ver('RUT o contraseña incorrectos.');
    await entrar('11.111.111-1', 'nueva123');
    ver('¡Hola, Oficial de prueba!');
  });

  test.each([
    ['CP-007', '9999', 'nueva123', 'nueva123', 'Código incorrecto. Intente nuevamente.'],
    ['CP-008', '1234', 'abc123', 'xyz999', 'Las contraseñas no coinciden.'],
    ['Extra', '1234', 'abc', 'abc', 'La nueva contraseña debe tener al menos 6 caracteres.'],
  ])('%s rechaza %s / %s / %s', async (_, codigo, nueva, repetida, mensaje) => {
    await recuperar(codigo, nueva, repetida);
    ver(mensaje);
  });
});

describe('Con sesión iniciada', () => {
  beforeEach(() => entrar());

  test('CP-009 cada módulo abre y vuelve al panel', async () => {
    for (const [tarjeta, titulo] of [
      [/Validar Identidad/, 'Validar Identidad'],
      [/Registrar Menor/, 'Registrar Menor de Edad'],
      [/Verificar Documento Notarial/, 'Verificar Documento Notarial'],
    ] as const) {
      await boton(tarjeta);
      expect(screen.getByRole('heading', { name: titulo })).toBeTruthy();
      await boton('Volver al Menú');
      ver('Procedimientos operativos');
    }
  });

  test('CP-022 cierra la sesión', async () => {
    await boton('Cerrar Sesión');
    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeTruthy();
    expect((screen.getByLabelText('RUT') as HTMLInputElement).value).toBe('');
  });

  describe('Validar identidad', () => {
    beforeEach(() => boton(/Validar Identidad/));

    const validar = async (numero: string, nombre: string, tipo = 'Cédula de Identidad') => {
      await u.selectOptions(screen.getByLabelText('Tipo de documento'), tipo);
      await llenar({ 'Número de documento': numero, 'Nombre completo del pasajero': nombre });
      await boton('Verificar Documento');
    };

    test('CP-010 cédula vigente', async () => {
      await validar('12.345.678-5', 'Juan Pérez Rojas');
      ver(/Documento VIGENTE/);
    });

    test('CP-011 rechaza la cédula inválida', async () => {
      await validar('asdasd', 'Juan Pérez');
      ver(/RUT inválido/);
    });

    test('CP-012 pasaporte vigente', async () => {
      await validar('AB123456', 'María López', 'Pasaporte');
      ver(/Documento VIGENTE/);
    });

    test('CP-013 rechaza el nombre corto', async () => {
      await validar('12.345.678-5', 'sss');
      ver(/Ingrese un nombre válido/);
    });

    test('avisa la alerta con o sin puntos en el RUT', async () => {
      await validar('99.999.999-9', 'Juan Pérez Rojas');
      ver(/ALERTA/);
      await validar('99999999-9', 'Juan Pérez Rojas');
      ver(/ALERTA/);
    });

    test('el resultado se borra al cambiar un dato', async () => {
      await validar('12.345.678-5', 'Juan Pérez Rojas');
      await u.type(screen.getByLabelText('Nombre completo del pasajero'), 's');
      expect(screen.queryByRole('status')).toBeNull();
    });
  });

  describe('Registrar menor', () => {
    beforeEach(() => boton(/Registrar Menor/));

    const registrar = async (cambios: Record<string, string> = {}) => {
      await llenar({
        'Nombre completo del menor': 'Sofía Soto Rojas',
        'Documento del menor': '23.456.789-6',
        'Fecha de nacimiento': haceAnios(10),
        'Nombre del acompañante adulto': 'Carlos Soto Díaz',
        'Documento del adulto': '14.567.890-0',
        ...cambios,
      });
      await boton('Registrar Tránsito de Menor');
    };

    test('CP-014 registra y entrega un folio', async () => {
      await registrar();
      ver('Menor registrado: salida del país.');
      ver(/Folio: #\d{7}/);
    });

    test.each([
      ['CP-015', { 'Nombre completo del menor': 'sss' }, /Ingrese un nombre válido/],
      ['CP-016', { 'Fecha de nacimiento': '2000-01-01' }, /menor de 18 años\./],
      ['CP-017', { 'Documento del adulto': '1111' }, /Documento inválido/],
      ['Extra', { 'Documento del adulto': '23456789-6' }, /mismo documento del menor/],
    ])('%s rechaza %o', async (_, cambios, mensaje) => {
      await registrar(cambios as Record<string, string>);
      ver(mensaje);
      expect(screen.queryByText(/Folio:/)).toBeNull();
    });
  });

  describe('Verificar documento notarial', () => {
    beforeEach(() => boton(/Verificar Documento Notarial/));

    const verificar = async (cambios: Record<string, string> = {}) => {
      await llenar({
        'Número de escritura o folio': '12345',
        'Nombre del menor': 'Sofía Soto Rojas',
        'Nombre del notario o la notaría': 'Notaría N° 12',
        'Fecha de firma': haceAnios(1),
        ...cambios,
      });
      await boton('Verificar Autorización');
    };

    test('CP-018 autorización válida', async () => {
      await verificar();
      ver(/Autorización VÁLIDA/);
    });

    test.each([
      ['CP-019', { 'Número de escritura o folio': 'AB12' }, /entre 4 y 10 dígitos/],
      ['CP-020', { 'Fecha de firma': haceAnios(-2) }, /no puede ser futura/],
      ['CP-021', { 'Fecha de firma': haceAnios(12) }, /más de 10 años/],
      ['Extra', { 'Número de escritura o folio': '0000' }, /RECHAZADA/],
    ])('%s rechaza %o', async (_, cambios, mensaje) => {
      await verificar(cambios as Record<string, string>);
      ver(mensaje);
    });
  });
});
