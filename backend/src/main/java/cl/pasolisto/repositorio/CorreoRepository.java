package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Correo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CorreoRepository extends JpaRepository<Correo, Long> {

    List<Correo> findTop50ByDestinoOrderByFechaDescIdDesc(String destino);
}
