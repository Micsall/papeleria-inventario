package com.sena.papeleria.app;

import com.sena.papeleria.dao.CategoriaDAO;
import com.sena.papeleria.dao.ProductoDAO;
import com.sena.papeleria.modelo.Categoria;
import com.sena.papeleria.modelo.Producto;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;
import java.util.Scanner;

/**
 * Programa de consola (stand-alone) del modulo de productos.
 * Permite insertar, consultar, actualizar y eliminar productos
 * conectandose a MySQL por medio de JDBC.
 */
public class Principal {

    private static final int LONGITUD_MAXIMA_CODIGO = 20;
    private static final int LONGITUD_MAXIMA_NOMBRE = 100;

    private final Scanner teclado = new Scanner(System.in, "UTF-8");
    private final ProductoDAO productoDAO = new ProductoDAO();
    private final CategoriaDAO categoriaDAO = new CategoriaDAO();

    public static void main(String[] args) {
        new Principal().ejecutar();
    }

    private void ejecutar() {
        int opcion;
        do {
            mostrarMenu();
            opcion = leerEntero("Elija una opcion: ", 0, 7);
            try {
                procesarOpcion(opcion);
            } catch (SQLException e) {
                System.out.println("ERROR: " + traducirError(e));
            }
        } while (opcion != 0);
        System.out.println("Hasta pronto.");
    }

    /**
     * Convierte los errores tecnicos mas comunes en mensajes claros.
     * 1062 es el codigo de MySQL para valor duplicado (llave unica).
     */
    private String traducirError(SQLException e) {
        if (e.getErrorCode() == 1062 || "23505".equals(e.getSQLState())) {
            return "Ya existe un producto con ese codigo.";
        }
        return e.getMessage();
    }

    private void mostrarMenu() {
        System.out.println();
        System.out.println("===== PAPELERIA - MODULO DE PRODUCTOS =====");
        System.out.println("1. Insertar producto");
        System.out.println("2. Listar productos");
        System.out.println("3. Buscar productos por codigo o nombre");
        System.out.println("4. Actualizar producto");
        System.out.println("5. Eliminar producto");
        System.out.println("6. Activar o inactivar producto");
        System.out.println("7. Listar categorias");
        System.out.println("0. Salir");
    }

    private void procesarOpcion(int opcion) throws SQLException {
        switch (opcion) {
            case 1:
                insertarProducto();
                break;
            case 2:
                mostrarProductos(productoDAO.listarTodos());
                break;
            case 3:
                buscarProductos();
                break;
            case 4:
                actualizarProducto();
                break;
            case 5:
                eliminarProducto();
                break;
            case 6:
                cambiarEstadoProducto();
                break;
            case 7:
                listarCategorias();
                break;
            default:
                break;
        }
    }

    // ------------------------------------------------------------------
    // Operaciones CRUD
    // ------------------------------------------------------------------

    private void insertarProducto() throws SQLException {
        System.out.println("--- Nuevo producto ---");
        Producto producto = new Producto();
        producto.setCodigo(leerCodigo("Codigo (letras, numeros y guion): ", null));
        producto.setNombre(leerTexto("Nombre: ", LONGITUD_MAXIMA_NOMBRE, null));
        listarCategorias();
        producto.setIdCategoria(leerCategoria("Id de la categoria: "));
        producto.setPrecioCompra(leerPrecio("Precio de compra: ", null));
        producto.setPrecioVenta(leerPrecio("Precio de venta: ", null));
        producto.setStockMinimo(leerEntero("Stock minimo: ", 0, 1000000));

        int idNuevo = productoDAO.insertar(producto);
        System.out.println("Producto creado con id " + idNuevo + " y existencia 0.");
    }

    private void buscarProductos() throws SQLException {
        String texto = leerTexto("Texto a buscar: ", LONGITUD_MAXIMA_NOMBRE, null);
        mostrarProductos(productoDAO.buscarPorTexto(texto));
    }

