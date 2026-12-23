package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Transito;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TransitoRepository extends JpaRepository<Transito, Long> {

    @Query("""
            select t from Transito t
            where (:paso is null or t.paso = :paso)
              and (:estado is null or t.estado = :estado)
              and (:texto is null or lower(t.patente) like :texto
                   or lower(t.conductor) like :texto or lower(t.manifiesto) like :texto
                   or lower(t.transportista) like :texto)
            order by t.fecha desc
            """)
    Page<Transito> buscar(String paso, EstadoTransito estado, String texto, Pageable pagina);

    Optional<Transito> findFirstByOrderByFechaAsc();

    List<Transito> findByFechaBetween(LocalDateTime desde, LocalDateTime hasta);

    long countByEstado(EstadoTransito estado);

    List<Transito> findTop20ByEstadoOrderByFechaDesc(EstadoTransito estado);

    Optional<Transito> findFirstByManifiesto(String manifiesto);

    Optional<Transito> findFirstByPatenteAndEstadoInOrderByFechaDesc(String patente, Collection<EstadoTransito> estados);
}
