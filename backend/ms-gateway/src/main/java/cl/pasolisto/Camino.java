package cl.pasolisto;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.util.UrlPathHelper;

final class Camino {

    private Camino() {
    }

    // getRequestURI llega sin decodificar: con /%61pi o /api;x se saltaría los filtros
    static String de(HttpServletRequest pedido) {
        return UrlPathHelper.defaultInstance.getPathWithinApplication(pedido);
    }

    static boolean esApi(HttpServletRequest pedido) {
        return de(pedido).startsWith("/api/");
    }
}
