<%@ page contentType="text/html; charset=UTF-8" language="java"
         import="java.util.List, com.sena.papeleria.modelo.Producto, com.sena.papeleria.modelo.Categoria" %>
<%
    Producto producto = (Producto) request.getAttribute("producto");
    @SuppressWarnings("unchecked")
    List<Categoria> categorias = (List<Categoria>) request.getAttribute("categorias");
    String error = (String) request.getAttribute("error");
    boolean esNuevo = producto.getIdProducto() == 0;
    String titulo = esNuevo ? "Nuevo producto" : "Editar producto";
%>
<%@ include file="/WEB-INF/jspf/encabezado.jspf" %>

<h2><%= titulo %></h2>

<% if (error != null) { %>
    <p class="aviso error"><%= esc(error) %></p>
<% } %>

<%-- Formulario HTML con metodo POST: los datos viajan en el cuerpo de la solicitud --%>
<form class="formulario" method="post" action="${pageContext.request.contextPath}/productos">
    <input type="hidden" name="accion" value="guardar">
    <input type="hidden" name="id" value="<%= producto.getIdProducto() %>">

    <label for="codigo">Codigo (letras, numeros y guion)</label>
    <input type="text" id="codigo" name="codigo" maxlength="20" required
           pattern="[A-Za-z0-9-]+" value="<%= esc(producto.getCodigo()) %>">

    <label for="nombre">Nombre</label>
    <input type="text" id="nombre" name="nombre" maxlength="100" required
           value="<%= esc(producto.getNombre()) %>">

    <label for="idCategoria">Categoria</label>
    <select id="idCategoria" name="idCategoria" required>
        <option value="">-- Seleccione --</option>
        <% for (Categoria c : categorias) { %>
            <option value="<%= c.getIdCategoria() %>"
                <%= c.getIdCategoria() == producto.getIdCategoria() ? "selected" : "" %>>
                <%= esc(c.getNombre()) %>
            </option>
        <% } %>
    </select>

    <label for="precioCompra">Precio de compra</label>
    <input type="number" id="precioCompra" name="precioCompra" min="0" step="0.01" required
           value="<%= producto.getPrecioCompra() == null ? "" : producto.getPrecioCompra().toPlainString() %>">

    <label for="precioVenta">Precio de venta</label>
    <input type="number" id="precioVenta" name="precioVenta" min="0" step="0.01" required
           value="<%= producto.getPrecioVenta() == null ? "" : producto.getPrecioVenta().toPlainString() %>">

    <label for="stockMinimo">Stock minimo</label>
    <input type="number" id="stockMinimo" name="stockMinimo" min="0" step="1" required
           value="<%= esNuevo && producto.getNombre() == null ? "" : String.valueOf(producto.getStockMinimo()) %>">

    <% if (!esNuevo) { %>
        <p class="nota">Existencia actual: <strong><%= producto.getExistencia() %></strong>
           (solo cambia con movimientos de inventario).</p>
    <% } %>

    <div class="botones">
        <button type="submit">Guardar</button>
        <a class="boton" href="${pageContext.request.contextPath}/productos">Cancelar</a>
    </div>
</form>

<jsp:include page="/WEB-INF/jsp/pie.jsp" />
