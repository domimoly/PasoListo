package cl.pasolisto.dto;

import cl.pasolisto.comun.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class Acceso {

    private Acceso() {
    }

    public record Entrada(
            @NotBlank(message = "Escriba su RUN o pasaporte.") String documento,
            @NotBlank(message = "Escriba su contraseña.") String clave,
            String codigo,
            boolean funcionario) {
    }

    public record Sesion(String token, String nombre, String documento, String nacionalidad, Rol rol, boolean supervisor, boolean pideCodigo,
                         String codigoDemo) {
    }

    public record Salida(@NotBlank @Size(max = 1000) String token) {
    }

    public record Registro(
            @NotBlank(message = "Escriba su RUN o pasaporte.") String documento,
            @NotBlank(message = "Escriba su nombre completo.") @Size(min = 5, max = 100, message = "El nombre debe tener al menos 5 letras.") String nombre,
            @NotBlank(message = "Escriba su correo.") @Email(message = "El correo no es válido. Ejemplo: nombre@correo.cl") String correo,
            @NotBlank(message = "Elija su nacionalidad.") String nacionalidad,
            @NotNull(message = "Elija su fecha de nacimiento.") @Past(message = "La fecha de nacimiento no puede ser futura.") LocalDate nacimiento,
            @NotBlank(message = "Escriba una contraseña.") @Size(min = 8, max = 72, message = "La contraseña debe tener al menos 8 caracteres.") String clave) {
    }

    public record Recuperar(
            @NotBlank(message = "Escriba su RUN o pasaporte.") String documento,
            @NotBlank(message = "Escriba su correo.") String correo) {
    }

    public record Restablecer(
            @NotBlank String documento,
            @NotBlank(message = "Escriba el código.") String codigo,
            @NotBlank(message = "Escriba una contraseña.") @Size(min = 8, max = 72, message = "La contraseña debe tener al menos 8 caracteres.") String clave) {
    }

    public record CodigoEnviado(String mensaje, String codigoDemo) {
    }

    public record CambioClave(
            @NotBlank(message = "Escriba su contraseña actual.") String actual,
            @NotBlank(message = "Escriba una contraseña.") @Size(min = 8, max = 72, message = "La contraseña debe tener al menos 8 caracteres.") String clave) {
    }

    public record Prueba(String nombre, String documento, String clave, boolean funcionario) {
    }

    public record Perfil(
            @NotBlank(message = "Escriba su nombre completo.") @Size(min = 5, max = 100, message = "El nombre debe tener al menos 5 letras.") String nombre,
            @NotBlank(message = "Escriba su correo.") @Email(message = "El correo no es válido. Ejemplo: nombre@correo.cl") String correo,
            @NotBlank(message = "Elija su nacionalidad.") String nacionalidad) {
    }
}
