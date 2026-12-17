import { useEffect, useState } from 'react';
import { listarProductos, listarMotivos, listarMovimientos, registrarMovimiento } from '../servicios/api.js';
import FormularioMovimiento from '../componentes/FormularioMovimiento.jsx';
import TablaMovimientos from '../componentes/TablaMovimientos.jsx';
import Alerta from '../componentes/Alerta.jsx';

// Pantalla de movimientos: registrar entradas/salidas y ver el historial.
export default function PaginaMovimientos() {
  const [productos, setProductos] = useState([]);
  const [motivos, setMotivos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [mensaje, setMensaje] = useState({ tipo: 'exito', texto: '' });

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setProductos(await listarProductos());
    setMotivos(await listarMotivos());
    setMovimientos(await listarMovimientos());
  }

  async function guardar(datos) {
    try {
      await registrarMovimiento(datos);
      setMensaje({ tipo: 'exito', texto: 'Movimiento registrado. La existencia se actualizó.' });
      cargar();
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message });
    }
  }

  return (
    <section>
      <h2>Movimientos de inventario</h2>
      <Alerta tipo={mensaje.tipo} mensaje={mensaje.texto} />
      <FormularioMovimiento productos={productos} motivos={motivos} onGuardar={guardar} />
      <h3>Historial</h3>
      <TablaMovimientos movimientos={movimientos} />
    </section>
  );
}
