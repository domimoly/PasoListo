package cl.pasolisto.comun;

class EnvioFallido extends RuntimeException {

    EnvioFallido(String servicio) {
        super(servicio + " no pudo procesar un envío");
    }
}
