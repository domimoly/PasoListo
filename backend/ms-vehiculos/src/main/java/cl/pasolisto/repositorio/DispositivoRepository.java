package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Dispositivo;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DispositivoRepository extends JpaRepository<Dispositivo, Long> {

    List<Dispositivo> findAllByOrderByPasoAscNombreAsc();
}
