package cl.pasolisto.servicio;

import cl.pasolisto.modelo.Auditoria;
import cl.pasolisto.modelo.Rol;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.AuditoriaRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
@RequiredArgsConstructor
public class AuditoriaService {

    private final AuditoriaRepository registros;

    public void anotar(Usuario usuario, String accion, String detalle) {
        guardar(usuario.getNombre(), usuario.getRol(), accion, detalle, false);
    }

    public void avisar(Usuario usuario, String accion, String detalle) {
        guardar(usuario == null ? "Desconocido" : usuario.getNombre(), usuario == null ? null : usuario.getRol(), accion, detalle, true);
    }

    public List<Auditoria> ultimos() {
        return registros.findTop200ByOrderByFechaDescIdDesc();
    }

    private void guardar(String nombre, Rol rol, String accion, String detalle, boolean atencion) {
        Auditoria a = new Auditoria();
        a.setNombre(nombre);
        a.setRol(rol);
        a.setAccion(accion);
        a.setDetalle(detalle);
        a.setAtencion(atencion);
        a.setIp(RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes r ? r.getRequest().getRemoteAddr() : "Sistema");
        registros.save(a);
    }
}
