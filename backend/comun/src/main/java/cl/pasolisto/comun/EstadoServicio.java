package cl.pasolisto.comun;

public record EstadoServicio(long memoria, long memoriaMaxima, int hilos, long minutos, String base, double latencia, int conexiones, int maximoConexiones) {
}
