package cl.pasolisto.config;

import java.util.Map;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class ErrorApi extends RuntimeException {

    private final HttpStatus estado;
    private final transient Map<String, String> campos;

    public ErrorApi(HttpStatus estado, String mensaje, Map<String, String> campos) {
        super(mensaje);
        this.estado = estado;
        this.campos = campos;
    }

    public static ErrorApi invalido(String mensaje) {
        return new ErrorApi(HttpStatus.BAD_REQUEST, mensaje, Map.of());
    }

    public static ErrorApi campos(Map<String, String> campos) {
        return new ErrorApi(HttpStatus.BAD_REQUEST, "Revise los datos marcados.", campos);
    }

    public static ErrorApi noExiste(String mensaje) {
        return new ErrorApi(HttpStatus.NOT_FOUND, mensaje, Map.of());
    }
}
