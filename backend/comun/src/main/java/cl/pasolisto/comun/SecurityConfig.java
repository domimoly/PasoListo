package cl.pasolisto.comun;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final PaseFilter paseFilter;

    @Bean
    SecurityFilterChain filtros(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/acceso/**", "/api/consulta", "/interno/pase").permitAll()
                        .requestMatchers("/interno/**").hasRole("SERVICIO")
                        .requestMatchers("/api/pasajero/**").hasRole("TURISTA")
                        .requestMatchers(HttpMethod.PUT, "/api/cuenta").hasRole("TURISTA")
                        .requestMatchers("/api/cuenta/eliminar").hasRole("TURISTA")
                        .requestMatchers("/api/control/**").hasRole("PDI")
                        .requestMatchers("/api/sag/**").hasRole("SAG")
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/**").hasAnyRole("TURISTA", "PDI", "SAG", "ADMIN")
                        .anyRequest().permitAll())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) -> responder(res, 401, "Su sesión terminó. Vuelva a entrar."))
                        .accessDeniedHandler((req, res, ex) -> responder(res, 403, "Su cuenta no tiene permiso para ver esto.")))
                .addFilterBefore(paseFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    private static void responder(HttpServletResponse res, int estado, String mensaje) throws IOException {
        res.setStatus(estado);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"mensaje\":\"" + mensaje + "\"}");
    }
}
