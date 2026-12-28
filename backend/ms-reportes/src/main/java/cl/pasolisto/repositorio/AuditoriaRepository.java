package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Auditoria;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {

    List<Auditoria> findTop7ByOrderByFechaDescIdDesc();

    List<Auditoria> findByOrderByFechaDescIdDesc(Pageable parte);
}
