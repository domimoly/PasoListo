package cl.pasolisto.servicio;

import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.modelo.Dispositivo;
import cl.pasolisto.modelo.EstadoDispositivo;
import cl.pasolisto.repositorio.DispositivoRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DispositivoService {

    private final DispositivoRepository dispositivos;
    private final Auditor auditor;

    public List<Dispositivo> todos() {
        return dispositivos.findAllByOrderByPasoAscNombreAsc();
    }

    public Dispositivo accion(Pase admin, Long id, String accion) {
        Dispositivo d = dispositivos.findById(id).orElseThrow(() -> ErrorApi.noExiste("Ese dispositivo no existe."));
        switch (accion) {
            case "probar" -> {
                if (d.getEstado() == EstadoDispositivo.SIN_RESPUESTA) {
                    throw ErrorApi.invalido(d.getNombre() + " no responde. Pruebe a reiniciarlo.");
                }
            }
            case "reiniciar" -> d.setEstado(EstadoDispositivo.EN_LINEA);
            case "calibrar" -> {
                if (d.getEstado() == EstadoDispositivo.SIN_RESPUESTA) {
                    throw ErrorApi.invalido("Reinicie " + d.getNombre() + " antes de calibrarlo.");
                }
                d.setEstado(EstadoDispositivo.EN_LINEA);
            }
            default -> throw ErrorApi.invalido("Esa acción no existe.");
        }
        d.setLatencia(ThreadLocalRandom.current().nextInt(18, 60));
        d.setSenal(LocalDateTime.now());
        auditor.anotar(admin, "Usó " + accion + " en un dispositivo", d.getNombre() + ", " + d.getPaso());
        return dispositivos.save(d);
    }
}
