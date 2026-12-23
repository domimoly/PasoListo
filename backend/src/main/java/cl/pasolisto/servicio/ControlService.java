package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Informes;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.TipoControl;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.ControlRepository;
import cl.pasolisto.repositorio.TransitoRepository;
import cl.pasolisto.repositorio.UsuarioRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ControlService {

    private final ControlRepository controles;
    private final TransitoRepository transitos;
    private final UsuarioRepository usuarios;
    private final RegistroExterno registro;
    private final AuditoriaService auditoria;

    public List<Control> ultimos() {
        return controles.findTop200ByOrderByFechaDesc();
    }

    public List<Control> delFuncionario(Usuario funcionario) {
        return controles.findTop10ByFuncionarioOrderByFechaDesc(funcionario.getNombre());
    }

    public Informes.Turno turno(Usuario funcionario) {
        LocalDateTime hoy = LocalDate.now().atStartOfDay();
        return new Informes.Turno(controles.countByFuncionarioAndFechaAfter(funcionario.getNombre(), hoy),
                controles.countByFuncionarioAndAprobadoFalseAndFechaAfter(funcionario.getNombre(), hoy),
                transitos.countByEstado(EstadoTransito.INSPECCION));
    }

    public Control identidad(Usuario funcionario, Solicitudes.Identidad datos) {
        boolean correcto = datos.pasaporte() ? Validador.pasaporte(datos.documento()) : Validador.rut(datos.documento());
        if (!correcto) {
            throw ErrorApi.campos(Map.of("documento", datos.pasaporte()
                    ? "El pasaporte debe tener entre 6 y 9 letras o números."
                    : "El RUN no es válido. Ejemplo: 12.345.678-5"));
        }
        Control c = nuevo(funcionario, TipoControl.IDENTIDAD);
        c.setDocumento(Validador.normalizar(datos.documento()));
        c.setNombre(usuarios.findByDocumento(c.getDocumento()).map(Usuario::getNombre).orElse("Sin cuenta en el sistema"));
        c.setAprobado(registro.documentoVigente(c.getDocumento()));
        c.setDetalle(c.isAprobado() ? "Documento vigente y sin alertas." : "El documento está vencido o tiene una orden de retención.");
        return cerrar(funcionario, c, "Validó una identidad");
    }

    public Control menor(Usuario funcionario, Solicitudes.Menor datos) {
        Map<String, String> e = new LinkedHashMap<>();
        if (!Validador.documento(datos.documento())) e.put("documento", "El documento del menor no es válido.");
        if (!Validador.documento(datos.documentoAdulto())) e.put("documentoAdulto", "El documento del adulto no es válido.");
        else if (Validador.normalizar(datos.documento()).equals(Validador.normalizar(datos.documentoAdulto()))) {
            e.put("documentoAdulto", "Es el mismo documento del menor.");
        }
        if (datos.nacimiento().isAfter(LocalDate.now())) e.put("nacimiento", "La fecha de nacimiento no puede ser futura.");
        else if (Validador.edad(datos.nacimiento()) >= 18) e.put("nacimiento", "La persona debe ser menor de 18 años.");
        boolean permiso = Validador.pidePermiso(datos.movimiento(), datos.compania());
        if (permiso && !Validador.folioNotarial(datos.folioNotarial())) {
            e.put("folioNotarial", "Escriba el folio del permiso notarial. Tiene entre 4 y 10 números.");
        }
        if (!Validador.nombre(datos.nombre())) e.put("nombre", "Escriba el nombre completo, sin números.");
        if (!Validador.nombre(datos.adulto())) e.put("adulto", "Escriba el nombre completo, sin números.");
        if (!e.isEmpty()) throw ErrorApi.campos(e);

        boolean documentos = registro.documentoVigente(datos.documento()) && registro.documentoVigente(datos.documentoAdulto());
        boolean autorizado = !permiso || registro.autorizacionValida(datos.folioNotarial());
        Control c = nuevo(funcionario, TipoControl.MENOR);
        c.setDocumento(Validador.normalizar(datos.documento()));
        c.setNombre(datos.nombre().trim());
        c.setMovimiento(datos.movimiento());
        c.setAcompanante(datos.adulto().trim());
        c.setAprobado(documentos && autorizado);
        c.setDetalle(!documentos ? "Uno de los documentos está vencido o tiene una orden de retención."
                : !autorizado ? "El permiso notarial no figura en el registro de notarías."
                : "Viaja con: " + datos.compania().toLowerCase(Locale.ROOT) + "." + (permiso ? " Permiso notarial válido." : ""));
        return cerrar(funcionario, c, "Registró a un menor");
    }

    public void registrar(Usuario funcionario, Tramite t) {
        Control c = nuevo(funcionario, TipoControl.MENOR);
        c.setDocumento(t.getDocumentoMenor());
        c.setNombre(t.getMenor());
        c.setMovimiento(t.getCruce());
        c.setAcompanante(t.pasajero());
        c.setPaso(t.getPaso());
        c.setAprobado(true);
        c.setDetalle("Registrado con el trámite " + t.getFolio() + ".");
        cerrar(funcionario, c, "Registró a un menor");
    }

    public Control notarial(Usuario funcionario, Solicitudes.Notarial datos) {
        Map<String, String> e = new LinkedHashMap<>();
        if (!Validador.folioNotarial(datos.folio())) e.put("folio", "El folio debe tener entre 4 y 10 números.");
        if (datos.fecha().isAfter(LocalDate.now())) e.put("fecha", "La fecha de firma no puede ser futura.");
        else if (datos.fecha().isBefore(LocalDate.now().minusYears(10))) e.put("fecha", "El documento tiene más de 10 años.");
        if (!e.isEmpty()) throw ErrorApi.campos(e);

        Control c = nuevo(funcionario, TipoControl.NOTARIAL);
        c.setDocumento("Folio " + datos.folio().trim());
        c.setNombre(datos.menor().trim());
        c.setAprobado(registro.autorizacionValida(datos.folio()));
        c.setDetalle(c.isAprobado()
                ? "Autorización válida de " + datos.notaria().trim() + "."
                : "El folio no figura en el registro de notarías.");
        return cerrar(funcionario, c, "Verificó una autorización notarial");
    }

    private Control nuevo(Usuario funcionario, TipoControl tipo) {
        Control c = new Control();
        c.setTipo(tipo);
        c.setFolio("CT-" + ThreadLocalRandom.current().nextInt(100_000, 1_000_000));
        c.setFuncionario(funcionario.getNombre());
        c.setPaso(funcionario.getPaso());
        return c;
    }

    private Control cerrar(Usuario funcionario, Control c, String accion) {
        controles.save(c);
        if (c.isAprobado()) auditoria.anotar(funcionario, accion, c.getFolio());
        else auditoria.avisar(funcionario, accion, c.getFolio() + ", con alerta");
        return c;
    }
}
