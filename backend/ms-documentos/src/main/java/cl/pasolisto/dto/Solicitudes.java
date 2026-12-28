package cl.pasolisto.dto;

import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Builder;

public final class Solicitudes {

    private Solicitudes() {
    }

    @Builder
    public record DatosTramite(
            @NotNull TipoTramite tipo, boolean borrador,
            @Size(max = 40, message = "Elija el paso fronterizo.") String paso,
            @Size(max = 40, message = "Elija si sale o entra al país.") String cruce, LocalDate fecha,
            @Size(max = 12, message = "La patente es demasiado larga.") String patente,
            @Size(max = 40, message = "Elija el país de la patente.") String paisPatente,
            @Size(max = 40, message = "Elija el tipo de vehículo.") String tipoVehiculo,
            @Size(max = 40, message = "Use máximo 40 letras.") String marca, @Size(max = 40, message = "Use máximo 40 letras.") String modelo,
            Integer anio, Integer dias,
            @Size(max = 40, message = "Elija si lleva un animal o un producto.") String categoria,
            @Size(max = 40, message = "Elija qué va a declarar.") String producto,
            @Size(max = 40, message = "Use máximo 40 letras.") String cantidad,
            @Size(max = 200, message = "Use máximo 200 letras.") String descripcion,
            Boolean certificado, @Size(max = 30, message = "Use máximo 30 letras.") String numeroCertificado,
            @Size(max = 40, message = "Elija el país de origen.") String paisOrigen,
            @Size(max = 100, message = "Use máximo 100 letras.") String menor,
            @Size(max = 20, message = "El documento es demasiado largo.") String documentoMenor, LocalDate nacimientoMenor,
            @Size(max = 40, message = "Elija con quién viaja.") String compania,
            @Size(max = 10, message = "El folio debe tener entre 4 y 10 números.") String folioNotarial,
            @Size(max = 80, message = "Use máximo 80 letras.") String notaria) {
    }

    public record BuscarFolio(
            @NotBlank(message = "Escriba el folio.") String folio,
            @NotBlank(message = "Escriba el documento de quien hizo el trámite.") String documento) {
    }

    public record Consulta(String folio, TipoTramite tipo, EstadoTramite estado, String motivo, String paso, LocalDate fecha, LocalDateTime revisado) {
    }

    public record Decision(boolean aprobar, @Size(max = 400, message = "Use máximo 400 letras.") String motivo) {
    }
}
