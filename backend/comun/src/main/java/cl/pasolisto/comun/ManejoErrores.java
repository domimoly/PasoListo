package cl.pasolisto.comun;

import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@Slf4j
@RestControllerAdvice
public class ManejoErrores {

    public record Respuesta(String mensaje, Map<String, String> campos) {
    }

    @ExceptionHandler(ErrorApi.class)
    ResponseEntity<Respuesta> propio(ErrorApi e) {
        return ResponseEntity.status(e.getEstado()).body(new Respuesta(e.getMessage(), e.getCampos()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Respuesta> campos(MethodArgumentNotValidException e) {
        Map<String, String> campos = new LinkedHashMap<>();
        e.getFieldErrors().forEach(f -> campos.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new Respuesta("Revise los datos marcados.", campos));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<Respuesta> ilegible(Exception e) {
        return ResponseEntity.badRequest().body(new Respuesta("Los datos enviados no se pudieron leer.", Map.of()));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ResponseEntity<Respuesta> alMismoTiempo(OptimisticLockingFailureException e) {
        return ResponseEntity.status(409).body(new Respuesta("Otra persona acaba de cambiar esto. Actualice la página para ver cómo quedó.", Map.of()));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<Respuesta> ruta(NoResourceFoundException e) {
        return ResponseEntity.status(404).body(new Respuesta("Esa página no existe.", Map.of()));
    }

    @ExceptionHandler(ServicioCaido.class)
    ResponseEntity<Respuesta> caido(ServicioCaido e) {
        log.warn(e.getMessage());
        return ResponseEntity.status(503).body(new Respuesta("Una parte del sistema no está disponible. Intente de nuevo en unos minutos.", Map.of()));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Respuesta> inesperado(Exception e) {
        log.error("Error sin manejar", e);
        return ResponseEntity.internalServerError()
                .body(new Respuesta("No pudimos completar la operación. Intente de nuevo en unos minutos.", Map.of()));
    }
}
