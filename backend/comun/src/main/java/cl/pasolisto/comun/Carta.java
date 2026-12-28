package cl.pasolisto.comun;

import java.time.Instant;

public record Carta(String correo, String asunto, String texto, Instant vence) {
}
