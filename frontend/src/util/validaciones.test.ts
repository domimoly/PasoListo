import { expect, test } from 'vitest';
import { edad, errorFechaNotarial, errorNacimiento, folioValido, mismoDocumento, nombreValido, pasaporteValido, rutValido } from './validaciones';

test.each(['12.345.678-5', '12345678-5', '11.111.111-1', '1.000.005-K', '1000005-k'])('acepta el RUT %s', (rut) => {
  expect(rutValido(rut)).toBe(true);
});

test.each(['12.345.678-9', '123456785', '224-3', 'asdasd', ''])('rechaza el RUT "%s"', (rut) => {
  expect(rutValido(rut)).toBe(false);
});

test('compara documentos sin importar el formato', () => {
  expect(mismoDocumento('12.345.678-5', '12345678-5')).toBe(true);
  expect(mismoDocumento('ab123456', 'AB123456')).toBe(true);
  expect(mismoDocumento('12.345.678-5', '11.111.111-1')).toBe(false);
});

test('pasaporte, nombre y folio', () => {
  expect(pasaporteValido('AB123456')).toBe(true);
  expect(pasaporteValido('A1')).toBe(false);
  expect(nombreValido('Juan Pérez Rojas')).toBe(true);
  expect(nombreValido('sss')).toBe(false);
  expect(nombreValido('sss123')).toBe(false);
  expect(folioValido('12345')).toBe(true);
  expect(folioValido('123')).toBe(false);
  expect(folioValido('AB12')).toBe(false);
});

test.each(['João Conceição', 'Jean-Pierre Roy', "Ana O'Higgins", 'Ana O’Higgins', 'Łukasz Kowalski', 'Li Na', 'Joa\u0303o Silva'])('acepta el nombre %s', (nombre) => {
  expect(nombreValido(nombre)).toBe(true);
});

test.each(['-----', "' ' '", 'Ana 2 Soto', 'Ana <b>Soto', 'Ana', 'a'.repeat(101)])('rechaza el nombre "%s"', (nombre) => {
  expect(nombreValido(nombre)).toBe(false);
});

test('la mayoría de edad se cumple el día del cumpleaños', () => {
  const hoy = new Date(2026, 5, 15, 9);
  expect(edad('2008-06-15', hoy)).toBe(18);
  expect(edad('2008-06-16', hoy)).toBe(17);
  expect(errorNacimiento('2008-06-15', hoy)).toMatch('menor de 18');
  expect(errorNacimiento('2008-06-16', hoy)).toBe('');
  expect(errorNacimiento('2026-06-16', hoy)).toMatch('futura');
});

test('el documento notarial dura 10 años', () => {
  const hoy = new Date(2026, 5, 15, 9);
  expect(errorFechaNotarial('2026-06-15', hoy)).toBe('');
  expect(errorFechaNotarial('2016-06-15', hoy)).toBe('');
  expect(errorFechaNotarial('2016-06-14', hoy)).toMatch('antiguo');
  expect(errorFechaNotarial('2026-06-16', hoy)).toMatch('futura');
});
