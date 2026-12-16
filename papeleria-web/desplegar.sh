#!/bin/bash
# Compila el modulo web y lo copia a Tomcat (carpeta webapps/papeleria).
# Uso (desde la carpeta papeleria-web):
#   ./desplegar.sh "/c/ruta/a/apache-tomcat-9.0.xx"
set -e

TOMCAT="$1"
if [ -z "$TOMCAT" ] || [ ! -d "$TOMCAT/webapps" ]; then
    echo "ERROR: indique la carpeta de Tomcat. Ejemplo:"
    echo "  ./desplegar.sh \"/c/Users/USER/Documents/apache-tomcat-9.0.98\""
    exit 1
fi
if [ ! -f src/main/resources/bd.properties ]; then
    echo "ERROR: falta src/main/resources/bd.properties (copie bd.properties.ejemplo y escriba su clave)."
    exit 1
fi
if ! ls lib/mysql-connector-j-*.jar > /dev/null 2>&1; then
    echo "ERROR: falta el driver en la carpeta lib (mysql-connector-j-8.4.0.jar)."
    exit 1
fi

DESTINO="$TOMCAT/webapps/papeleria"
rm -rf "$DESTINO"
mkdir -p "$DESTINO/WEB-INF/classes" "$DESTINO/WEB-INF/lib"

# 1) Paginas (HTML, CSS, JSP y web.xml)
cp -r src/main/webapp/. "$DESTINO/"
# 2) Driver de MySQL y archivo de conexion
cp lib/*.jar "$DESTINO/WEB-INF/lib/"
cp src/main/resources/bd.properties "$DESTINO/WEB-INF/classes/"
# 3) Compilar las clases Java (servlet-api.jar viene dentro de Tomcat)
javac --release 8 -encoding UTF-8 -cp "$TOMCAT/lib/servlet-api.jar" \
    -d "$DESTINO/WEB-INF/classes" $(find src/main/java -name "*.java")

echo "Listo: aplicacion copiada a $DESTINO"
