package com.sena.papeleria.repositorio;

import com.sena.papeleria.modelo.Producto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Repositorio de productos. Las operaciones CRUD (save, findById,
 * findAll, deleteById) ya vienen incluidas por JpaRepository.
 */
public interface ProductoRepository extends JpaRepository<Producto, Integer> {

    /** Lista todos los productos ordenados por codigo. */
    List<Producto> findAllByOrderByCodigoAsc();

    /** Indica si ya existe un producto con ese codigo (para crear). */
    boolean existsByCodigo(String codigo);

    /** Indica si otro producto distinto ya usa ese codigo (para actualizar). */
    boolean existsByCodigoAndIdProductoNot(String codigo, Integer idProducto);

    /** Busca por parte del codigo o del nombre, sin importar mayusculas. */
    @Query("select p from Producto p "
            + "where lower(p.codigo) like lower(concat('%', :texto, '%')) "
            + "or lower(p.nombre) like lower(concat('%', :texto, '%')) "
            + "order by p.codigo")
    List<Producto> buscarPorTexto(@Param("texto") String texto);
}
