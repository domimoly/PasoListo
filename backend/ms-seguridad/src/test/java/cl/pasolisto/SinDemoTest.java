package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Carta;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.repositorio.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest(properties = {"eureka.client.enabled=false", "app.demo.activa=false", "app.base=pasolisto_sin_demo",
        "app.admin.run=12.345.678-5", "app.admin.nombre=Rosa Peña Díaz", "app.admin.correo=rosa@pasolisto.test"})
@AutoConfigureMockMvc
@ActiveProfiles("demo")
class SinDemoTest {

    @MockitoBean
    private Buzon buzon;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private MockMvc mvc;

    private ResultActions enviar(String ruta, String cuerpo) throws Exception {
        return mvc.perform(post("/api/acceso/" + ruta).contentType(MediaType.APPLICATION_JSON).content(cuerpo));
    }

    private String codigoDelCorreo() {
        ArgumentCaptor<Object> carta = ArgumentCaptor.forClass(Object.class);
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/cartas"), carta.capture());
        clearInvocations(buzon);
        assertThat(((Carta) carta.getValue()).correo()).isEqualTo("rosa@pasolisto.test");
        return ((Carta) carta.getValue()).texto().replaceAll("\\D*(\\d{6}).*", "$1");
    }

    @Test
    void elPrimerAdministradorEligeSuContrasenaConUnCodigoQueLlegaPorCorreo() throws Exception {
        assertThat(usuarios.findAll()).singleElement().satisfies(u -> assertThat(u.getRol()).isEqualTo(Rol.ADMIN));
        mvc.perform(get("/api/acceso/pruebas")).andExpect(jsonPath("$", hasSize(0)));

        enviar("recuperar", "{\"documento\":\"12345678-5\",\"correo\":\"rosa@pasolisto.test\"}").andExpect(jsonPath("$.codigoDemo").isEmpty());
        enviar("restablecer", "{\"documento\":\"12345678-5\",\"codigo\":\"%s\",\"clave\":\"primera123\"}".formatted(codigoDelCorreo())).andExpect(status().isNoContent());

        String entrada = "{\"documento\":\"12345678-5\",\"clave\":\"primera123\",\"funcionario\":true,\"codigo\":\"%s\"}";
        enviar("entrar", entrada.formatted("")).andExpect(jsonPath("$.pideCodigo").value(true)).andExpect(jsonPath("$.codigoDemo").isEmpty());
        enviar("entrar", entrada.formatted(codigoDelCorreo())).andExpect(jsonPath("$.rol").value("ADMIN"));
    }
}
