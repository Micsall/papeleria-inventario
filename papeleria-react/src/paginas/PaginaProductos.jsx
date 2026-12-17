import { useEffect, useState } from 'react';
import { useSesion } from '../contexto/SesionContexto.jsx';
import { listarProductos, listarCategorias, guardarProducto, eliminarProducto } from '../servicios/api.js';
import BarraBusqueda from '../componentes/BarraBusqueda.jsx';
import FiltroCategoria from '../componentes/FiltroCategoria.jsx';
import ResumenStockBajo from '../componentes/ResumenStockBajo.jsx';
import TablaProductos from '../componentes/TablaProductos.jsx';
import FormularioProducto from '../componentes/FormularioProducto.jsx';
import Boton from '../componentes/Boton.jsx';
import Alerta from '../componentes/Alerta.jsx';
import ModalConfirmacion from '../componentes/ModalConfirmacion.jsx';

// Pantalla de productos: busca, filtra, crea, edita y elimina.
export default function PaginaProductos() {
  const { usuario } = useSesion();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [editando, setEditando] = useState(null); // null = sin formulario, {} = nuevo
  const [porEliminar, setPorEliminar] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: 'exito', texto: '' });

  // Carga los datos una vez, cuando la pantalla aparece.
  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setProductos(await listarProductos());
    setCategorias(await listarCategorias());
  }

  async function guardar(producto) {
    try {
      await guardarProducto(producto);
      setMensaje({ tipo: 'exito', texto: 'Producto guardado correctamente.' });
      setEditando(null);
      cargar();
    } catch (e) {
      // Aquí llegan los mensajes de las reglas (RN10, código repetido).
      setMensaje({ tipo: 'error', texto: e.message });
    }
  }

  async function confirmarEliminar() {
    try {
      await eliminarProducto(porEliminar.id);
      setMensaje({ tipo: 'exito', texto: 'Producto eliminado.' });
      cargar();
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message });
    }
    setPorEliminar(null);
  }

  // Filtra por texto (código o nombre) y por categoría.
  const visibles = productos.filter((p) => {
    const coincideTexto = (p.codigo + ' ' + p.nombre).toLowerCase().includes(texto.toLowerCase());
    const coincideCategoria = !categoria || p.categoriaId === Number(categoria);
    return coincideTexto && coincideCategoria;
  });

  return (
    <section>
      <h2>Productos</h2>
      <ResumenStockBajo productos={productos} />
      <Alerta tipo={mensaje.tipo} mensaje={mensaje.texto} />
      <div className="herramientas">
        <BarraBusqueda valor={texto} onCambio={setTexto} placeholder="Buscar por código o nombre..." />
        <FiltroCategoria categorias={categorias} valor={categoria} onCambio={setCategoria} />
        <Boton onClick={() => { setMensaje({ texto: '' }); setEditando({}); }}>+ Nuevo producto</Boton>
      </div>
      {editando && (
        <FormularioProducto
          key={editando.id ?? 'nuevo'}
          producto={editando.id ? editando : null}
          categorias={categorias}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      )}
      <TablaProductos
        productos={visibles}
        categorias={categorias}
        puedeEliminar={usuario.rol === 'ADMIN'}
        onEditar={(p) => { setMensaje({ texto: '' }); setEditando(p); }}
        onEliminar={setPorEliminar}
      />
      <ModalConfirmacion
        abierto={Boolean(porEliminar)}
        mensaje={porEliminar ? '¿Eliminar el producto "' + porEliminar.nombre + '"?' : ''}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setPorEliminar(null)}
      />
    </section>
  );
}
