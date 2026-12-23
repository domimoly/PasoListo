import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { aplicarAjustes } from './componentes/Accesibilidad';
import { ProveedorSesion } from './util/sesion';
import './index.css';

aplicarAjustes();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorSesion><App /></ProveedorSesion>
    </BrowserRouter>
  </StrictMode>,
);
