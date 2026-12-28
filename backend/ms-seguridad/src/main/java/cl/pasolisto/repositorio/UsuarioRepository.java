package cl.pasolisto.repositorio;

import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Usuario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByDocumento(String documento);

    boolean existsByDocumento(String documento);

    boolean existsByRol(Rol rol);
}
