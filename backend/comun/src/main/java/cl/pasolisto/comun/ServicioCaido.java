package cl.pasolisto.comun;

public class ServicioCaido extends RuntimeException {

    public ServicioCaido(String servicio, Throwable causa) {
        super(servicio + " no responde", causa);
    }
}
