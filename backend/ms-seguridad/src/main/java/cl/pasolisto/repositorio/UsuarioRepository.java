package cl.pasolisto.repositorio;

import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Usuario;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByDocumento(String documento);

    boolean existsByDocumento(String documento);

    @Query("select u from Usuario u order by case when u.rol = cl.pasolisto.comun.Rol.TURISTA then 1 else 0 end, u.creado desc, u.id desc")
    List<Usuario> funcionariosPrimero(Pageable parte);

    boolean existsByRol(Rol rol);
}