    private void actualizarProducto() throws SQLException {
        Producto actual = pedirProductoExistente("Id del producto a actualizar: ");
        if (actual == null) {
            return;
        }
        System.out.println("Deje vacio y pulse Enter para conservar el valor actual.");
        actual.setCodigo(leerCodigo("Codigo [" + actual.getCodigo() + "]: ", actual.getCodigo()));
        actual.setNombre(leerTexto("Nombre [" + actual.getNombre() + "]: ", LONGITUD_MAXIMA_NOMBRE, actual.getNombre()));
        listarCategorias();
        actual.setIdCategoria(leerCategoriaOpcional("Id de la categoria [" + actual.getIdCategoria() + "]: ",
                actual.getIdCategoria()));
        actual.setPrecioCompra(leerPrecio("Precio de compra [" + actual.getPrecioCompra() + "]: ", actual.getPrecioCompra()));
        actual.setPrecioVenta(leerPrecio("Precio de venta [" + actual.getPrecioVenta() + "]: ", actual.getPrecioVenta()));
        actual.setStockMinimo(leerEnteroOpcional("Stock minimo [" + actual.getStockMinimo() + "]: ",
                0, 1000000, actual.getStockMinimo()));

        if (productoDAO.actualizar(actual)) {
            System.out.println("Producto actualizado.");
        } else {
            System.out.println("No se actualizo ningun producto.");
        }
    }

