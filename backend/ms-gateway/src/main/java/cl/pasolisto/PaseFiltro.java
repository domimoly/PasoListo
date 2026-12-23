package cl.pasolisto;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.client.loadbalancer.LoadBalancerInterceptor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.filter.OncePerRequestFilter;

@Slf4j
@Component
public class PaseFiltro extends OncePerRequestFilter {

    private static final String PAGINA = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; "
            + "base-uri 'self'; frame-ancestors 'none'";

    private final RestClient seguridad;

    public PaseFiltro(LoadBalancerInterceptor balanceador) {
        seguridad = RestClient.builder().baseUrl("http://ms-seguridad/interno/pase").requestInterceptor(balanceador).build();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest pedido, HttpServletResponse respuesta, FilterChain sigue) throws ServletException, IOException {
        respuesta.setHeader("Content-Security-Policy", PAGINA);
        respuesta.setHeader("X-Content-Type-Options", "nosniff");
        respuesta.setHeader("Referrer-Policy", "same-origin");
        if (!pedido.getRequestURI().startsWith("/api/")) {
            sigue.doFilter(pedido, respuesta);
            return;
        }
        try {
            String sesion = pedido.getHeader("Authorization");
            sigue.doFilter(new Interno(pedido, sesion == null ? null : cambiar(sesion)), respuesta);
        } catch (RestClientException | IllegalStateException | ServletException e) {
            log.warn("{} no se pudo atender: {}", pedido.getRequestURI(), e.getMessage());
            respuesta.setStatus(503);
            respuesta.setContentType("application/json;charset=UTF-8");
            respuesta.getWriter().write("{\"mensaje\":\"Una parte del sistema no está disponible. Intente de nuevo en unos minutos.\"}");
        }
    }

    private String cambiar(String sesion) {
        return seguridad.get().header("Authorization", sesion).exchange((peticion, respuesta) -> {
            if (respuesta.getStatusCode().is5xxServerError()) throw new IllegalStateException("ms-seguridad respondió " + respuesta.getStatusCode());
            return respuesta.getStatusCode().is2xxSuccessful() ? "Bearer " + respuesta.bodyTo(String.class) : null;
        });
    }

    private static final class Interno extends HttpServletRequestWrapper {

        private final Map<String, String> propias = new HashMap<>();

        private Interno(HttpServletRequest pedido, String pase) {
            super(pedido);
            propias.put("authorization", pase);
            propias.put("x-ip", pedido.getRemoteAddr());
        }

        @Override
        public String getHeader(String nombre) {
            String clave = nombre.toLowerCase(Locale.ROOT);
            return propias.containsKey(clave) ? propias.get(clave) : super.getHeader(nombre);
        }

        @Override
        public Enumeration<String> getHeaders(String nombre) {
            String clave = nombre.toLowerCase(Locale.ROOT);
            if (!propias.containsKey(clave)) return super.getHeaders(nombre);
            return propias.get(clave) == null ? Collections.emptyEnumeration() : Collections.enumeration(List.of(propias.get(clave)));
        }

        @Override
        public Enumeration<String> getHeaderNames() {
            Set<String> nombres = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
            nombres.addAll(Collections.list(super.getHeaderNames()));
            propias.forEach((nombre, valor) -> {
                if (valor == null) nombres.remove(nombre);
                else nombres.add(nombre);
            });
            return Collections.enumeration(nombres);
        }
    }
}
