package cl.pasolisto.comun;

import java.time.LocalDate;

public record Pase(String documento, String nombre, Rol rol, String paso, boolean supervisor, LocalDate nacimiento) {
}
