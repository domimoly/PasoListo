package cl.pasolisto.repositorio;

import cl.pasolisto.modelo.SesionCerrada;
import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SesionCerradaRepository extends JpaRepository<SesionCerrada, String> {

    void deleteByVenceBefore(Instant ahora);
}
