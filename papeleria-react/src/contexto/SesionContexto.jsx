import { createContext, useContext, useState } from 'react';
import { iniciarSesion } from '../servicios/api.js';

// Contexto que comparte la sesión del usuario (nombre y rol) con toda la app.
const SesionContexto = createContext(null);

export function SesionProvider({ children }) {
  // Se recupera la sesión guardada para que no se pierda al recargar la página.
  const [usuario, setUsuario] = useState(() => {
    const guardado = sessionStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  // Valida las credenciales y guarda el usuario; lanza error si son incorrectas.
  async function entrar(nombreUsuario, clave) {
    const encontrado = await iniciarSesion(nombreUsuario, clave);
    setUsuario(encontrado);
    sessionStorage.setItem('usuario', JSON.stringify(encontrado));
  }

  // Cierra la sesión.
  function salir() {
    setUsuario(null);
    sessionStorage.removeItem('usuario');
  }

  return (
    <SesionContexto.Provider value={{ usuario, entrar, salir }}>
      {children}
    </SesionContexto.Provider>
  );
}

// Hook para leer la sesión desde cualquier componente.
export function useSesion() {
  return useContext(SesionContexto);
}
