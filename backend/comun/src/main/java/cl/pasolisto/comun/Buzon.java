package cl.pasolisto.comun;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Limit;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.client.HttpClientErrorException;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
@EnableScheduling
@RequiredArgsConstructor
public class Buzon {

    private record Nuevo() {
    }

    private final EnvioRepository envios;
    private final Servicios servicios;
    private final JsonMapper json;
    private final ApplicationEventPublisher eventos;
    private final TaskScheduler agenda;

    public void enviar(String servicio, String ruta, Object datos) {
        envios.save(new Envio(servicio, ruta, json.writeValueAsString(datos)));
        eventos.publishEvent(new Nuevo());
    }

    @TransactionalEventListener(classes = Nuevo.class, fallbackExecution = true)
    void alGuardar() {
        agenda.schedule(this::entregar, Instant.now());
    }

    @Scheduled(fixedDelay = 3000)
    void entregar() {
        Set<String> caidos = new HashSet<>();
        for (Envio e : envios.pendientes(Instant.now(), Limit.of(200))) {
            if (caidos.contains(e.getServicio())) continue;
            try {
                servicios.mandar(e.getServicio(), e.getRuta(), e.getCuerpo());
                envios.delete(e);
            } catch (ServicioCaido ex) {
                caidos.add(e.getServicio());
                log.debug("{}, se reintenta", ex.getMessage());
            } catch (EnvioFallido ex) {
                e.aplazar();
                envios.save(e);
                log.error("{} a {}, intento {}", ex.getMessage(), e.getRuta(), e.getIntentos());
            } catch (HttpClientErrorException ex) {
                log.error("{} rechazó un envío a {}: {}", e.getServicio(), e.getRuta(), ex.getStatusCode());
                envios.delete(e);
            }
        }
    }
}
