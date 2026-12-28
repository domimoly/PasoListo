package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Alertas;
import cl.pasolisto.clientes.Identidad;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Validador;
import cl.pasolisto.dto.Hallado;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

@Service
@RequiredArgsConstructor
public class RevisionService {

    private final TramiteService tramites;
    private final Notaria notaria;
    private final Vehiculos vehiculos;
    private final Identidad identidad;
    private final Alertas alertas;

    public Hallado buscar(String codigo) {
        String valor = codigo.trim().toUpperCase(Locale.ROOT);
        if (valor.startsWith("SAG-")) throw ErrorApi.invalido("Esa declaración la revisa el SAG.");
        if (valor.startsWith("VH-") || valor.startsWith("ME-")) return de(tramites.buscar(valor));
        if (valor.startsWith("PL-")) {
            return de(vehiculos.porManifiesto(valor)).orElseThrow(() -> ErrorApi.noExiste("Ese manifiesto no existe."));
        }
        String patente = Validador.limpiarPatente(valor);
        Optional<Tramite> tramite = tramites.porPatente(patente);
        if (tramite.isPresent() && tramite.get().getEstado() == EstadoTramite.PENDIENTE) return de(tramite.get());
        return de(vehiculos.abierto(patente)).or(() -> tramite.map(this::de))
                .orElseThrow(() -> ErrorApi.noExiste("Esa patente no tiene trámites ni tránsitos abiertos."));
    }

    public Hallado decidir(Pase funcionario, String folio, Solicitudes.Decision datos) {
        return de(tramites.decidir(funcionario, folio, datos));
    }

    public Tramite declaracion(Pase inspector, String folio, Solicitudes.Decision datos) {
        if (!inspector.supervisor() && alertas.escalada(folio)) {
            throw ErrorApi.invalido("La alerta de este trámite fue escalada. La resuelve el supervisor regional.");
        }
        return tramites.decidir(inspector, folio, datos);
    }

    private static Optional<Hallado> de(JsonNode transito) {
        return Optional.ofNullable(transito).map(t -> new Hallado(null, List.of(), t));
    }

    private Hallado de(Tramite t) {
        return new Hallado(t, t.getTipo() == TipoTramite.MENOR ? menor(t) : vehiculo(t), null);
    }

    private List<Hallado.Revision> vehiculo(Tramite t) {
        return List.of(documento("Documento del conductor", t.getDocumento()),
                revision("Aduana argentina", vehiculos.sinAvisosEnArgentina(t.getPatente()), "Sin avisos", "Permiso vencido"));
    }

    private List<Hallado.Revision> menor(Tramite t) {
        return List.of(documento("Documento del menor", t.getDocumentoMenor()), documento("Documento del adulto", t.getDocumento()), permiso(t));
    }

    private Hallado.Revision permiso(Tramite t) {
        String nombre = "Permiso notarial";
        if (!Validador.pidePermiso(t.getCruce(), t.getCompania())) return new Hallado.Revision(nombre, true, "No lo necesita");
        if (t.getFolioNotarial() == null) return new Hallado.Revision(nombre, false, "Falta el folio");
        return revision(nombre, notaria.autorizacionValida(t.getFolioNotarial()), "Folio " + t.getFolioNotarial() + " válido", "No figura en el registro");
    }

    private Hallado.Revision documento(String nombre, String valor) {
        return revision(nombre, identidad.documentoVigente(valor), "Vigente", "Con alerta");
    }

    private static Hallado.Revision revision(String nombre, boolean bien, String si, String no) {
        return new Hallado.Revision(nombre, bien, bien ? si : no);
    }
}
