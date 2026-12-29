package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.comun.Anotacion;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = "eureka.client.enabled=false")
@AutoConfigureMockMvc
@ActiveProfiles("demo")
class VehiculosTest {

    private static final Pase ADMIN = new Pase("33333333-3", "Laura Ibáñez Pino", Rol.ADMIN, null, false, null);
    private static final Pase PDI = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, "Los Libertadores", false, null);

    @MockitoBean
    private Buzon buzon;
    @Autowired
    private MockMvc mvc;
    @Autowired
    private Firma firma;

    private ResultActions como(Pase quien, MockHttpServletRequestBuilder peticion, String cuerpo) throws Exception {
        if (quien != null) peticion.header("Authorization", "Bearer " + firma.dePase(quien));
        if (cuerpo != null) peticion.contentType(MediaType.APPLICATION_JSON).content(cuerpo);
        return mvc.perform(peticion);
    }

    private ResultActions interno(MockHttpServletRequestBuilder peticion, String cuerpo) throws Exception {
        if (cuerpo != null) peticion.contentType(MediaType.APPLICATION_JSON).content(cuerpo);
        return mvc.perform(peticion.header("Authorization", "Bearer " + firma.deServicio()));
    }

    private static String leer(ResultActions r, String ruta) throws Exception {
        return JsonPath.read(r.andReturn().getResponse().getContentAsString(), ruta).toString();
    }

    @Test
    void laEsperaEstimadaSeEquivocaMenosQueElPromedio() throws Exception {
        String precision = como(ADMIN, get("/api/admin/esperas"), null).andExpect(jsonPath("$", hasSize(3))).andReturn().getResponse().getContentAsString();
        for (int i = 0; i < 3; i++) {
            double error = JsonPath.<Number>read(precision, "$[" + i + "].error").doubleValue();
            assertThat(error).isPositive().isLessThan(JsonPath.<Number>read(precision, "$[" + i + "].errorPromedio").doubleValue());
        }
        como(PDI, get("/api/admin/esperas"), null).andExpect(status().isForbidden());
    }

    @Test
    void laTardeTieneMasEsperaQueLaManana() throws Exception {
        String dia = como(PDI, get("/api/esperas?paso=Los Libertadores&fecha=" + LocalDate.now().plusDays(3)), null).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        List<Integer> tarde = JsonPath.read(dia, "$.horas[?(@.hora==15)].minutos");
        List<Integer> manana = JsonPath.read(dia, "$.horas[?(@.hora==9)].minutos");
        assertThat(tarde.get(0)).isGreaterThan(manana.get(0));
        como(PDI, get("/api/esperas?paso=Otro&fecha=2026-01-01"), null).andExpect(status().isBadRequest());
    }

    @Test
    void elAdministradorInspeccionaYElFuncionarioDecide() throws Exception {
        String nuevo = "{\"patente\":\"vxck-50\",\"conductor\":\"Luis Ortega\",\"transportista\":\"Prueba\",\"paso\":\"Chacalluta\",\"sentido\":\"INGRESO\",\"carga\":\"Papel\",\"toneladas\":20.5}";
        String id = leer(como(ADMIN, post("/api/admin/transitos"), nuevo).andExpect(status().isCreated()), "$.transito.id");
        como(ADMIN, post("/api/admin/transitos"), nuevo.replace("Chacalluta", "Otro paso")).andExpect(jsonPath("$.campos.paso").exists());
        como(ADMIN, get("/api/admin/transitos?texto=VXCK50&paso=Chacalluta&estado=EN_TRANSITO"), null).andExpect(jsonPath("$.filas", hasSize(1)));
        como(ADMIN, post("/api/admin/transitos/" + id + "/inspeccion"), null).andExpect(jsonPath("$.transito.estado", is("INSPECCION")));
        como(ADMIN, post("/api/control/transitos/" + id), "{\"estado\":\"APROBADO\"}").andExpect(status().isForbidden());
        interno(get("/interno/transitos/abierto/VXCK50"), null).andExpect(jsonPath("$.transito.id", is(Integer.parseInt(id))));
        como(PDI, post("/api/control/transitos/" + id), "{\"estado\":\"APROBADO\"}").andExpect(jsonPath("$.eventos", hasSize(3)));
        como(ADMIN, post("/api/admin/transitos/" + id + "/inspeccion"), null).andExpect(status().isBadRequest());
        verify(buzon).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).accion().equals("Salida autorizada")));
    }

    @Test
    void unDispositivoCaidoVuelveAlReiniciarlo() throws Exception {
        String id = leer(como(ADMIN, get("/api/admin/dispositivos"), null), "$[?(@.estado=='SIN_RESPUESTA')].id").replaceAll("\\D", "");
        como(ADMIN, post("/api/admin/dispositivos/" + id + "/probar"), null).andExpect(status().isBadRequest());
        como(ADMIN, post("/api/admin/dispositivos/" + id + "/reiniciar"), null).andExpect(jsonPath("$.estado", is("EN_LINEA")));
        como(ADMIN, get("/api/admin/dispositivos"), null).andExpect(jsonPath("$[*].estado", everyItem(not("SIN_RESPUESTA"))));
    }

    @Test
    void conoceLosAvisosDeLaAduanaArgentina() throws Exception {
        interno(get("/interno/argentina/AF123GT"), null).andExpect(content().string("false"));
        interno(get("/interno/argentina/KJWP32"), null).andExpect(content().string("true"));
    }

    @Test
    void entregaLosCrucesDelPeriodoSoloAOtrosServicios() throws Exception {
        String ruta = "/interno/cruces?desde=%s&hasta=%s".formatted(LocalDateTime.now().minusDays(7), LocalDateTime.now());
        interno(get(ruta), null).andExpect(jsonPath("$.length()", greaterThan(300))).andExpect(jsonPath("$[0].estado").exists());
        como(ADMIN, get(ruta), null).andExpect(status().isForbidden());
    }
}
