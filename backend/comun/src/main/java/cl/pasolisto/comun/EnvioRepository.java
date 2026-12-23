package cl.pasolisto.comun;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface EnvioRepository extends JpaRepository<Envio, Long> {

    List<Envio> findTop200ByOrderById();
}
