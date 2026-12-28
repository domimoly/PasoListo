package cl.pasolisto.comun;

import java.time.LocalDate;
import java.time.Period;
import java.util.Locale;

public final class Validador {

    private Validador() {
    }

    public static String normalizar(String documento) {
        return documento == null ? "" : documento.replaceAll("[.\\s]", "").toUpperCase(Locale.ROOT);
    }

    public static boolean rut(String valor) {
        String rut = normalizar(valor);
        if (!rut.matches("\\d{7,8}-[\\dK]")) return false;
        String cuerpo = rut.substring(0, rut.length() - 2);
        int suma = 0;
        int factor = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * factor;
            factor = factor == 7 ? 2 : factor + 1;
        }
        int resto = 11 - suma % 11;
        String dv = resto == 11 ? "0" : resto == 10 ? "K" : String.valueOf(resto);
        return rut.endsWith(dv);
    }

    public static boolean pasaporte(String valor) {
        return normalizar(valor).matches("[A-Z0-9]{6,9}");
    }

    public static boolean documento(String valor) {
        return rut(valor) || pasaporte(valor);
    }

    public static String limpiarPatente(String patente) {
        return patente == null ? null : patente.replaceAll("[\\s·-]", "").toUpperCase(Locale.ROOT);
    }

    public static boolean patente(String pais, String valor) {
        String patente = valor == null ? "" : limpiarPatente(valor);
        return switch (pais == null ? "" : pais) {
            case "Chile" -> patente.matches("[BCDFGHJKLPRSTVWXYZ]{4}\\d{2}|[A-Z]{2}\\d{4}");
            case "Argentina" -> patente.matches("[A-Z]{3}\\d{3}|[A-Z]{2}\\d{3}[A-Z]{2}");
            default -> patente.matches("[A-Z0-9]{5,8}");
        };
    }

    public static boolean nombre(String valor) {
        return valor != null && valor.trim().matches("\\p{IsLatin}[\\p{IsLatin}\\p{M} '’-]{4,99}");
    }

    public static boolean folioNotarial(String valor) {
        return valor != null && valor.trim().matches("\\d{4,10}");
    }

    public static boolean pidePermiso(String cruce, String compania) {
        return !Opciones.INGRESO.equals(cruce) && !Opciones.DOS_PADRES.equals(compania);
    }

    public static int edad(LocalDate nacimiento) {
        return Period.between(nacimiento, LocalDate.now()).getYears();
    }

    public static boolean vacio(String valor) {
        return valor == null || valor.isBlank();
    }
}
