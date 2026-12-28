package cl.pasolisto.comun;

import java.time.LocalDateTime;

public record Mensaje(String destino, String correo, String asunto, String texto, String enlace, LocalDateTime fecha) {

    public static final String CASILLA_SAG = "SAG";

    public static Mensaje para(String destino, String asunto, String texto, String enlace) {
        return new Mensaje(destino, null, asunto, texto, enlace, LocalDateTime.now());
    }

    public static Mensaje al(String correo, String destino, String asunto, String texto) {
        return new Mensaje(destino, correo, asunto, texto, null, LocalDateTime.now());
    }
}
