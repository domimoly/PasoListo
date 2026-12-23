package cl.pasolisto.servicio;

import cl.pasolisto.config.ErrorApi;
import cl.pasolisto.dto.Solicitudes;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.Rol;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.TramiteRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TramiteService {

    private static final int MAX_DIAS = 180;
    private static final String INGRESO = "Ingreso al país";
    private static final Map<TipoTramite, String> PREFIJOS = Map.of(TipoTramite.VEHICULO, "VH-", TipoTramite.SAG, "SAG-", TipoTramite.MENOR, "ME-");

    private final TramiteRepository tramites;
    private final AlertaService alertas;
    private final AuditoriaService auditoria;
    private final CorreoService correos;

    public List<Tramite> deUsuario(Usuario usuario) {
        return tramites.findByUsuarioIdOrderByCreadoDesc(usuario.getId());
    }

    public List<Tramite> enviados(TipoTramite tipo) {
        return tramites.findByTipoAndEstadoNotOrderByCreadoDesc(tipo, EstadoTramite.BORRADOR);
    }

    @Transactional
    public Tramite guardar(Usuario usuario, String folio, Solicitudes.DatosTramite datos) {
        Tramite t = folio == null ? nuevo(usuario, datos.tipo()) : borrador(usuario, folio);
        copiar(t, datos);
        if (!datos.borrador()) {
            Map<String, String> errores = revisar(t, usuario);
            if (!errores.isEmpty()) throw ErrorApi.campos(errores);
        }
        t.setEstado(datos.borrador() ? EstadoTramite.BORRADOR : EstadoTramite.PENDIENTE);
        tramites.save(t);
        if (!datos.borrador()) {
            alertas.revisar(t);
            auditoria.anotar(usuario, "Envió un trámite", t.getFolio());
            correos.recibido(t);
        }
        return t;
    }

    @Transactional
    public Tramite corregir(Usuario usuario, String folio) {
        Tramite rechazado = propio(usuario, folio);
        if (rechazado.getEstado() != EstadoTramite.RECHAZADO) throw ErrorApi.invalido("Solo se corrigen los trámites rechazados.");
        Tramite t = nuevo(usuario, rechazado.getTipo());
        BeanUtils.copyProperties(rechazado, t, "id", "version", "folio", "estado", "motivo", "revisadoPor", "revisado", "creado");
        t.setEstado(EstadoTramite.BORRADOR);
        if (t.getFecha() != null && t.getFecha().isBefore(LocalDate.now())) t.setFecha(null);
        return tramites.save(t);
    }

    @Transactional
    public void eliminar(Usuario usuario, String folio) {
        tramites.delete(borrador(usuario, folio));
    }

    public Tramite buscar(String folio) {
        return tramites.findByFolio(folio.trim().toUpperCase(Locale.ROOT))
                .filter(t -> t.getEstado() != EstadoTramite.BORRADOR)
                .orElseThrow(() -> ErrorApi.noExiste("No hay ningún trámite con ese folio. Revise que esté completo, por ejemplo VH-482910."));
    }

    public Tramite propio(Usuario usuario, String folio) {
        return tramites.findByFolio(folio)
                .filter(t -> t.getUsuario().getId().equals(usuario.getId()))
                .orElseThrow(() -> ErrorApi.noExiste("No encontramos ese trámite en su cuenta."));
    }

    public Tramite consultar(Solicitudes.BuscarFolio datos) {
        return tramites.findByFolio(datos.folio().trim().toUpperCase(Locale.ROOT))
                .filter(t -> t.getEstado() != EstadoTramite.BORRADOR && t.documento().equals(Validador.normalizar(datos.documento())))
                .orElseThrow(() -> ErrorApi.noExiste("No hay ningún trámite con ese folio y ese documento. Revise los dos datos."));
    }

    public Optional<Tramite> porPatente(String patente) {
        return tramites.findFirstByPatenteAndEstadoNotOrderByCreadoDesc(patente, EstadoTramite.BORRADOR);
    }

    @Transactional
    public Tramite decidir(Usuario funcionario, String folio, Solicitudes.Decision decision) {
        Tramite t = buscar(folio);
        if ((t.getTipo() == TipoTramite.SAG) != (funcionario.getRol() == Rol.SAG)) {
            throw ErrorApi.noExiste(t.getTipo() == TipoTramite.SAG ? "Esa declaración la revisa el SAG." : "Ese trámite lo revisa la PDI.");
        }
        if (t.getEstado() != EstadoTramite.PENDIENTE) throw ErrorApi.invalido("Este trámite ya fue revisado.");
        if (!decision.aprobar() && Validador.vacio(decision.motivo())) {
            throw ErrorApi.campos(Map.of("motivo", "Explique el motivo para que el pasajero sepa qué corregir."));
        }
        if (t.getTipo() == TipoTramite.SAG) alertas.exigirSupervisor(t, funcionario);
        t.setEstado(decision.aprobar() ? EstadoTramite.APROBADO : EstadoTramite.RECHAZADO);
        t.setMotivo(decision.aprobar() ? null : decision.motivo().trim());
        t.setRevisadoPor(funcionario.getNombre());
        t.setRevisado(LocalDateTime.now());
        if (t.getTipo() == TipoTramite.SAG) {
            alertas.cerrarPorTramite(t, funcionario, decision.aprobar() ? "Ingreso autorizado" : "Ingreso rechazado");
        }
        auditoria.anotar(funcionario, decision.aprobar() ? "Aprobó un trámite" : "Rechazó un trámite", t.getFolio());
        correos.revisado(t);
        return tramites.save(t);
    }

    private Tramite nuevo(Usuario usuario, TipoTramite tipo) {
        Tramite t = new Tramite();
        t.setUsuario(usuario);
        t.setTipo(tipo);
        String folio;
        do {
            folio = PREFIJOS.get(tipo) + ThreadLocalRandom.current().nextInt(100_000, 1_000_000);
        } while (tramites.existsByFolio(folio));
        t.setFolio(folio);
        return t;
    }

    private Tramite borrador(Usuario usuario, String folio) {
        Tramite t = propio(usuario, folio);
        if (t.getEstado() != EstadoTramite.BORRADOR) throw ErrorApi.invalido("Este trámite ya fue enviado y no se puede cambiar.");
        return t;
    }

    private void copiar(Tramite t, Solicitudes.DatosTramite d) {
        t.setPaso(d.paso());
        t.setCruce(d.cruce());
        t.setFecha(d.fecha());
        if (t.getTipo() == TipoTramite.VEHICULO) {
            t.setPatente(limpiarPatente(d.patente()));
            t.setPaisPatente(d.paisPatente());
            t.setTipoVehiculo(d.tipoVehiculo());
            t.setMarca(d.marca());
            t.setModelo(d.modelo());
            t.setAnio(d.anio());
            t.setDias(d.dias());
        } else if (t.getTipo() == TipoTramite.SAG) {
            t.setCruce(INGRESO);
            t.setCategoria(d.categoria());
            t.setProducto(d.producto());
            t.setCantidad(d.cantidad());
            t.setDescripcion("Animal".equals(d.categoria()) ? null : d.descripcion());
            t.setCertificado(Boolean.TRUE.equals(d.certificado()));
            t.setNumeroCertificado(t.getCertificado() ? d.numeroCertificado() : null);
            t.setPaisOrigen(d.paisOrigen());
        } else {
            boolean permiso = Validador.pidePermiso(d.cruce(), d.compania());
            t.setMenor(d.menor());
            t.setDocumentoMenor(Validador.normalizar(d.documentoMenor()));
            t.setNacimientoMenor(d.nacimientoMenor());
            t.setCompania(d.compania());
            t.setFolioNotarial(permiso ? d.folioNotarial() : null);
            t.setNotaria(permiso ? d.notaria() : null);
        }
    }

    private Map<String, String> revisar(Tramite t, Usuario usuario) {
        Map<String, String> e = new LinkedHashMap<>();
        if (Validador.vacio(t.getPaso())) e.put("paso", "Elija el paso fronterizo.");
        if (Validador.vacio(t.getCruce())) e.put("cruce", "Elija si sale o entra al país.");
        if (t.getFecha() == null) e.put("fecha", "Elija la fecha del cruce.");
        else if (t.getFecha().isBefore(LocalDate.now())) e.put("fecha", "La fecha del cruce ya pasó.");
        if (t.getTipo() == TipoTramite.VEHICULO) {
            if (!Validador.patente(t.getPaisPatente(), t.getPatente())) {
                e.put("patente", "La patente no tiene el formato de " + (Validador.vacio(t.getPaisPatente()) ? "ese país" : t.getPaisPatente()) + ".");
            }
            if (Validador.vacio(t.getTipoVehiculo())) e.put("tipoVehiculo", "Elija el tipo de vehículo.");
            if (Validador.vacio(t.getMarca())) e.put("marca", "Escriba la marca.");
            if (Validador.vacio(t.getModelo())) e.put("modelo", "Escriba el modelo.");
            int maximo = LocalDate.now().getYear() + 1;
            if (t.getAnio() == null || t.getAnio() < 1950 || t.getAnio() > maximo) e.put("anio", "El año debe estar entre 1950 y " + maximo + ".");
            if (t.getDias() == null || t.getDias() < 1 || t.getDias() >= MAX_DIAS) e.put("dias", "La estadía debe ser de 1 a 179 días.");
        } else if (t.getTipo() == TipoTramite.SAG) {
            boolean animal = "Animal".equals(t.getCategoria());
            if (Validador.vacio(t.getProducto())) e.put("producto", "Elija qué va a declarar.");
            if (Validador.vacio(t.getCantidad())) e.put("cantidad", "Escriba la cantidad. Ejemplo: 2 kg");
            else if (animal && !t.getCantidad().trim().matches("[1-9]|1\\d|20")) e.put("cantidad", "Escriba un número entre 1 y 20.");
            if (!animal && (t.getDescripcion() == null || t.getDescripcion().trim().length() < 10)) {
                e.put("descripcion", "Describa el producto con 10 letras o más.");
            }
            if (t.getCertificado() && (t.getNumeroCertificado() == null || !t.getNumeroCertificado().trim().matches("[A-Za-z0-9-]{5,30}"))) {
                e.put("numeroCertificado", "El número de certificado tiene al menos 5 letras o números.");
            }
            if (Validador.vacio(t.getPaisOrigen())) e.put("paisOrigen", "Elija el país de origen.");
            if (animal && usuario.getNacimiento() != null && Validador.edad(usuario.getNacimiento()) < 18) {
                e.put("categoria", "Solo una persona mayor de 18 años puede declarar un animal.");
            }
        } else {
            if (!Validador.nombre(t.getMenor())) e.put("menor", "Escriba el nombre completo, sin números.");
            if (!Validador.documento(t.getDocumentoMenor())) e.put("documentoMenor", "Use un RUN como 12.345.678-5 o un pasaporte.");
            else if (t.getDocumentoMenor().equals(usuario.getDocumento())) e.put("documentoMenor", "Es el mismo documento de su cuenta.");
            if (t.getNacimientoMenor() == null) e.put("nacimientoMenor", "Elija la fecha de nacimiento.");
            else if (t.getNacimientoMenor().isAfter(LocalDate.now())) e.put("nacimientoMenor", "La fecha de nacimiento no puede ser futura.");
            else if (Validador.edad(t.getNacimientoMenor()) >= 18) e.put("nacimientoMenor", "La persona debe ser menor de 18 años.");
            if (Validador.vacio(t.getCompania())) e.put("compania", "Elija con quién viaja.");
            else if (Validador.pidePermiso(t.getCruce(), t.getCompania())) {
                if (!Validador.folioNotarial(t.getFolioNotarial())) e.put("folioNotarial", "El folio debe tener entre 4 y 10 números.");
                if (Validador.vacio(t.getNotaria())) e.put("notaria", "Escriba el nombre de la notaría.");
            }
        }
        return e;
    }

    static String limpiarPatente(String patente) {
        return patente == null ? null : patente.replaceAll("[\\s·-]", "").toUpperCase(Locale.ROOT);
    }
}
