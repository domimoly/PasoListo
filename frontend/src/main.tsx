import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { aplicarAjustes } from './componentes/Accesibilidad';
import AvisoDemo from './demo/AvisoDemo';
import { ProveedorSesion } from './util/sesion';
import './index.css';

aplicarAjustes();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ProveedorSesion><App /></ProveedorSesion>
      {import.meta.env.MODE === 'demo' && <AvisoDemo />}
    </BrowserRouter>
  </StrictMode>,
);
