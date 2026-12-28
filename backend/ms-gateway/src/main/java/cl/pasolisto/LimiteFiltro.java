package cl.pasolisto;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class LimiteFiltro extends OncePerRequestFilter {

    private static final int MAX_CUERPO = 64 * 1024;

    private final int porMinuto;
    private final Map<String, Integer> pedidos = new HashMap<>();
    private long minuto;

    public LimiteFiltro(@Value("${app.intentos-por-minuto}") int porMinuto) {
        this.porMinuto = porMinuto;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest pedido) {
        return !Camino.esApi(pedido);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest pedido, HttpServletResponse respuesta, FilterChain sigue) throws ServletException, IOException {
        if (pedido.getContentLengthLong() > MAX_CUERPO || pedido.getHeader("Transfer-Encoding") != null) {
            responder(respuesta, 413, "Los datos enviados son demasiado grandes.");
        } else if (sinCuenta(pedido) && sePaso(pedido.getRemoteAddr())) {
            responder(respuesta, 429, "Demasiados intentos desde su conexión. Espere un minuto y vuelva a probar.");
        } else {
            sigue.doFilter(pedido, respuesta);
        }
    }

    private static boolean sinCuenta(HttpServletRequest pedido) {
        String ruta = Camino.de(pedido);
        return pedido.getMethod().equals("POST") && (ruta.startsWith("/api/acceso/") || ruta.startsWith("/api/consulta"));
    }

    private synchronized boolean sePaso(String ip) {
        long ahora = System.currentTimeMillis() / 60_000;
        if (ahora != minuto) {
            pedidos.clear();
            minuto = ahora;
        }
        return pedidos.merge(ip, 1, Integer::sum) > porMinuto;
    }

    private static void responder(HttpServletResponse respuesta, int estado, String mensaje) throws IOException {
        respuesta.setStatus(estado);
        respuesta.setContentType("application/json;charset=UTF-8");
        respuesta.getWriter().write("{\"mensaje\":\"" + mensaje + "\"}");
    }
}
