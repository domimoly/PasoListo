package cl.pasolisto.dto;

import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.modelo.Evento;
import cl.pasolisto.modelo.Sentido;
import cl.pasolisto.modelo.Transito;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public final class Transitos {

    private Transitos() {
    }

    public record Nuevo(
            @NotBlank(message = "Escriba la patente.") String patente,
            @NotBlank(message = "Escriba el nombre del conductor.") @Size(max = 100, message = "Use máximo 100 letras.") String conductor,
            @NotBlank(message = "Escriba el transportista.") @Size(max = 100, message = "Use máximo 100 letras.") String transportista,
            @NotBlank(message = "Elija el paso.") String paso,
            @NotNull(message = "Elija si sale o entra al país.") Sentido sentido,
            @NotBlank(message = "Escriba la carga.") @Size(max = 100, message = "Use máximo 100 letras.") String carga,
            @NotNull(message = "Escriba el peso.") @DecimalMin(value = "0.1", message = "El peso debe ser mayor que 0.")
            @DecimalMax(value = "45", message = "El máximo permitido es 45 toneladas.") BigDecimal toneladas) {
    }

    public record Cambio(@NotNull EstadoTransito estado) {
    }

    public record Detalle(Transito transito, List<Evento> eventos) {
    }

    public record Pagina(List<Transito> filas, long total, int pagina, int paginas) {
    }
}
