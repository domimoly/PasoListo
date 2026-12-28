package cl.pasolisto.comun;

import java.util.List;

public final class Opciones {

    public static final String SALIDA = "Salida del país";
    public static final String INGRESO = "Ingreso al país";
    public static final String DOS_PADRES = "Sus dos padres";
    public static final String ANIMAL = "Animal";

    public static final List<String> CRUCES = List.of(SALIDA, INGRESO);
    public static final List<String> COMPANIAS = List.of(DOS_PADRES, "Uno de sus padres", "Otro adulto", "Viaja solo");
    public static final List<String> PASOS = List.of("Los Libertadores", "Cardenal Samoré", "Chacalluta");
    public static final List<String> PAISES = List.of("Chile", "Argentina", "Bolivia", "Brasil", "Perú", "Otro");
    public static final List<String> VEHICULOS = List.of("Auto", "Camioneta", "Moto", "Casa rodante", "Furgón");
    public static final List<String> CATEGORIAS = List.of(ANIMAL, "Producto");
    public static final List<String> ANIMALES = List.of("Perro", "Gato", "Ave", "Caballo", "Otro animal");
    public static final List<String> PRODUCTOS = List.of("Frutas", "Verduras", "Carnes", "Lácteos", "Miel", "Semillas o plantas", "Madera");

    private Opciones() {
    }

    public static boolean falta(List<String> lista, String valor) {
        return valor == null || !lista.contains(valor);
    }
}
