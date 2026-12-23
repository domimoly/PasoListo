import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

HTMLDialogElement.prototype.showModal ??= function abrir(this: HTMLDialogElement) { this.open = true; };
HTMLDialogElement.prototype.close ??= function cerrar(this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
});
