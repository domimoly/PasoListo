package cl.pasolisto.comun;

import java.time.LocalDateTime;

public record Anotacion(String nombre, Rol rol, String accion, String detalle, String ip, boolean atencion, LocalDateTime fecha) {
}
