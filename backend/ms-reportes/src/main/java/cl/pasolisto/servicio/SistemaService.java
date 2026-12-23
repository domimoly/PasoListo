package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Monitor;
import cl.pasolisto.comun.EstadoServicio;
import cl.pasolisto.comun.ServicioCaido;
import cl.pasolisto.comun.Servicios;
import cl.pasolisto.dto.Informes;
import com.sun.management.OperatingSystemMXBean;
import java.io.File;
import java.lang.management.ManagementFactory;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class SistemaService {

    private static final Map<String, String> NOMBRES = new LinkedHashMap<>();

    static {
        NOMBRES.put("ms-seguridad", "Seguridad");
        NOMBRES.put("ms-identidad", "Gestión de identidad");
        NOMBRES.put("ms-documentos", "Formularios y documentos");
        NOMBRES.put("ms-vehiculos", "Gestión de vehículos");
        NOMBRES.put("ms-notificaciones", "Alertas y notificaciones");
        NOMBRES.put("ms-reportes", "Reportes y monitoreo");
    }

    private final Servicios servicios;

    public Informes.Infraestructura infraestructura() {
        var equipo = (OperatingSystemMXBean) ManagementFactory.getOperatingSystemMXBean();
        long libre = equipo.getFreeMemorySize();
        long total = equipo.getTotalMemorySize();
        File disco = new File(".");
        List<Informes.Servicio> lista = NOMBRES.entrySet().parallelStream().map(e -> medir(e.getKey(), e.getValue())).toList();
        return new Informes.Infraestructura(porcentaje(equipo.getCpuLoad()), porcentaje(1 - (double) libre / total),
                (total - libre) / 1_048_576, total / 1_048_576,
                porcentaje(1 - (double) disco.getUsableSpace() / Math.max(disco.getTotalSpace(), 1)),
                lista.stream().map(Informes.Servicio::estado).filter(Objects::nonNull).map(EstadoServicio::base).findFirst().orElse(null), lista);
    }

    private Informes.Servicio medir(String id, String nombre) {
        EstadoServicio estado = null;
        try {
            estado = servicios.cliente(id, Monitor.class).estado();
        } catch (ServicioCaido e) {
            log.warn(e.getMessage());
        }
        return new Informes.Servicio(id, nombre, estado);
    }

    private static double porcentaje(double valor) {
        return Math.round(Math.min(Math.max(valor, 0), 1) * 1000) / 10.0;
    }
}
