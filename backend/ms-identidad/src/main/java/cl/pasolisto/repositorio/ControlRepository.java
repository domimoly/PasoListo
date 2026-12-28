package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.TipoControl;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ControlRepository extends JpaRepository<Control, Long> {

    List<Control> findByTipoAndFechaBetween(TipoControl tipo, LocalDateTime desde, LocalDateTime hasta);

    List<Control> findByOrderByFechaDescIdDesc(Pageable parte);

    long countByFuncionarioAndFechaAfter(String funcionario, LocalDateTime desde);

    long countByFuncionarioAndAprobadoFalseAndFechaAfter(String funcionario, LocalDateTime desde);

    List<Control> findTop10ByFuncionarioOrderByFechaDesc(String funcionario);
}
