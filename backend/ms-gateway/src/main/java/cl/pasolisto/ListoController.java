package cl.pasolisto;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ListoController {

    private static final List<String> SERVICIOS = List.of("ms-seguridad", "ms-identidad", "ms-documentos", "ms-vehiculos", "ms-notificaciones", "ms-reportes");

    private final DiscoveryClient registro;

    @GetMapping("/listo")
    ResponseEntity<List<String>> listo() {
        List<String> faltan = SERVICIOS.stream().filter(s -> registro.getInstances(s).isEmpty()).toList();
        return ResponseEntity.status(faltan.isEmpty() ? 200 : 503).body(faltan);
    }
}
