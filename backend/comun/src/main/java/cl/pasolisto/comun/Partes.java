package cl.pasolisto.comun;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

public final class Partes {

    private static final int FILAS = 100;

    private Partes() {
    }

    public static Pageable de(int pagina) {
        return PageRequest.of(Math.max(pagina, 0), FILAS);
    }
}
