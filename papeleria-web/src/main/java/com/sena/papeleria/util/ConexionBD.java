package com.sena.papeleria.util;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Crea las conexiones JDBC a la base de datos papeleria_inventario.
 * Los datos de conexion (url, usuario y clave) se leen del archivo
 * bd.properties, asi la clave no queda escrita en el codigo.
 */
public final class ConexionBD {

    private static final String ARCHIVO_CONFIGURACION = "bd.properties";

    private ConexionBD() {
    }

    /**
     * Abre una conexion nueva. Quien la pide debe cerrarla
     * (se usa con try-with-resources).
     *
     * @return conexion abierta a MySQL
     * @throws SQLException si no se puede conectar o falta la configuracion
     */
    public static Connection obtenerConexion() throws SQLException {
        Properties configuracion = cargarConfiguracion();
        String url = configuracion.getProperty("bd.url");
        String usuario = configuracion.getProperty("bd.usuario");
        String clave = configuracion.getProperty("bd.clave");
        // Dentro de un servidor web (Tomcat) hay que cargar el driver de forma
        // explicita; en la version de consola esto lo hacia Java solo.
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("No se encontro el driver de MySQL (mysql-connector-j) en WEB-INF/lib.", e);
        }
        return DriverManager.getConnection(url, usuario, clave);
    }

    private static Properties cargarConfiguracion() throws SQLException {
        Properties configuracion = new Properties();
        try (InputStream entrada = ConexionBD.class.getClassLoader()
                .getResourceAsStream(ARCHIVO_CONFIGURACION)) {
            if (entrada == null) {
                throw new SQLException("No se encontro el archivo " + ARCHIVO_CONFIGURACION
                        + ". Copie bd.properties.ejemplo como bd.properties y escriba su clave.");
            }
            configuracion.load(entrada);
        } catch (IOException e) {
            throw new SQLException("No se pudo leer " + ARCHIVO_CONFIGURACION, e);
        }
        return configuracion;
    }
}
