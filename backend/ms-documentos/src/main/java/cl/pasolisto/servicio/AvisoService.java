package cl.pasolisto.servicio;

import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AvisoService {

    private static final String AVISOS = "ms-notificaciones";

    record Riesgo(String folio, String producto, String cantidad, String origen, String pasajero, String paso, LocalDateTime fecha) {
    }

    record Cierre(String quien, String resolucion) {
    }

    record Autorizado(String tramite, String documento, String nombre, String movimiento, String acompanante, String paso, String funcionario,
                      LocalDateTime fecha) {
    }

    private final Buzon buzon;

    public void recibido(Tramite t) {
        correo(t.getDocumento(), "Recibimos su trámite " + t.getFolio(),
                "Ya puede descargar su comprobante. Muestre el código QR al llegar a " + t.getPaso() + ".", "/tramites/" + t.getFolio());
        if (t.getTipo() != TipoTramite.SAG) return;
        correo(Mensaje.CASILLA_SAG, "Nueva declaración " + t.getFolio(),
                t.getPasajero() + ", documento " + t.getDocumento() + ", declara: " + t.getProducto() + ", " + t.getCantidad() + ". Llega por " + t.getPaso() + ".",
                "/sag/declaraciones/" + t.getFolio());
        if (!Boolean.TRUE.equals(t.getCertificado())) {
            buzon.enviar(AVISOS, "/alertas", new Riesgo(t.getFolio(), t.getProducto(), t.getCantidad(), t.getPaisOrigen(), t.getPasajero(), t.getPaso(), t.getCreado()));
        }
    }

    public void revisado(Tramite t) {
        boolean bien = t.getEstado() == EstadoTramite.APROBADO;
        correo(t.getDocumento(), (bien ? "Aprobamos" : "Rechazamos") + " su trámite " + t.getFolio(),
                bien ? "Lleve sus documentos y muestre el código QR en el paso." : t.getMotivo() + " Puede corregirlo y enviarlo de nuevo.",
                "/tramites/" + t.getFolio());
        if (t.getTipo() == TipoTramite.SAG) {
            buzon.enviar(AVISOS, "/alertas/" + t.getFolio() + "/cerrar", new Cierre(t.getRevisadoPor(), bien ? "Ingreso autorizado" : "Ingreso rechazado"));
        } else if (bien && t.getTipo() == TipoTramite.MENOR) {
            buzon.enviar("ms-identidad", "/controles", new Autorizado(t.getFolio(), t.getDocumentoMenor(), t.getMenor(), t.getCruce(), t.getPasajero(),
                    t.getPaso(), t.getRevisadoPor(), t.getRevisado()));
        }
    }

    public void olvidados(List<String> folios) {
        if (!folios.isEmpty()) buzon.enviar(AVISOS, "/declaraciones/olvidar", folios);
    }

    private void correo(String destino, String asunto, String texto, String enlace) {
        buzon.enviar(AVISOS, "/correos", Mensaje.para(destino, asunto, texto, enlace));
    }
}
