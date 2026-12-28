package cl.pasolisto;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.clientes.Notaria;
import cl.pasolisto.clientes.Seguridad;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.Anotacion;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.comun.ServicioCaido;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import java.time.LocalDateTime;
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
class IdentidadTest {

    private static final Pase PDI = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, "Los Libertadores", false, null);

    @MockitoBean
    private Buzon buzon;
    @MockitoBean
    private Seguridad seguridad;
    @MockitoBean
    private Notaria notaria;
    @MockitoBean
    private Vehiculos vehiculos;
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

    private ResultActions identidad(String documento, boolean pasaporte) throws Exception {
        return como(PDI, post("/api/control/identidad"), "{\"documento\":\"%s\",\"pasaporte\":%s}".formatted(documento, pasaporte));
    }

    @Test
    void avisaCuandoUnDocumentoTieneProblemas() throws Exception {
        when(seguridad.persona("44444444-4")).thenReturn(new Seguridad.Persona("Camila Soto Rojas", "camila@ejemplo.cl"));
        identidad("44.444.444-4", false).andExpect(jsonPath("$.aprobado", is(true))).andExpect(jsonPath("$.nombre", is("Camila Soto Rojas")))
                .andExpect(jsonPath("$.paso", is("Los Libertadores")));
        identidad("99999999-9", false).andExpect(jsonPath("$.aprobado", is(false))).andExpect(jsonPath("$.nombre", is("Sin cuenta en el sistema")));
        identidad("12.345.678-9", false).andExpect(status().isBadRequest());
        verify(buzon).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).atencion()));
    }

    @Test
    void elPermisoNotarialLoConfirmaLaNotaria() throws Exception {
        when(notaria.autorizacionValida("12345")).thenReturn(true);
        String permiso = "{\"folio\":\"%s\",\"menor\":\"Sofía Soto\",\"notaria\":\"Notaría 1\",\"fecha\":\"%s\"}";
        como(PDI, post("/api/control/notarial"), permiso.formatted("12345", LocalDate.now())).andExpect(jsonPath("$.aprobado", is(true)));
        como(PDI, post("/api/control/notarial"), permiso.formatted("0000", LocalDate.now())).andExpect(jsonPath("$.aprobado", is(false)));
        como(PDI, post("/api/control/notarial"), permiso.formatted("12345", LocalDate.now().minusYears(11))).andExpect(jsonPath("$.campos.fecha").exists());
    }

    @Test
    void unMenorSinSusDosPadresNecesitaPermiso() throws Exception {
        String menor = ("{\"nombre\":\"Martín Lagos Vera\",\"documento\":\"24.567.890-8\",\"nacimiento\":\"%s\",\"adulto\":\"Camila Soto Rojas\","
                + "\"documentoAdulto\":\"44.444.444-4\",\"movimiento\":\"Salida del país\",\"compania\":\"%s\"}");
        como(PDI, post("/api/control/menor"), menor.formatted(LocalDate.now().minusYears(12), "Otro adulto")).andExpect(jsonPath("$.campos.folioNotarial").exists());
        como(PDI, post("/api/control/menor"), menor.formatted(LocalDate.now().minusYears(19), "Sus dos padres")).andExpect(jsonPath("$.campos.nacimiento").exists());
        como(PDI, post("/api/control/menor"), menor.formatted(LocalDate.now().minusYears(12), "Sus dos padres")).andExpect(jsonPath("$.aprobado", is(true)));
        como(PDI, post("/api/control/menor"), menor.formatted(LocalDate.now().minusYears(12), "Otro adulto").replace("Salida del país", "Salida del pais"))
                .andExpect(jsonPath("$.campos.movimiento").exists()).andExpect(jsonPath("$.campos.folioNotarial").exists());
    }

    @Test
    void elTurnoCuentaLosControlesDelDia() throws Exception {
        when(vehiculos.enInspeccion()).thenReturn(4L);
        int antes = Integer.parseInt(leer(como(PDI, get("/api/control/turno"), null).andExpect(jsonPath("$.enInspeccion", is(4))), "$.controles"));
        identidad("99999999-9", false);
        como(PDI, get("/api/control/turno"), null).andExpect(jsonPath("$.controles", is(antes + 1))).andExpect(jsonPath("$.conAlerta", greaterThan(0)));
    }

    @Test
    void registraAlMenorCuandoOtroServicioAutorizaElViaje() throws Exception {
        interno(post("/interno/controles"), ("{\"tramite\":\"ME-123456\",\"documento\":\"23456789-6\",\"nombre\":\"Sofía Soto Rojas\",\"movimiento\":\"Salida del país\","
                + "\"acompanante\":\"Camila Soto Rojas\",\"paso\":\"Chacalluta\",\"funcionario\":\"Andrea Lagos Vera\",\"fecha\":\"%s\"}").formatted(LocalDateTime.now().plusMinutes(1)))
                .andExpect(status().isOk());
        como(PDI, get("/api/control"), null).andExpect(jsonPath("$[0].detalle", containsString("ME-123456")));
    }

    @Test
    void siSeguridadNoRespondeLoDiceConClaridad() throws Exception {
        when(seguridad.persona(any())).thenThrow(new ServicioCaido("ms-seguridad", null));
        identidad("44444444-4", false).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.mensaje", containsString("no está disponible")));
    }
}
