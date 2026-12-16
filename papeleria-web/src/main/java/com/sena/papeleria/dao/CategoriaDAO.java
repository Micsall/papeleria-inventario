package com.sena.papeleria.dao;

import com.sena.papeleria.modelo.Categoria;
import com.sena.papeleria.util.ConexionBD;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Acceso a datos de la tabla categoria (solo consulta; se usa para elegir
 * la categoria de un producto).
 */
public class CategoriaDAO {

    private static final String SQL_LISTAR =
            "SELECT id_categoria, nombre FROM categoria ORDER BY nombre";

    private static final String SQL_EXISTE =
            "SELECT COUNT(*) FROM categoria WHERE id_categoria = ?";

    public List<Categoria> listarTodas() throws SQLException {
        List<Categoria> categorias = new ArrayList<>();
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_LISTAR);
             ResultSet resultado = sentencia.executeQuery()) {
            while (resultado.next()) {
                categorias.add(new Categoria(resultado.getInt("id_categoria"),
                        resultado.getString("nombre")));
            }
        }
        return categorias;
    }

    public boolean existe(int idCategoria) throws SQLException {
        try (Connection conexion = ConexionBD.obtenerConexion();
             PreparedStatement sentencia = conexion.prepareStatement(SQL_EXISTE)) {
            sentencia.setInt(1, idCategoria);
            try (ResultSet resultado = sentencia.executeQuery()) {
                return resultado.next() && resultado.getInt(1) > 0;
            }
        }
    }
}
