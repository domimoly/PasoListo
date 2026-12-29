package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Seguridad;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Carta;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Correo;
import cl.pasolisto.repositorio.CorreoRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CorreoService {

    private final CorreoRepository correos;
    private final Seguridad seguridad;
    private final Cartero cartero;
    private final Buzon buzon;

    @Value("${app.correo.sag}")
    private String correoSag;
    @Value("${app.pagina}")
    private String pagina;

    public List<Correo> de(Pase usuario) {
        return correos.findTop50ByDestinoOrderByFechaDescIdDesc(usuario.rol() == Rol.SAG ? Mensaje.CASILLA_SAG : usuario.documento());
    }

    @Transactional
    public void entregar(Mensaje m) {
        String para = m.correo() == null ? direccion(m.destino()) : m.correo();
        if (para == null && !Mensaje.CASILLA_SAG.equals(m.destino())) return;
        Correo c = new Correo();
        c.setDestino(m.destino());
        c.setPara(para);
        c.setAsunto(m.asunto());
        c.setTexto(m.texto());
        c.setEnlace(m.enlace());
        c.setFecha(m.fecha());
        correos.save(c);
        if (cartero.activo() && para != null) {
            String texto = m.enlace() == null ? m.texto() : m.texto() + "\n\n" + pagina + m.enlace();
            buzon.enviar("ms-notificaciones", "/cartas", new Carta(para, m.asunto(), texto, Instant.now().plus(Duration.ofDays(1))));
        }
    }

    @Transactional
    public void olvidar(String documento) {
        correos.deleteByDestino(documento);
    }

    @Transactional
    public void olvidarDeclaraciones(List<String> folios) {
        correos.deleteByEnlaceIn(folios.stream().map(f -> "/sag/declaraciones/" + f).toList());
    }

    private String direccion(String destino) {
        if (Mensaje.CASILLA_SAG.equals(destino)) return correoSag.isBlank() ? null : correoSag;
        Seguridad.Persona persona = seguridad.persona(destino);
        return persona == null ? null : persona.correo();
    }
}
