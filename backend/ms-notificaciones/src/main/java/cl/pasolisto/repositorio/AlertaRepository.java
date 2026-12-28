package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.EstadoAlerta;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AlertaRepository extends JpaRepository<Alerta, Long> {

    @Query("select a from Alerta a order by case when a.estado = cl.pasolisto.modelo.EstadoAlerta.RESUELTA then 1 else 0 end, a.creada desc, a.id desc")
    List<Alerta> pendientesPrimero(Pageable parte);

    @Query("select coalesce(max(a.id), 0) from Alerta a")
    long ultima();

    long countByEstado(EstadoAlerta estado);

    List<Alerta> findByFolioAndEstadoNot(String folio, EstadoAlerta estado);

    List<Alerta> findByFolioIn(Collection<String> folios);

    boolean existsByFolio(String folio);

    boolean existsByFolioAndEstado(String folio, EstadoAlerta estado);

    long countByEstadoNot(EstadoAlerta estado);
}
