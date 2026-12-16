package com.sena.papeleria.controlador;

import com.sena.papeleria.dao.CategoriaDAO;
import com.sena.papeleria.dao.ProductoDAO;
import com.sena.papeleria.modelo.Producto;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

/**
 * Servlet del modulo de productos (controlador).
 *
 * doGet  -> consultas: listar, buscar (parametro q) y abrir el formulario.
 * doPost -> acciones que cambian datos: guardar (insertar/actualizar),
 *           eliminar y cambiar estado.
 *
 * Despues de cada POST exitoso se redirige al listado (patron
 * Post-Redirect-Get) para que al recargar la pagina no se repita la accion.
 * Las vistas son paginas JSP ubicadas en WEB-INF/jsp.
 */
@WebServlet(name = "ProductoServlet", urlPatterns = {"/productos"})
public class ProductoServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;
    private static final String VISTA_LISTADO = "/WEB-INF/jsp/productos.jsp";
    private static final String VISTA_FORMULARIO = "/WEB-INF/jsp/formulario.jsp";

    private final ProductoDAO productoDAO = new ProductoDAO();
    private final CategoriaDAO categoriaDAO = new CategoriaDAO();

    // ------------------------------------------------------------------
    // GET: leer datos y mostrar paginas
    // ------------------------------------------------------------------
    @Override
    protected void doGet(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws ServletException, IOException {
        solicitud.setCharacterEncoding("UTF-8");
        String accion = solicitud.getParameter("accion");
        if (accion == null) {
            accion = "listar";
        }
        try {
            switch (accion) {
                case "nuevo":
                    mostrarFormulario(solicitud, respuesta, new Producto());
                    break;
                case "editar":
                    editar(solicitud, respuesta);
                    break;
                default:
                    listar(solicitud, respuesta);
                    break;
            }
        } catch (SQLException e) {
            mostrarErrorListado(solicitud, respuesta, traducirError(e));
        }
    }

    private void listar(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        String texto = solicitud.getParameter("q");
        if (texto != null && !texto.trim().isEmpty()) {
            texto = texto.trim();
            solicitud.setAttribute("productos", productoDAO.buscarPorTexto(texto));
            solicitud.setAttribute("busqueda", texto);
        } else {
            solicitud.setAttribute("productos", productoDAO.listarTodos());
        }
        pasarMensajeDeSesion(solicitud);
        solicitud.getRequestDispatcher(VISTA_LISTADO).forward(solicitud, respuesta);
    }

    private void editar(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        Integer id = leerEntero(solicitud.getParameter("id"));
        Producto producto = id == null ? null : productoDAO.buscarPorId(id);
        if (producto == null) {
            mostrarErrorListado(solicitud, respuesta, "El producto que quiere editar no existe.");
            return;
        }
        mostrarFormulario(solicitud, respuesta, producto);
    }

    private void mostrarFormulario(HttpServletRequest solicitud, HttpServletResponse respuesta,
            Producto producto) throws SQLException, ServletException, IOException {
        solicitud.setAttribute("producto", producto);
        solicitud.setAttribute("categorias", categoriaDAO.listarTodas());
        solicitud.getRequestDispatcher(VISTA_FORMULARIO).forward(solicitud, respuesta);
    }

    // ------------------------------------------------------------------
    // POST: guardar, eliminar y cambiar estado
    // ------------------------------------------------------------------
    @Override
    protected void doPost(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws ServletException, IOException {
        solicitud.setCharacterEncoding("UTF-8");
        String accion = solicitud.getParameter("accion");
        if (accion == null) {
            accion = "";
        }
        try {
            switch (accion) {
                case "guardar":
                    guardar(solicitud, respuesta);
                    break;
                case "eliminar":
                    eliminar(solicitud, respuesta);
                    break;
                case "estado":
                    cambiarEstado(solicitud, respuesta);
                    break;
                default:
                    respuesta.sendError(HttpServletResponse.SC_BAD_REQUEST, "Accion no valida");
                    break;
            }
        } catch (SQLException e) {
            mostrarErrorListado(solicitud, respuesta, traducirError(e));
        }
    }

    private void guardar(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws SQLException, ServletException, IOException {
        Producto producto = new Producto();
        Integer id = leerEntero(solicitud.getParameter("id"));
        producto.setIdProducto(id == null ? 0 : id);
        producto.setCodigo(texto(solicitud, "codigo").toUpperCase());
        producto.setNombre(texto(solicitud, "nombre"));
        Integer categoria = leerEntero(solicitud.getParameter("idCategoria"));
        producto.setIdCategoria(categoria == null ? 0 : categoria);
        BigDecimal compra = leerPrecio(solicitud.getParameter("precioCompra"));
        BigDecimal venta = leerPrecio(solicitud.getParameter("precioVenta"));
        producto.setPrecioCompra(compra);
        producto.setPrecioVenta(venta);
        Integer stock = leerEntero(solicitud.getParameter("stockMinimo"));
        producto.setStockMinimo(stock == null ? -1 : stock);

        // Se valida en el servidor aunque el formulario HTML tambien valide.
        String error = validar(producto, compra, venta);
        if (error == null && !categoriaDAO.existe(producto.getIdCategoria())) {
            error = "La categoria elegida no existe.";
        }
        if (error != null) {
            solicitud.setAttribute("error", error);
            mostrarFormulario(solicitud, respuesta, producto);
            return;
        }

        try {
            if (producto.getIdProducto() == 0) {
                int nuevoId = productoDAO.insertar(producto);
                guardarMensaje(solicitud, "Producto creado con id " + nuevoId + " y existencia 0.");
            } else {
                boolean actualizado = productoDAO.actualizar(producto);
                guardarMensaje(solicitud, actualizado ? "Producto actualizado."
                        : "No se encontro el producto a actualizar.");
            }
        } catch (SQLException e) {
            // Por ejemplo, codigo repetido: se vuelve al formulario con el aviso.
            solicitud.setAttribute("error", traducirError(e));
            mostrarFormulario(solicitud, respuesta, producto);
            return;
        }
        respuesta.sendRedirect(solicitud.getContextPath() + "/productos");
    }

    private void eliminar(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws SQLException, IOException, ServletException {
        Integer id = leerEntero(solicitud.getParameter("id"));
        if (id == null) {
            mostrarErrorListado(solicitud, respuesta, "Id de producto no valido.");
            return;
        }
        try {
            boolean eliminado = productoDAO.eliminar(id);
            guardarMensaje(solicitud, eliminado ? "Producto eliminado."
                    : "No se encontro el producto a eliminar.");
        } catch (SQLException e) {
            if (e.getSQLState() != null && e.getSQLState().startsWith("23")) {
                guardarMensajeError(solicitud, "No se puede eliminar: el producto ya tiene movimientos. "
                        + "Inactivelo en lugar de eliminarlo.");
            } else {
                throw e;
            }
        }
        respuesta.sendRedirect(solicitud.getContextPath() + "/productos");
    }

    private void cambiarEstado(HttpServletRequest solicitud, HttpServletResponse respuesta)
            throws SQLException, IOException, ServletException {
        Integer id = leerEntero(solicitud.getParameter("id"));
        String estado = solicitud.getParameter("estado");
        boolean estadoValido = "ACTIVO".equals(estado) || "INACTIVO".equals(estado);
        if (id == null || !estadoValido) {
            mostrarErrorListado(solicitud, respuesta, "Datos no validos para cambiar el estado.");
            return;
        }
        try {
            productoDAO.cambiarEstado(id, estado);
            guardarMensaje(solicitud, "Producto " + estado.toLowerCase() + ".");
        } catch (SQLException e) {
            // Por ejemplo: la base de datos no deja inactivar con existencia > 0 (RN10).
            guardarMensajeError(solicitud, traducirError(e));
        }
        respuesta.sendRedirect(solicitud.getContextPath() + "/productos");
    }

    // ------------------------------------------------------------------
    // Utilidades privadas
    // ------------------------------------------------------------------
    private String validar(Producto p, BigDecimal compra, BigDecimal venta) {
        if (!p.getCodigo().matches("[A-Z0-9-]+")) {
            return "El codigo solo puede tener letras, numeros y guion.";
        }
        if (p.getCodigo().length() > 20) {
            return "El codigo es demasiado largo (maximo 20 caracteres).";
        }
        if (p.getNombre().isEmpty()) {
            return "El nombre es obligatorio.";
        }
        if (p.getNombre().length() > 100) {
            return "El nombre es demasiado largo (maximo 100 caracteres).";
        }
        if (compra == null || venta == null) {
            return "Los precios deben ser numeros validos (ejemplo: 1500 o 1500.50).";
        }
        if (compra.signum() < 0 || venta.signum() < 0) {
            return "Los precios no pueden ser negativos.";
        }
        if (p.getStockMinimo() < 0) {
            return "El stock minimo debe ser un numero entero mayor o igual a 0.";
        }
        return null;
    }

    private String texto(HttpServletRequest solicitud, String nombre) {
        String valor = solicitud.getParameter(nombre);
        return valor == null ? "" : valor.trim();
    }

    private Integer leerEntero(String valor) {
        try {
            return valor == null || valor.trim().isEmpty() ? null : Integer.valueOf(valor.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private BigDecimal leerPrecio(String valor) {
        try {
            return valor == null || valor.trim().isEmpty() ? null : new BigDecimal(valor.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** Convierte errores tecnicos de MySQL en mensajes claros. */
    private String traducirError(SQLException e) {
        if (e.getErrorCode() == 1062 || "23505".equals(e.getSQLState())) {
            return "Ya existe un producto con ese codigo.";
        }
        return e.getMessage();
    }

    private void mostrarErrorListado(HttpServletRequest solicitud, HttpServletResponse respuesta,
            String mensaje) throws ServletException, IOException {
        try {
            solicitud.setAttribute("productos", productoDAO.listarTodos());
        } catch (SQLException e) {
            solicitud.setAttribute("productos", new java.util.ArrayList<Producto>());
            mensaje = mensaje + " (" + e.getMessage() + ")";
        }
        solicitud.setAttribute("error", mensaje);
        solicitud.getRequestDispatcher(VISTA_LISTADO).forward(solicitud, respuesta);
    }

    // Mensajes que sobreviven a una redireccion: se guardan en la sesion
    // y el listado los muestra una sola vez.
    private void guardarMensaje(HttpServletRequest solicitud, String mensaje) {
        solicitud.getSession().setAttribute("mensajeFlash", mensaje);
    }

    private void guardarMensajeError(HttpServletRequest solicitud, String mensaje) {
        solicitud.getSession().setAttribute("errorFlash", mensaje);
    }

    private void pasarMensajeDeSesion(HttpServletRequest solicitud) {
        HttpSession sesion = solicitud.getSession(false);
        if (sesion == null) {
            return;
        }
        Object mensaje = sesion.getAttribute("mensajeFlash");
        if (mensaje != null) {
            solicitud.setAttribute("mensaje", mensaje);
            sesion.removeAttribute("mensajeFlash");
        }
        Object error = sesion.getAttribute("errorFlash");
        if (error != null) {
            solicitud.setAttribute("error", error);
            sesion.removeAttribute("errorFlash");
        }
    }
}
