package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Seguridad;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Correo;
import cl.pasolisto.repositorio.CorreoRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CorreoService {

    private static final String CORREO_SAG = "control@sag.ejemplo.cl";

    private final CorreoRepository correos;
    private final Seguridad seguridad;

    public List<Correo> de(Pase usuario) {
        return correos.findTop50ByDestinoOrderByFechaDescIdDesc(usuario.rol() == Rol.SAG ? Mensaje.CASILLA_SAG : usuario.documento());
    }

    public void entregar(Mensaje m) {
        Correo c = new Correo();
        c.setDestino(m.destino());
        c.setPara(m.correo() == null ? direccion(m.destino()) : m.correo());
        c.setAsunto(m.asunto());
        c.setTexto(m.texto());
        c.setEnlace(m.enlace());
        c.setFecha(m.fecha());
        correos.save(c);
    }

    private String direccion(String destino) {
        if (Mensaje.CASILLA_SAG.equals(destino)) return CORREO_SAG;
        Seguridad.Persona persona = seguridad.persona(destino);
        return persona == null ? null : persona.correo();
    }
}
