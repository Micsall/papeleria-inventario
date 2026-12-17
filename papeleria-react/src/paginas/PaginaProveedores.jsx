import { useEffect, useState } from 'react';
import { useSesion } from '../contexto/SesionContexto.jsx';
import { listarProveedores, guardarProveedor, eliminarProveedor } from '../servicios/api.js';
import TablaProveedores from '../componentes/TablaProveedores.jsx';
import FormularioProveedor from '../componentes/FormularioProveedor.jsx';
import Boton from '../componentes/Boton.jsx';
import Alerta from '../componentes/Alerta.jsx';
import ModalConfirmacion from '../componentes/ModalConfirmacion.jsx';

// Pantalla de proveedores. Solo el administrador puede crear, editar y eliminar.
export default function PaginaProveedores() {
  const { usuario } = useSesion();
  const esAdmin = usuario.rol === 'ADMIN';
  const [proveedores, setProveedores] = useState([]);
  const [editando, setEditando] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: 'exito', texto: '' });

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setProveedores(await listarProveedores());
  }

  async function guardar(proveedor) {
    await guardarProveedor(proveedor);
    setMensaje({ tipo: 'exito', texto: 'Proveedor guardado.' });
    setEditando(null);
    cargar();
  }

  async function confirmarEliminar() {
    await eliminarProveedor(porEliminar.id);
    setMensaje({ tipo: 'exito', texto: 'Proveedor eliminado.' });
    setPorEliminar(null);
    cargar();
  }

  return (
    <section>
      <h2>Proveedores</h2>
      <Alerta tipo={mensaje.tipo} mensaje={mensaje.texto} />
      {esAdmin && <Boton onClick={() => setEditando({})}>+ Nuevo proveedor</Boton>}
      {editando && (
        <FormularioProveedor
          key={editando.id ?? 'nuevo'}
          proveedor={editando.id ? editando : null}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      )}
      <TablaProveedores proveedores={proveedores} puedeEditar={esAdmin} onEditar={setEditando} onEliminar={setPorEliminar} />
      <ModalConfirmacion
        abierto={Boolean(porEliminar)}
        mensaje={porEliminar ? '¿Eliminar al proveedor "' + porEliminar.nombre + '"?' : ''}
        onConfirmar={confirmarEliminar}
        onCancelar={() => setPorEliminar(null)}
      />
    </section>
  );
}
