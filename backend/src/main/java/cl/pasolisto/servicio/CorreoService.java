package cl.pasolisto.servicio;

import cl.pasolisto.modelo.Alerta;
import cl.pasolisto.modelo.Correo;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.Rol;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.CorreoRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CorreoService {

    private static final String CASILLA_SAG = "SAG";
    private static final String CORREO_SAG = "control@sag.ejemplo.cl";

    private final CorreoRepository correos;

    public List<Correo> de(Usuario usuario) {
        return correos.findTop50ByDestinoOrderByFechaDescIdDesc(usuario.getRol() == Rol.SAG ? CASILLA_SAG : usuario.getDocumento());
    }

    public void bienvenida(Usuario u) {
        enviar(u, "Su cuenta está lista", "Ya puede declarar su vehículo, a los menores que viajan con usted y lo que trae para el SAG.", "/nuevo");
    }

    public void claveCambiada(Usuario u) {
        enviar(u, "Cambió su contraseña", "Si no fue usted, recupere su cuenta desde la pantalla de entrada.", null);
    }

    public void recibido(Tramite t) {
        enviar(t.getUsuario(), "Recibimos su trámite " + t.getFolio(),
                "Ya puede descargar su comprobante. Muestre el código QR al llegar a " + t.getPaso() + ".", "/tramites/" + t.getFolio());
        if (t.getTipo() == TipoTramite.SAG) {
            entregar(CASILLA_SAG, CORREO_SAG, "Nueva declaración " + t.getFolio(),
                    t.pasajero() + ", documento " + t.documento() + ", declara: " + t.getProducto() + ", " + t.getCantidad() + ". Llega por " + t.getPaso() + ".",
                    "/sag/declaraciones/" + t.getFolio());
        }
    }

    public void revisado(Tramite t) {
        boolean bien = t.getEstado() == EstadoTramite.APROBADO;
        enviar(t.getUsuario(), (bien ? "Aprobamos" : "Rechazamos") + " su trámite " + t.getFolio(),
                bien ? "Lleve sus documentos y muestre el código QR en el paso." : t.getMotivo() + " Puede corregirlo y enviarlo de nuevo.",
                "/tramites/" + t.getFolio());
    }

    public void alerta(Alerta a) {
        entregar(CASILLA_SAG, CORREO_SAG, "Alerta: " + a.getTitulo(), a.getDetalle() + " Folio " + a.getFolio() + ", " + a.getPaso() + ".", "/sag/alertas");
    }

    private void enviar(Usuario u, String asunto, String texto, String enlace) {
        entregar(u.getDocumento(), u.getCorreo(), asunto, texto, enlace);
    }

    private void entregar(String destino, String para, String asunto, String texto, String enlace) {
        Correo c = new Correo();
        c.setDestino(destino);
        c.setPara(para);
        c.setAsunto(asunto);
        c.setTexto(texto);
        c.setEnlace(enlace);
        correos.save(c);
    }
}
