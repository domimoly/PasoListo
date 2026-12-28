package cl.pasolisto.comun;

import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface EnvioRepository extends JpaRepository<Envio, Long> {

    @Query("select e from Envio e where e.proximo is null or e.proximo <= :ahora order by e.id")
    List<Envio> pendientes(Instant ahora, Limit limite);
}
