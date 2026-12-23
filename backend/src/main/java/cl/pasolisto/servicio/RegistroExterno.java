package cl.pasolisto.servicio;

public interface RegistroExterno {

    boolean documentoVigente(String documento);

    boolean autorizacionValida(String folio);

    boolean vehiculoSinAvisosEnArgentina(String patente);
}
