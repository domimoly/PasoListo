package cl.pasolisto.servicio;

import cl.pasolisto.comun.Anotacion;
import cl.pasolisto.comun.Partes;
import cl.pasolisto.modelo.Auditoria;
import cl.pasolisto.repositorio.AuditoriaRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditoriaService {

    private final AuditoriaRepository registros;

    public List<Auditoria> ultimos(int pagina) {
        return registros.findByOrderByFechaDescIdDesc(Partes.de(pagina));
    }

    public List<Auditoria> recientes() {
        return registros.findTop7ByOrderByFechaDescIdDesc();
    }

    public void guardar(Anotacion datos) {
        Auditoria a = new Auditoria();
        a.setFecha(datos.fecha());
        a.setNombre(datos.nombre());
        a.setRol(datos.rol());
        a.setAccion(datos.accion());
        a.setDetalle(datos.detalle());
        a.setIp(datos.ip());
        a.setAtencion(datos.atencion());
        registros.save(a);
    }
}
