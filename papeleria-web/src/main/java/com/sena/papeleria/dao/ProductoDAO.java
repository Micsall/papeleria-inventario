package com.sena.papeleria.dao;

import com.sena.papeleria.modelo.Producto;
import com.sena.papeleria.util.ConexionBD;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * Acceso a datos de la tabla producto: operaciones CRUD con JDBC.
 * Cada metodo abre su conexion, ejecuta una sentencia preparada y la cierra.
 * Se usan sentencias preparadas (PreparedStatement) para evitar inyeccion SQL.
 */
public class ProductoDAO {

    private static final String SQL_SELECCION =
            "SELECT p.id_producto, p.codigo, p.nombre, p.id_categoria, c.nombre AS nombre_categoria, "
            + "p.precio_compra, p.precio_venta, p.stock_minimo, p.existencia, p.estado "
            + "FROM producto p JOIN categoria c ON c.id_categoria = p.id_categoria ";

    private static final String SQL_INSERTAR =
            "INSERT INTO producto (codigo, nombre, id_categoria, precio_compra, precio_venta, stock_minimo) "
            + "VALUES (?, ?, ?, ?, ?, ?)";

    private static final String SQL_ACTUALIZAR =
            "UPDATE producto SET codigo = ?, nombre = ?, id_categoria = ?, "
            + "precio_compra = ?, precio_venta = ?, stock_minimo = ? WHERE id_producto = ?";

    private static final String SQL_CAMBIAR_ESTADO =
            "UPDATE producto SET estado = ? WHERE id_producto = ?";

    private static final String SQL_ELIMINAR =
            "DELETE FROM producto WHERE id_producto = ?";

    /**
     * CREATE: inserta un producto. La existencia no se envia porque
     * la base de datos la deja siempre en 0 (regla RN13).
     *
     * @return el id que la base de datos le asigno al producto
     */
    public int insertar(Producto producto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_INSERTAR,
                     Statement.RETURN_GENERATED_KEYS)) {
            sentencia.setString(1, producto.getCodigo());
            sentencia.setString(2, producto.getNombre());
            sentencia.setInt(3, producto.getIdCategoria());
            sentencia.setBigDecimal(4, producto.getPrecioCompra());
            sentencia.setBigDecimal(5, producto.getPrecioVenta());
            sentencia.setInt(6, producto.getStockMinimo());
            sentencia.executeUpdate();
            try (ResultSet claves = sentencia.getGeneratedKeys()) {
                return claves.next() ? claves.getInt(1) : 0;
            }
        }
    }

    /** READ: lista todos los productos ordenados por codigo. */
    public List<Producto> listarTodos() throws SQLException {
        List<Producto> productos = new ArrayList<>();
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_SELECCION + "ORDER BY p.codigo");
             ResultSet resultado = sentencia.executeQuery()) {
            while (resultado.next()) {
                productos.add(convertirFila(resultado));
            }
        }
        return productos;
    }

    /** READ: busca por parte del codigo o del nombre. */
    public List<Producto> buscarPorTexto(String texto) throws SQLException {
        List<Producto> productos = new ArrayList<>();
        String patron = "%" + texto + "%";
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(
                     SQL_SELECCION + "WHERE p.codigo LIKE ? OR p.nombre LIKE ? ORDER BY p.codigo")) {
            sentencia.setString(1, patron);
            sentencia.setString(2, patron);
            try (ResultSet resultado = sentencia.executeQuery()) {
                while (resultado.next()) {
                    productos.add(convertirFila(resultado));
                }
            }
        }
        return productos;
    }

    /** READ: busca un producto por su id; devuelve null si no existe. */
    public Producto buscarPorId(int idProducto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(
                     SQL_SELECCION + "WHERE p.id_producto = ?")) {
            sentencia.setInt(1, idProducto);
            try (ResultSet resultado = sentencia.executeQuery()) {
                return resultado.next() ? convertirFila(resultado) : null;
            }
        }
    }

    /**
     * UPDATE: modifica los datos del producto. No toca la existencia
     * ni el estado.
     *
     * @return true si se actualizo una fila
     */
    public boolean actualizar(Producto producto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_ACTUALIZAR)) {
            sentencia.setString(1, producto.getCodigo());
            sentencia.setString(2, producto.getNombre());
            sentencia.setInt(3, producto.getIdCategoria());
            sentencia.setBigDecimal(4, producto.getPrecioCompra());
            sentencia.setBigDecimal(5, producto.getPrecioVenta());
            sentencia.setInt(6, producto.getStockMinimo());
            sentencia.setInt(7, producto.getIdProducto());
            return sentencia.executeUpdate() > 0;
        }
    }

    /**
     * UPDATE: cambia el estado a ACTIVO o INACTIVO. La base de datos no
     * deja inactivar un producto que todavia tiene existencia (regla RN10).
     */
    public boolean cambiarEstado(int idProducto, String estado) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_CAMBIAR_ESTADO)) {
            sentencia.setString(1, estado);
            sentencia.setInt(2, idProducto);
            return sentencia.executeUpdate() > 0;
        }
    }

    /**
     * DELETE: elimina el producto. Si ya tiene movimientos, la llave foranea
     * lo impide y se lanza una SQLException; en ese caso se debe inactivar.
     *
     * @return true si se elimino una fila
     */
    public boolean eliminar(int idProducto) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_ELIMINAR)) {
            sentencia.setInt(1, idProducto);
            return sentencia.executeUpdate() > 0;
        }
    }

    private Producto convertirFila(ResultSet resultado) throws SQLException {
        Producto producto = new Producto();
        producto.setIdProducto(resultado.getInt("id_producto"));
        producto.setCodigo(resultado.getString("codigo"));
        producto.setNombre(resultado.getString("nombre"));
        producto.setIdCategoria(resultado.getInt("id_categoria"));
        producto.setNombreCategoria(resultado.getString("nombre_categoria"));
        producto.setPrecioCompra(resultado.getBigDecimal("precio_compra"));
        producto.setPrecioVenta(resultado.getBigDecimal("precio_venta"));
        producto.setStockMinimo(resultado.getInt("stock_minimo"));
        producto.setExistencia(resultado.getInt("existencia"));
        producto.setEstado(resultado.getString("estado"));
        return producto;
    }
}
