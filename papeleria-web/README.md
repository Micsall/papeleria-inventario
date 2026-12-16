# Papeleria - Modulo web de productos (Servlets + JSP)

Evidencia **GA7-220501096-AA2-EV02** - SENA, Tecnologo en Analisis y Desarrollo de Software, ficha 3336137.
Aprendiz: Michel Alexandra Salcedo.

Modulo web del proyecto "Software de gestion e inventario para una papeleria". Usa la misma base de datos
MySQL `papeleria_inventario` y las clases DAO con JDBC del modulo `papeleria-jdbc` (EV01).

## Que cumple la guia

| Requisito | Donde esta |
|---|---|
| Formularios HTML con servlets | `index.html` (buscar), `WEB-INF/jsp/formulario.jsp` (crear/editar) y botones de `productos.jsp`; todos llaman al servlet `/productos` |
| Metodos GET y POST | `ProductoServlet.doGet` (listar, buscar, abrir formularios) y `ProductoServlet.doPost` (guardar, eliminar, cambiar estado) |
| Elementos de JSP | directivas `page` e `include`, declaracion `<%! %>`, scriptlets `<% %>`, expresiones `<%= %>`, EL `${...}`, accion `<jsp:include>` |
| Versionamiento | repositorio Git en GitHub (ver `enlace_repositorio.txt`) |

## Estructura

```
papeleria-web/
  pom.xml                      (opcional, para Maven)
  desplegar.sh                 (compila y copia a Tomcat)
  src/main/java/com/sena/papeleria/
      controlador/ProductoServlet.java   servlet (controlador)
      modelo/   Producto, Categoria      clases de datos
      dao/      ProductoDAO, CategoriaDAO   acceso a datos con JDBC
      util/     ConexionBD               conexion JDBC
  src/main/resources/bd.properties.ejemplo
  src/main/webapp/
      index.html, css/estilo.css
      WEB-INF/web.xml
      WEB-INF/jsp/   productos.jsp, formulario.jsp, pie.jsp
      WEB-INF/jspf/  encabezado.jspf
```

## Estandar de codificacion

- Paquetes en minuscula: `com.sena.papeleria.controlador`.
- Clases en PascalCase: `ProductoServlet`, `ProductoDAO`.
- Metodos y variables en camelCase: `listarTodos`, `precioVenta`.
- Constantes en MAYUSCULAS_CON_GUION_BAJO: `VISTA_LISTADO`.
- Sentencias SQL preparadas (`PreparedStatement`) y texto escapado en las paginas (proteccion contra inyeccion SQL y XSS).

## Como ejecutarlo (Tomcat 9 + MySQL)

1. Tener MySQL con la base `papeleria_inventario` (carpeta `sql/` del proyecto).
2. Copiar `src/main/resources/bd.properties.ejemplo` como `bd.properties` y escribir la clave de MySQL
   (este archivo no se sube a GitHub).
3. Crear la carpeta `lib` y poner dentro `mysql-connector-j-8.4.0.jar`.
4. Descargar Apache Tomcat 9 (zip) y descomprimirlo.
5. Desde la carpeta `papeleria-web`: `./desplegar.sh "/ruta/a/apache-tomcat-9.0.xx"`
6. Iniciar Tomcat y abrir <http://localhost:8080/papeleria/>.
