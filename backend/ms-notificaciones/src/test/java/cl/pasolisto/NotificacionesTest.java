package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.clientes.Seguridad;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDateTime;
import java.util.Set;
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
class NotificacionesTest {

    private static final Pase SAG = new Pase("22222222-2", "Pablo Molina Díaz", Rol.SAG, null, false, null);
    private static final Pase SUPERVISORA = new Pase("55555555-5", "Elena Rojas Fuentes", Rol.SAG, null, true, null);
    private static final Pase PASAJERA = new Pase("44444444-4", "Camila Soto Rojas", Rol.TURISTA, null, false, null);

    @MockitoBean
    private Buzon buzon;
    @MockitoBean
    private Seguridad seguridad;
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

    private String alerta(String folio, String producto) throws Exception {
        String datos = "{\"folio\":\"%s\",\"producto\":\"%s\",\"cantidad\":\"1 kg\",\"origen\":\"Perú\",\"pasajero\":\"Camila Soto Rojas\",\"paso\":\"Chacalluta\",\"fecha\":\"%s\"}"
                .formatted(folio, producto, LocalDateTime.now());
        interno(post("/interno/alertas"), datos).andExpect(status().isOk());
        interno(post("/interno/alertas"), datos).andExpect(status().isOk());
        return leer(como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[?(@.folio=='" + folio + "')]", hasSize(1))), "$[0].id");
    }

    @Test
    void unaAlertaEscaladaSoloLaResuelveElSupervisor() throws Exception {
        String id = alerta("SAG-100001", "Carnes");
        como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[0].nivel", is("ALTA")));
        como(SAG, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[*].asunto", hasItem("Alerta: Carnes sin certificado")));
        como(SAG, post("/api/sag/alertas/" + id + "/escalar"), null).andExpect(jsonPath("$.estado", is("ESCALADA")));
        interno(get("/interno/alertas/SAG-100001/escalada"), null).andExpect(content().string("true"));
        como(SAG, post("/api/sag/alertas/" + id + "/resolver"), "{\"accion\":\"Decomiso\"}").andExpect(status().isBadRequest());
        como(SUPERVISORA, post("/api/sag/alertas/" + id + "/resolver"), "{\"accion\":\"%s\"}".formatted("a".repeat(61))).andExpect(jsonPath("$.campos.accion").exists());
        como(SUPERVISORA, post("/api/sag/alertas/" + id + "/resolver"), "{\"accion\":\"Decomiso\"}").andExpect(jsonPath("$.estado", is("RESUELTA")));
        verify(buzon).enviar(eq("ms-documentos"), eq("/tramites/SAG-100001/retener"), any());
    }

    @Test
    void lasNovedadesCambianConCadaAlertaYLoPendienteVaPrimero() throws Exception {
        String antes = leer(como(SAG, get("/api/sag/alertas/novedades"), null), "$");
        String resuelta = alerta("SAG-100003", "Miel");
        String conUna = leer(como(SAG, get("/api/sag/alertas/novedades"), null), "$");
        como(SAG, post("/api/sag/alertas/" + resuelta + "/resolver"), "{\"accion\":\"Presentó el certificado\"}").andExpect(status().isOk());
        String conNinguna = leer(como(SAG, get("/api/sag/alertas/novedades"), null), "$");
        assertThat(Set.of(antes, conUna, conNinguna)).hasSize(3);

        String pendiente = alerta("SAG-100004", "Miel");
        como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[0].id", is(Integer.valueOf(pendiente))));
        como(SAG, get("/api/sag/alertas?pagina=5"), null).andExpect(jsonPath("$", hasSize(0)));
        como(SAG, post("/api/sag/alertas/" + pendiente + "/resolver"), "{\"accion\":\"Presentó el certificado\"}").andExpect(status().isOk());
    }

    @Test
    void decidirElTramiteCierraSuAlerta() throws Exception {
        alerta("SAG-100002", "Madera");
        interno(post("/interno/alertas/SAG-100002/cerrar"), "{\"quien\":\"Pablo Molina Díaz\",\"resolucion\":\"Ingreso autorizado\"}").andExpect(status().isOk());
        como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[?(@.folio=='SAG-100002')].resolucion", hasItem("Ingreso autorizado")));
        verify(buzon, never()).enviar(eq("ms-documentos"), any(), any());
    }

    @Test
    void alEliminarLaCuentaNoQuedanSusMensajesNiSuNombre() throws Exception {
        Pase persona = new Pase("OLVIDO01", "Camila Soto Rojas", Rol.TURISTA, null, false, null);
        String correo = "{\"destino\":\"%s\",\"asunto\":\"Prueba de olvido\",\"texto\":\"Camila Soto Rojas declara miel.\",\"enlace\":\"/sag/declaraciones/SAG-100009\",\"fecha\":\"%s\"}";
        alerta("SAG-100009", "Miel");
        when(seguridad.persona("OLVIDO01")).thenReturn(new Seguridad.Persona("Camila Soto Rojas", "camila@ejemplo.cl"));
        interno(post("/interno/correos"), correo.formatted("OLVIDO01", LocalDateTime.now()));
        interno(post("/interno/correos"), correo.formatted("SAG", LocalDateTime.now()));
        como(persona, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$", hasSize(1)));
        como(SAG, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[*].asunto", hasItem("Prueba de olvido")));

        interno(post("/interno/olvidar"), "{\"documento\":\"OLVIDO01\"}").andExpect(status().isOk());
        interno(post("/interno/declaraciones/olvidar"), "[\"SAG-100009\"]").andExpect(status().isOk());
        como(persona, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$", hasSize(0)));
        como(SAG, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[*].asunto", not(hasItem("Prueba de olvido"))));
        como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[?(@.folio=='SAG-100009')].pasajero", hasItem("Cuenta eliminada")));
        interno(post("/interno/alertas/SAG-100009/cerrar"), "{\"quien\":\"Pablo Molina Díaz\",\"resolucion\":\"Ingreso autorizado\"}");
    }

    @Test
    void elMensajeLlegaALaDireccionDeLaCuenta() throws Exception {
        when(seguridad.persona("44444444-4")).thenReturn(new Seguridad.Persona("Camila Soto Rojas", "camila@ejemplo.cl"));
        interno(post("/interno/correos"), "{\"destino\":\"44444444-4\",\"asunto\":\"Aprobamos su trámite\",\"texto\":\"Lleve sus documentos.\",\"fecha\":\"%s\"}".formatted(LocalDateTime.now()));
        como(PASAJERA, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[0].para", is("camila@ejemplo.cl"))).andExpect(jsonPath("$[0].asunto", is("Aprobamos su trámite")));
        como(PASAJERA, get("/api/sag/alertas"), null).andExpect(status().isForbidden());
    }
}
