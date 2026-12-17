import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { SesionProvider } from './contexto/SesionContexto.jsx';
import './estilos.css';

// Punto de entrada: monta la aplicación dentro del <div id="root">.
// BrowserRouter habilita la navegación y SesionProvider comparte el usuario.
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <App />
      </SesionProvider>
    </BrowserRouter>
  </React.StrictMode>
);
