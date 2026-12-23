package cl.pasolisto.dto;

import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.EstadoTransito;
import cl.pasolisto.modelo.Sentido;
import cl.pasolisto.modelo.TipoTramite;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Builder;

public final class Solicitudes {

    private Solicitudes() {
    }

    @Builder
    public record DatosTramite(
            @NotNull TipoTramite tipo, boolean borrador,
            String paso, String cruce, LocalDate fecha,
            @Size(max = 12, message = "La patente es demasiado larga.") String patente, String paisPatente, String tipoVehiculo,
            @Size(max = 40, message = "Use máximo 40 letras.") String marca, @Size(max = 40, message = "Use máximo 40 letras.") String modelo,
            Integer anio, Integer dias,
            String categoria, String producto,
            @Size(max = 40, message = "Use máximo 40 letras.") String cantidad,
            @Size(max = 200, message = "Use máximo 200 letras.") String descripcion,
            Boolean certificado, @Size(max = 30, message = "Use máximo 30 letras.") String numeroCertificado, String paisOrigen,
            @Size(max = 100, message = "Use máximo 100 letras.") String menor,
            @Size(max = 20, message = "El documento es demasiado largo.") String documentoMenor, LocalDate nacimientoMenor,
            String compania, @Size(max = 10, message = "El folio debe tener entre 4 y 10 números.") String folioNotarial,
            @Size(max = 80, message = "Use máximo 80 letras.") String notaria) {
    }

    public record BuscarFolio(
            @NotBlank(message = "Escriba el folio.") String folio,
            @NotBlank(message = "Escriba el documento de quien hizo el trámite.") String documento) {
    }

    public record Consulta(String folio, TipoTramite tipo, EstadoTramite estado, String motivo, String paso, LocalDate fecha, LocalDateTime revisado) {
    }

    public record Identidad(@NotBlank(message = "Escriba el documento.") String documento, boolean pasaporte) {
    }

    public record Menor(
            @NotBlank(message = "Escriba el nombre del menor.") String nombre,
            @NotBlank(message = "Escriba el documento del menor.") String documento,
            @NotNull(message = "Elija la fecha de nacimiento.") LocalDate nacimiento,
            @NotBlank(message = "Escriba el nombre del adulto.") String adulto,
            @NotBlank(message = "Escriba el documento del adulto.") String documentoAdulto,
            @NotBlank(message = "Elija si sale o entra al país.") String movimiento,
            @NotBlank(message = "Elija con quién viaja.") String compania,
            String folioNotarial) {
    }

    public record Notarial(
            @NotBlank(message = "Escriba el folio.") String folio,
            @NotBlank(message = "Escriba el nombre del menor.") String menor,
            @NotBlank(message = "Escriba la notaría.") String notaria,
            @NotNull(message = "Elija la fecha de firma.") LocalDate fecha) {
    }

    public record Decision(boolean aprobar, @Size(max = 400, message = "Use máximo 400 letras.") String motivo) {
    }

    public record Resolucion(@NotBlank(message = "Elija qué se hizo.") String accion) {
    }

    public record NuevoTransito(
            @NotBlank(message = "Escriba la patente.") String patente,
            @NotBlank(message = "Escriba el nombre del conductor.") String conductor,
            @NotBlank(message = "Escriba el transportista.") String transportista,
            @NotBlank(message = "Elija el paso.") String paso,
            @NotNull(message = "Elija si sale o entra al país.") Sentido sentido,
            @NotBlank(message = "Escriba la carga.") String carga,
            @NotNull(message = "Escriba el peso.") @DecimalMin(value = "0.1", message = "El peso debe ser mayor que 0.")
            @DecimalMax(value = "45", message = "El máximo permitido es 45 toneladas.") BigDecimal toneladas) {
    }

    public record CambioTransito(@NotNull EstadoTransito estado) {
    }

    public record Activar(boolean activo) {
    }
}
