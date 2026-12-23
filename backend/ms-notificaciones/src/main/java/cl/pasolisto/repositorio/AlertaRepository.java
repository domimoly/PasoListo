package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.EstadoAlerta;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertaRepository extends JpaRepository<Alerta, Long> {

    List<Alerta> findAllByOrderByCreadaDesc();

    List<Alerta> findByFolioAndEstadoNot(String folio, EstadoAlerta estado);

    boolean existsByFolio(String folio);

    boolean existsByFolioAndEstado(String folio, EstadoAlerta estado);

    long countByEstadoNot(EstadoAlerta estado);
}
