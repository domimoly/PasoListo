package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Informes;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RevisionService {

    private final TramiteService tramites;
    private final TransitoService transitos;
    private final ControlService controles;
    private final RegistroExterno registro;

    public Informes.Hallado buscar(String codigo) {
        String valor = codigo.trim().toUpperCase(Locale.ROOT);
        if (valor.startsWith("SAG-")) throw ErrorApi.invalido("Esa declaración la revisa el SAG.");
        if (valor.startsWith("VH-") || valor.startsWith("ME-")) return de(tramites.buscar(valor));
        if (valor.startsWith("PL-")) {
            return transitos.porManifiesto(valor).map(RevisionService::de).orElseThrow(() -> ErrorApi.noExiste("Ese manifiesto no existe."));
        }
        String patente = TramiteService.limpiarPatente(valor);
        Optional<Tramite> tramite = tramites.porPatente(patente);
        if (tramite.isPresent() && tramite.get().getEstado() == EstadoTramite.PENDIENTE) return de(tramite.get());
        return transitos.abierto(patente).map(RevisionService::de).or(() -> tramite.map(this::de))
                .orElseThrow(() -> ErrorApi.noExiste("Esa patente no tiene trámites ni tránsitos abiertos."));
    }

    @Transactional
    public Informes.Hallado decidir(Usuario funcionario, String folio, Solicitudes.Decision datos) {
        Tramite t = tramites.decidir(funcionario, folio, datos);
        if (t.getTipo() == TipoTramite.MENOR && datos.aprobar()) controles.registrar(funcionario, t);
        return de(t);
    }

    private static Informes.Hallado de(Informes.Detalle transito) {
        return new Informes.Hallado(null, List.of(), transito);
    }

    private Informes.Hallado de(Tramite t) {
        return new Informes.Hallado(t, t.getTipo() == TipoTramite.MENOR ? menor(t) : vehiculo(t), null);
    }

    private List<Informes.Revision> vehiculo(Tramite t) {
        return List.of(documento("Documento del conductor", t.documento()),
                revision("Aduana argentina", registro.vehiculoSinAvisosEnArgentina(t.getPatente()), "Sin avisos", "Permiso vencido"));
    }

    private List<Informes.Revision> menor(Tramite t) {
        Informes.Revision permiso = t.getFolioNotarial() == null
                ? new Informes.Revision("Permiso notarial", true, "No lo necesita")
                : revision("Permiso notarial", registro.autorizacionValida(t.getFolioNotarial()), "Folio " + t.getFolioNotarial() + " válido", "No figura en el registro");
        return List.of(documento("Documento del menor", t.getDocumentoMenor()), documento("Documento del adulto", t.documento()), permiso);
    }

    private Informes.Revision documento(String nombre, String valor) {
        return revision(nombre, registro.documentoVigente(valor), "Vigente", "Con alerta");
    }

    private static Informes.Revision revision(String nombre, boolean bien, String si, String no) {
        return new Informes.Revision(nombre, bien, bien ? si : no);
    }
}
