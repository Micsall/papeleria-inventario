<%-- Directiva page: tipo de contenido, idioma e importaciones de Java --%>
<%@ page contentType="text/html; charset=UTF-8" language="java"
         import="java.util.List, com.sena.papeleria.modelo.Producto" %>
<%-- Scriptlet: variable que usa el encabezado incluido --%>
<% String titulo = "Productos"; %>
<%-- Directiva include: copia el fragmento comun dentro de esta pagina --%>
<%@ include file="/WEB-INF/jspf/encabezado.jspf" %>

<%
    // Scriptlet: datos que el servlet dejo en la solicitud con setAttribute
    @SuppressWarnings("unchecked")
    List<Producto> productos = (List<Producto>) request.getAttribute("productos");
    String busqueda = (String) request.getAttribute("busqueda");
    String mensaje = (String) request.getAttribute("mensaje");
    String error = (String) request.getAttribute("error");
%>

<h2>Listado de productos</h2>

<% if (mensaje != null) { %>
    <p class="aviso ok"><%= esc(mensaje) %></p>
<% } %>
<% if (error != null) { %>
    <p class="aviso error"><%= esc(error) %></p>
<% } %>

<%-- Formulario HTML con metodo GET: los parametros viajan en la URL (?q=...) --%>
<form class="busqueda" method="get" action="${pageContext.request.contextPath}/productos">
    <label for="q">Buscar por codigo o nombre:</label>
    <input type="text" id="q" name="q" value="<%= esc(busqueda) %>">
    <button type="submit">Buscar</button>
    <% if (busqueda != null) { %>
        <a href="${pageContext.request.contextPath}/productos">Ver todos</a>
    <% } %>
</form>

<table>
    <thead>
        <tr>
            <th>ID</th><th>Codigo</th><th>Nombre</th><th>Categoria</th>
            <th>Compra</th><th>Venta</th><th>Min.</th><th>Exist.</th><th>Estado</th><th>Acciones</th>
        </tr>
    </thead>
    <tbody>
    <%
        if (productos == null || productos.isEmpty()) {
    %>
        <tr><td colspan="10" class="vacio">No hay productos para mostrar.</td></tr>
    <%
        } else {
            for (Producto p : productos) {
                boolean activo = "ACTIVO".equals(p.getEstado());
                boolean stockBajo = p.getExistencia() <= p.getStockMinimo();
    %>
        <tr class="<%= stockBajo ? "bajo" : "" %>">
            <td><%= p.getIdProducto() %></td>
            <td><%= esc(p.getCodigo()) %></td>
            <td><%= esc(p.getNombre()) %></td>
            <td><%= esc(p.getNombreCategoria()) %></td>
            <td class="num"><%= p.getPrecioCompra().toPlainString() %></td>
            <td class="num"><%= p.getPrecioVenta().toPlainString() %></td>
            <td class="num"><%= p.getStockMinimo() %></td>
            <td class="num"><%= p.getExistencia() %></td>
            <td><%= esc(p.getEstado()) %></td>
            <td class="acciones">
                <%-- Editar: enlace GET que abre el formulario con los datos --%>
                <a class="boton" href="${pageContext.request.contextPath}/productos?accion=editar&amp;id=<%= p.getIdProducto() %>">Editar</a>

                <%-- Cambiar estado: formulario POST (modifica datos) --%>
                <form method="post" action="${pageContext.request.contextPath}/productos">
                    <input type="hidden" name="accion" value="estado">
                    <input type="hidden" name="id" value="<%= p.getIdProducto() %>">
                    <input type="hidden" name="estado" value="<%= activo ? "INACTIVO" : "ACTIVO" %>">
                    <button type="submit"><%= activo ? "Inactivar" : "Activar" %></button>
                </form>

                <%-- Eliminar: formulario POST con confirmacion en el navegador --%>
                <form method="post" action="${pageContext.request.contextPath}/productos"
                      onsubmit="return confirm('Eliminar el producto <%= esc(p.getCodigo()) %>?');">
                    <input type="hidden" name="accion" value="eliminar">
                    <input type="hidden" name="id" value="<%= p.getIdProducto() %>">
                    <button type="submit" class="peligro">Eliminar</button>
                </form>
            </td>
        </tr>
    <%
            }
        }
    %>
    </tbody>
</table>
<p class="nota"><%= productos == null ? 0 : productos.size() %> producto(s). Las filas resaltadas tienen existencia igual o menor al stock minimo.</p>

<%-- Accion jsp:include: incluye el pie de pagina en tiempo de ejecucion --%>
<jsp:include page="/WEB-INF/jsp/pie.jsp" />
