package cl.pasolisto.comun;

import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Component
@RequiredArgsConstructor
public class Auditor {

    private final Buzon buzon;

    public void anotar(Pase quien, String accion, String detalle) {
        mandar(quien, accion, detalle, false);
    }

    public void avisar(Pase quien, String accion, String detalle) {
        mandar(quien, accion, detalle, true);
    }

    private void mandar(Pase quien, String accion, String detalle, boolean atencion) {
        buzon.enviar("ms-reportes", "/auditoria", new Anotacion(quien == null ? "Desconocido" : quien.nombre(), quien == null ? null : quien.rol(),
                accion, detalle, ip(), atencion, LocalDateTime.now()));
    }

    private static String ip() {
        if (!(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes r)) return "Sistema";
        String origen = r.getRequest().getHeader("X-Ip");
        return origen == null ? r.getRequest().getRemoteAddr() : origen;
    }
}
