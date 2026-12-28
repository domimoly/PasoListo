package cl.pasolisto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class Controles {

    private Controles() {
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
            @NotBlank(message = "Escriba el nombre del menor.") @Size(max = 100, message = "Use máximo 100 letras.") String menor,
            @NotBlank(message = "Escriba la notaría.") @Size(max = 100, message = "Use máximo 100 letras.") String notaria,
            @NotNull(message = "Elija la fecha de firma.") LocalDate fecha) {
    }

    public record Autorizado(String tramite, String documento, String nombre, String movimiento, String acompanante, String paso,
                             String funcionario, LocalDateTime fecha) {
    }

    public record Turno(long controles, long conAlerta, long enInspeccion) {
    }
}
