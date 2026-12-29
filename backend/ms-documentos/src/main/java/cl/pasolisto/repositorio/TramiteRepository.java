package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TramiteRepository extends JpaRepository<Tramite, Long> {

    Optional<Tramite> findByFolio(String folio);

    List<Tramite> findByTipoAndEstadoNotAndCreadoBetween(TipoTramite tipo, EstadoTramite estado, LocalDateTime desde, LocalDateTime hasta);

    boolean existsByFolio(String folio);

    long countByDocumentoAndEstado(String documento, EstadoTramite estado);

    List<Tramite> findByDocumentoOrderByCreadoDesc(String documento);

    List<Tramite> findByTipoAndEstadoInOrderByCreadoDescIdDesc(TipoTramite tipo, Collection<EstadoTramite> estados, Pageable parte);

    Optional<Tramite> findFirstByTipoAndEstadoNotOrderByCreadoDescIdDesc(TipoTramite tipo, EstadoTramite estado);

    Optional<Tramite> findFirstByPatenteAndEstadoNotOrderByCreadoDesc(String patente, EstadoTramite estado);

    long countByTipoAndEstado(TipoTramite tipo, EstadoTramite estado);
}
