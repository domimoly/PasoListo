package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {"eureka.client.enabled=false", "app.intentos-por-minuto=3"})
@AutoConfigureMockMvc
class GatewayTest {

    @Autowired
    private MockMvc mvc;

    @Test
    void siSeguridadNoRespondeLoDiceConClaridad() throws Exception {
        mvc.perform(get("/api/cuenta").header("Authorization", "Bearer algo")).andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.mensaje", containsString("no está disponible")));
    }

    @Test
    void dicePorQueTodaviaNoEstaListo() throws Exception {
        mvc.perform(get("/listo")).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$", hasSize(6)));
    }

    @Test
    void lasRespuestasLlevanLaPoliticaDeSeguridad() throws Exception {
        mvc.perform(get("/api/no-existe")).andExpect(status().isNotFound()).andExpect(header().string("Content-Security-Policy", containsString("frame-ancestors 'none'")));
    }

    @Test
    void rechazaLosPedidosGigantes() throws Exception {
        mvc.perform(post("/api/acceso/entrar").content(new byte[70_000])).andExpect(status().isContentTooLarge());
        mvc.perform(post("/api/cuenta").header("Transfer-Encoding", "chunked")).andExpect(status().isContentTooLarge());
    }

    @Test
    void limitaLosIntentosDeCadaDireccionAunqueCambienLaRuta() throws Exception {
        List<Integer> estados = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            estados.add(mvc.perform(post(URI.create(i % 2 == 0 ? "/api/acceso/entrar" : "/%61pi/acceso/entrar")).with(p -> {
                p.setRemoteAddr("10.0.0.7");
                return p;
            })).andReturn().getResponse().getStatus());
        }
        assertThat(estados).contains(429).startsWith(503);
        mvc.perform(post("/api/acceso/entrar")).andExpect(status().isServiceUnavailable());
    }
}
