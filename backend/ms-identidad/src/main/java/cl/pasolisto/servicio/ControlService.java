package cl.pasolisto.servicio;

import cl.pasolisto.clientes.Notaria;
import cl.pasolisto.clientes.Seguridad;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.Auditor;
import cl.pasolisto.comun.Cruce;
import cl.pasolisto.comun.ErrorApi;
import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.comun.Opciones;
import cl.pasolisto.comun.Partes;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Validador;
import cl.pasolisto.dto.Controles;
import cl.pasolisto.modelo.Control;
import cl.pasolisto.modelo.TipoControl;
import cl.pasolisto.repositorio.ControlRepository;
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
    private final RegistroCivil registro;
    private final Seguridad seguridad;
    private final Notaria notaria;
    private final Vehiculos vehiculos;
    private final Auditor auditor;

    public List<Control> ultimos(int pagina) {
        return controles.findByOrderByFechaDescIdDesc(Partes.de(pagina));
    }

    public List<Control> delFuncionario(Pase funcionario) {
        return controles.findTop10ByFuncionarioOrderByFechaDesc(funcionario.nombre());
    }

    public Controles.Turno turno(Pase funcionario) {
        LocalDateTime hoy = LocalDate.now().atStartOfDay();
        return new Controles.Turno(controles.countByFuncionarioAndFechaAfter(funcionario.nombre(), hoy),
                controles.countByFuncionarioAndAprobadoFalseAndFechaAfter(funcionario.nombre(), hoy),
                vehiculos.enInspeccion());
    }

    public Control identidad(Pase funcionario, Controles.Identidad datos) {
        boolean correcto = datos.pasaporte() ? Validador.pasaporte(datos.documento()) : Validador.rut(datos.documento());
        if (!correcto) {
            throw ErrorApi.campos(Map.of("documento", datos.pasaporte()
                    ? "El pasaporte debe tener entre 6 y 9 letras o números."
                    : "El RUN no es válido. Ejemplo: 12.345.678-5"));
        }
        Control c = nuevo(funcionario, TipoControl.IDENTIDAD);
        c.setDocumento(Validador.normalizar(datos.documento()));
        Seguridad.Persona persona = seguridad.persona(c.getDocumento());
        c.setNombre(persona == null ? "Sin cuenta en el sistema" : persona.nombre());
        c.setAprobado(registro.documentoVigente(c.getDocumento()));
        c.setDetalle(c.isAprobado() ? "Documento vigente y sin alertas." : "El documento está vencido o tiene una orden de retención.");
        return cerrar(funcionario, c, "Validó una identidad");
    }

    public Control menor(Pase funcionario, Controles.Menor datos) {
        Map<String, String> e = new LinkedHashMap<>();
        if (!Validador.documento(datos.documento())) e.put("documento", "El documento del menor no es válido.");
        if (!Validador.documento(datos.documentoAdulto())) e.put("documentoAdulto", "El documento del adulto no es válido.");
        else if (Validador.normalizar(datos.documento()).equals(Validador.normalizar(datos.documentoAdulto()))) {
            e.put("documentoAdulto", "Es el mismo documento del menor.");
        }
        if (datos.nacimiento().isAfter(LocalDate.now())) e.put("nacimiento", "La fecha de nacimiento no puede ser futura.");
        else if (Validador.edad(datos.nacimiento()) >= 18) e.put("nacimiento", "La persona debe ser menor de 18 años.");
        if (Opciones.falta(Opciones.CRUCES, datos.movimiento())) e.put("movimiento", "Elija si sale o entra al país.");
        if (Opciones.falta(Opciones.COMPANIAS, datos.compania())) e.put("compania", "Elija con quién viaja.");
        boolean permiso = Validador.pidePermiso(datos.movimiento(), datos.compania());
        if (permiso && !Validador.folioNotarial(datos.folioNotarial())) {
            e.put("folioNotarial", "Escriba el folio del permiso notarial. Tiene entre 4 y 10 números.");
        }
        if (!Validador.nombre(datos.nombre())) e.put("nombre", "Escriba el nombre completo, sin números.");
        if (!Validador.nombre(datos.adulto())) e.put("adulto", "Escriba el nombre completo, sin números.");
        if (!e.isEmpty()) throw ErrorApi.campos(e);

        boolean documentos = registro.documentoVigente(datos.documento()) && registro.documentoVigente(datos.documentoAdulto());
        boolean autorizado = !permiso || notaria.autorizacionValida(datos.folioNotarial());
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

    public void registrar(Controles.Autorizado datos) {
        Control c = new Control();
        c.setTipo(TipoControl.MENOR);
        c.setFolio(folio());
        c.setDocumento(datos.documento());
        c.setNombre(datos.nombre());
        c.setMovimiento(datos.movimiento());
        c.setAcompanante(datos.acompanante());
        c.setPaso(datos.paso());
        c.setFuncionario(datos.funcionario());
        c.setFecha(datos.fecha());
        c.setAprobado(true);
        c.setDetalle("Registrado con el trámite " + datos.tramite() + ".");
        controles.save(c);
    }

    public List<Cruce> cruces(LocalDateTime desde, LocalDateTime hasta) {
        return controles.findByTipoAndFechaBetween(TipoControl.MENOR, desde, hasta).stream()
                .map(c -> new Cruce(c.getFecha(), c.getPaso(), !Opciones.SALIDA.equals(c.getMovimiento()), 1,
                        c.isAprobado() ? EstadoTransito.APROBADO : EstadoTransito.RECHAZADO, null, 0)).toList();
    }

    public Control notarial(Pase funcionario, Controles.Notarial datos) {
        Map<String, String> e = new LinkedHashMap<>();
        if (!Validador.folioNotarial(datos.folio())) e.put("folio", "El folio debe tener entre 4 y 10 números.");
        if (datos.fecha().isAfter(LocalDate.now())) e.put("fecha", "La fecha de firma no puede ser futura.");
        else if (datos.fecha().isBefore(LocalDate.now().minusYears(10))) e.put("fecha", "El documento tiene más de 10 años.");
        if (!e.isEmpty()) throw ErrorApi.campos(e);

        Control c = nuevo(funcionario, TipoControl.NOTARIAL);
        c.setDocumento("Folio " + datos.folio().trim());
        c.setNombre(datos.menor().trim());
        c.setAprobado(notaria.autorizacionValida(datos.folio()));
        c.setDetalle(c.isAprobado()
                ? "Autorización válida de " + datos.notaria().trim() + "."
                : "El folio no figura en el registro de notarías.");
        return cerrar(funcionario, c, "Verificó una autorización notarial");
    }

    private Control nuevo(Pase funcionario, TipoControl tipo) {
        Control c = new Control();
        c.setTipo(tipo);
        c.setFolio(folio());
        c.setFuncionario(funcionario.nombre());
        c.setPaso(funcionario.paso());
        return c;
    }

    private Control cerrar(Pase funcionario, Control c, String accion) {
        controles.save(c);
        if (c.isAprobado()) auditor.anotar(funcionario, accion, c.getFolio());
        else auditor.avisar(funcionario, accion, c.getFolio() + ", con alerta");
        return c;
    }

    private static String folio() {
        return "CT-" + ThreadLocalRandom.current().nextInt(100_000, 1_000_000);
    }
}