    private void eliminarProducto() throws SQLException {
        Producto producto = pedirProductoExistente("Id del producto a eliminar: ");
        if (producto == null) {
            return;
        }
        String respuesta = leerTexto("Escriba SI para eliminar '" + producto.getNombre() + "': ", 5, null);
        if (!"SI".equalsIgnoreCase(respuesta)) {
            System.out.println("Eliminacion cancelada.");
            return;
        }
        try {
            productoDAO.eliminar(producto.getIdProducto());
            System.out.println("Producto eliminado.");
        } catch (SQLException e) {
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                System.out.println("No se puede eliminar: el producto ya tiene movimientos. "
                        + "Use la opcion 6 para inactivarlo.");
            } else {
                throw e;
            }
        }
    }

    private void cambiarEstadoProducto() throws SQLException {
        Producto producto = pedirProductoExistente("Id del producto: ");
        if (producto == null) {
            return;
        }
        String nuevoEstado = "ACTIVO".equals(producto.getEstado()) ? "INACTIVO" : "ACTIVO";
        productoDAO.cambiarEstado(producto.getIdProducto(), nuevoEstado);
        System.out.println("El producto ahora esta " + nuevoEstado + ".");
    }

    private void listarCategorias() throws SQLException {
        List<Categoria> categorias = categoriaDAO.listarTodas();
        System.out.println("--- Categorias ---");
        for (Categoria categoria : categorias) {
            System.out.println(categoria.getIdCategoria() + " - " + categoria.getNombre());
        }
    }

    // ------------------------------------------------------------------
    // Presentacion
    // ------------------------------------------------------------------

    private void mostrarProductos(List<Producto> productos) {
        if (productos.isEmpty()) {
            System.out.println("No hay productos para mostrar.");
            return;
        }
        System.out.printf("%-4s %-10s %-34s %-18s %9s %9s %5s %5s %-8s%n",
                "ID", "CODIGO", "NOMBRE", "CATEGORIA", "COMPRA", "VENTA", "MIN", "EXIST", "ESTADO");
        for (Producto p : productos) {
            System.out.printf("%-4d %-10s %-34s %-18s %9s %9s %5d %5d %-8s%n",
                    p.getIdProducto(), p.getCodigo(), recortar(p.getNombre(), 34),
                    recortar(p.getNombreCategoria(), 18), p.getPrecioCompra().toPlainString(),
                    p.getPrecioVenta().toPlainString(), p.getStockMinimo(), p.getExistencia(), p.getEstado());
        }
        System.out.println(productos.size() + " producto(s).");
    }

    private String recortar(String texto, int largo) {
        return texto.length() <= largo ? texto : texto.substring(0, largo - 1) + ".";
    }

    // ------------------------------------------------------------------
    // Lectura y validacion de datos del teclado
    // ------------------------------------------------------------------

    private Producto pedirProductoExistente(String mensaje) throws SQLException {
        int id = leerEntero(mensaje, 1, Integer.MAX_VALUE);
        Producto producto = productoDAO.buscarPorId(id);
        if (producto == null) {
            System.out.println("No existe un producto con id " + id + ".");
        }
        return producto;
    }

    private int leerEntero(String mensaje, int minimo, int maximo) {
        while (true) {
            System.out.print(mensaje);
            String linea = teclado.nextLine().trim();
            try {
                int valor = Integer.parseInt(linea);
                if (valor >= minimo && valor <= maximo) {
                    return valor;
                }
                System.out.println("Escriba un numero entero entre " + minimo + " y " + maximo + ".");
            } catch (NumberFormatException e) {
                System.out.println("Valor no valido: escriba solo numeros enteros.");
            }
        }
    }

    private int leerEnteroOpcional(String mensaje, int minimo, int maximo, int valorActual) {
        while (true) {
            System.out.print(mensaje);
            String linea = teclado.nextLine().trim();
            if (linea.isEmpty()) {
                return valorActual;
            }
            try {
                int valor = Integer.parseInt(linea);
                if (valor >= minimo && valor <= maximo) {
                    return valor;
                }
                System.out.println("Escriba un numero entero entre " + minimo + " y " + maximo + ".");
            } catch (NumberFormatException e) {
                System.out.println("Valor no valido: escriba solo numeros enteros.");
            }
        }
    }

    private BigDecimal leerPrecio(String mensaje, BigDecimal valorActual) {
        while (true) {
            System.out.print(mensaje);
            String linea = teclado.nextLine().trim();
            if (linea.isEmpty() && valorActual != null) {
                return valorActual;
            }
            try {
                BigDecimal valor = new BigDecimal(linea);
                if (valor.signum() >= 0 && valor.compareTo(new BigDecimal("99999999")) <= 0) {
                    return valor;
                }
                System.out.println("El precio debe ser 0 o mayor y no pasar de 99999999.");
            } catch (NumberFormatException e) {
                System.out.println("Valor no valido: escriba un numero, por ejemplo 3200 o 3200.50.");
            }
        }
    }

    private String leerTexto(String mensaje, int largoMaximo, String valorActual) {
        while (true) {
            System.out.print(mensaje);
            String linea = teclado.nextLine().trim();
            if (linea.isEmpty() && valorActual != null) {
                return valorActual;
            }
            if (linea.isEmpty()) {
                System.out.println("Este dato es obligatorio.");
            } else if (linea.length() > largoMaximo) {
                System.out.println("Maximo " + largoMaximo + " caracteres.");
            } else {
                return linea;
            }
        }
    }

    private String leerCodigo(String mensaje, String valorActual) {
        while (true) {
            String codigo = leerTexto(mensaje, LONGITUD_MAXIMA_CODIGO, valorActual);
            if (codigo.matches("[A-Za-z0-9-]+")) {
                return codigo.toUpperCase();
            }
            System.out.println("El codigo solo admite letras, numeros y guion (sin espacios ni simbolos).");
        }
    }

    private int leerCategoria(String mensaje) throws SQLException {
        while (true) {
            int id = leerEntero(mensaje, 1, Integer.MAX_VALUE);
            if (categoriaDAO.existe(id)) {
                return id;
            }
            System.out.println("Esa categoria no existe. Elija un id de la lista.");
        }
    }

    private int leerCategoriaOpcional(String mensaje, int valorActual) throws SQLException {
        while (true) {
            int id = leerEnteroOpcional(mensaje, 1, Integer.MAX_VALUE, valorActual);
            if (categoriaDAO.existe(id)) {
                return id;
            }
            System.out.println("Esa categoria no existe. Elija un id de la lista.");
        }
    }
}
