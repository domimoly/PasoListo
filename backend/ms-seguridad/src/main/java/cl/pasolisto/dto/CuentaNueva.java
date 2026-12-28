package cl.pasolisto.dto;

import cl.pasolisto.comun.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CuentaNueva(
        @NotBlank(message = "Escriba el RUN.") @Size(max = 20, message = "El RUN no es válido. Ejemplo: 12.345.678-5") String documento,
        @NotBlank(message = "Escriba el nombre completo.") String nombre,
        @NotBlank(message = "Escriba el correo.") @Email(message = "El correo no es válido. Ejemplo: nombre@correo.cl")
        @Size(max = 100, message = "Use máximo 100 letras.") String correo,
        @NotNull(message = "Elija el cargo.") Rol rol,
        String paso,
        boolean supervisor) {
}
