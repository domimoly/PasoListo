import { expect, test } from 'vitest';
import { paraPdf } from './pdf';

test.each([
  ['João Conceição', 'João Conceição'],
  ['Ana O’Higgins', 'Ana O’Higgins'],
  ['Łukasz Yıldız', 'Lukasz Yildiz'],
  ['Őri Tamás', 'Ori Tamás'],
  ['Joa\u0303o', 'João'],
])('%s se lee bien en el comprobante', (nombre, impreso) => {
  expect(paraPdf(nombre)).toBe(impreso);
});
