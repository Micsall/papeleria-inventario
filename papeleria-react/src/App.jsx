import { Routes, Route, Navigate } from 'react-router-dom';
import BarraNavegacion from './componentes/BarraNavegacion.jsx';
import RutaProtegida from './componentes/RutaProtegida.jsx';
import PaginaLogin from './paginas/PaginaLogin.jsx';
import PaginaProductos from './paginas/PaginaProductos.jsx';
import PaginaMovimientos from './paginas/PaginaMovimientos.jsx';
import PaginaProveedores from './paginas/PaginaProveedores.jsx';
import PaginaNoEncontrada from './paginas/PaginaNoEncontrada.jsx';

// Componente raíz: dibuja la barra de navegación y define las rutas.
export default function App() {
  return (
    <>
      <BarraNavegacion />
      <main className="contenedor">
        <Routes>
          <Route path="/login" element={<PaginaLogin />} />
          <Route path="/" element={<Navigate to="/productos" replace />} />
          <Route element={<RutaProtegida />}>
            <Route path="/productos" element={<PaginaProductos />} />
            <Route path="/movimientos" element={<PaginaMovimientos />} />
            <Route path="/proveedores" element={<PaginaProveedores />} />
          </Route>
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>
    </>
  );
}
