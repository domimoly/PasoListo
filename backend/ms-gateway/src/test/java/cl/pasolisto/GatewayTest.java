package cl.pasolisto;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "eureka.client.enabled=false")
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
}
