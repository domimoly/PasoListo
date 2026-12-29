package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.clientes.Alertas;
import cl.pasolisto.clientes.Identidad;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.EstadoTramite;
import cl.pasolisto.modelo.TipoTramite;
import cl.pasolisto.modelo.Tramite;
import cl.pasolisto.repositorio.TramiteRepository;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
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
class DocumentosTest {

    private static final Pase PASAJERA = new Pase("44444444-4", "Camila Soto Rojas", Rol.TURISTA, null, false, LocalDate.of(1990, 5, 14));
    private static final Pase OTRO = new Pase("AAB123456", "Mateo Funes", Rol.TURISTA, null, false, null);
    private static final Pase ADMIN = new Pase("33333333-3", "Laura Ibáñez Pino", Rol.ADMIN, null, false, null);
    private static final Pase PDI = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, "Los Libertadores", false, null);
    private static final Pase SAG = new Pase("22222222-2", "Pablo Molina Díaz", Rol.SAG, null, false, null);
    private static final Pase SUPERVISORA = new Pase("55555555-5", "Elena Rojas Fuentes", Rol.SAG, null, true, null);

    @MockitoBean
    private Buzon buzon;
    @MockitoBean
    private Vehiculos vehiculos;
    @MockitoBean
    private Identidad identidad;
    @MockitoBean
    private Alertas alertas;
    @Autowired
    private TramiteRepository tramites;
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

    private static String vehiculo(String patente, int dias, boolean borrador) {
        return """
                {"tipo":"VEHICULO","borrador":%s,"paso":"Los Libertadores","cruce":"Salida del país","fecha":"%s",
                 "patente":"%s","paisPatente":"Chile","tipoVehiculo":"Auto","marca":"Kia","modelo":"Rio","anio":2020,"dias":%d}
                """.formatted(borrador, LocalDate.now().plusDays(4), patente, dias);
    }

    private static String declaracion(String producto, boolean certificado) {
        return """
                {"tipo":"SAG","borrador":false,"paso":"Chacalluta","cruce":"Ingreso al país","fecha":"%s",
                 "categoria":"Producto","producto":"%s","cantidad":"1 kg","descripcion":"Para consumo personal","certificado":%s,
                 "numeroCertificado":"%s","paisOrigen":"Perú"}
                """.formatted(LocalDate.now().plusDays(1), producto, certificado, certificado ? "CZE-10203" : "");
    }

    private static String menor(String compania, String folioNotarial) {
        return """
                {"tipo":"MENOR","borrador":false,"paso":"Los Libertadores","cruce":"Salida del país","fecha":"%s","menor":"Sofía Soto Rojas",
                 "documentoMenor":"23.456.789-6","nacimientoMenor":"%s","compania":"%s","folioNotarial":"%s","notaria":"Notaría de Los Andes"}
                """.formatted(LocalDate.now().plusDays(2), LocalDate.now().minusYears(9), compania, folioNotarial);
    }

    private ResultActions crear(String datos) throws Exception {
        return como(PASAJERA, post("/api/pasajero/tramites"), datos);
    }

    private ResultActions consultar(String folio, String documento) throws Exception {
        return como(null, post("/api/consulta"), "{\"folio\":\"%s\",\"documento\":\"%s\"}".formatted(folio, documento));
    }

    @Test
    void elVehiculoVaDeBorradorAAprobado() throws Exception {
        String folio = leer(crear(vehiculo("", 0, true)).andExpect(status().isCreated()), "$.folio");
        consultar(folio, "44444444-4").andExpect(status().isNotFound());
        como(PASAJERA, put("/api/pasajero/tramites/" + folio), vehiculo("AEIO12", 200, false))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.patente").exists()).andExpect(jsonPath("$.campos.dias").exists());
        como(PASAJERA, put("/api/pasajero/tramites/" + folio), vehiculo("bb-cl23", 30, false)).andExpect(jsonPath("$.estado", is("PENDIENTE")));
        como(PASAJERA, delete("/api/pasajero/tramites/" + folio), null).andExpect(status().isBadRequest());

        como(PDI, get("/api/control/tramites/BBCL23"), null).andExpect(jsonPath("$.tramite.folio", is(folio))).andExpect(jsonPath("$.revisiones", hasSize(2)));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":false}").andExpect(jsonPath("$.campos.motivo").exists());
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(jsonPath("$.tramite.estado", is("APROBADO")));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(status().isBadRequest());
        consultar(folio.toLowerCase(), "44.444.444-4").andExpect(jsonPath("$.estado", is("APROBADO"))).andExpect(jsonPath("$.pasajero").doesNotExist());
        consultar(folio, "AAB123456").andExpect(status().isNotFound());
        como(OTRO, get("/api/pasajero/tramites/" + folio), null).andExpect(status().isNotFound());
    }

    @Test
    void unMenorQueSaleSinSusDosPadresNecesitaPermisoNotarial() throws Exception {
        crear(menor("Uno de sus padres", "")).andExpect(jsonPath("$.campos.folioNotarial").exists());
        crear(menor("Sus dos padres", "")).andExpect(status().isCreated()).andExpect(jsonPath("$.folioNotarial").isEmpty());
        String folio = leer(crear(menor("Otro adulto", "0000")).andExpect(status().isCreated()), "$.folio");
        como(PDI, get("/api/control/tramites/" + folio), null).andExpect(jsonPath("$.revisiones[2].bien", is(false)));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(jsonPath("$.tramite.estado", is("APROBADO")));
        verify(buzon).enviar(eq("ms-identidad"), eq("/controles"), any());
    }

    @ParameterizedTest
    @ValueSource(strings = {"Salida del país ", "Salida del pais", "salida del país", "Otra cosa"})
    void elPermisoNotarialNoSeEvitaCambiandoElTipoDeCruce(String cruce) throws Exception {
        crear(menor("Uno de sus padres", "").replace("Salida del país", cruce)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.cruce").exists()).andExpect(jsonPath("$.campos.folioNotarial").exists());
    }

    @Test
    void elFuncionarioVeSiFaltaElPermisoNotarial() throws Exception {
        String folio = leer(crear(menor("Uno de sus padres", "48213")), "$.folio");
        Tramite viejo = tramites.findByFolio(folio).orElseThrow();
        viejo.setCruce("Salida del país ");
        viejo.setFolioNotarial(null);
        tramites.save(viejo);
        como(PDI, get("/api/control/tramites/" + folio), null).andExpect(jsonPath("$.revisiones[2].bien", is(false)))
                .andExpect(jsonPath("$.revisiones[2].detalle", is("Falta el folio")));
    }

    @Test
    void soloAceptaLasOpcionesDeLosFormularios() throws Exception {
        crear(declaracion("Fruta inventada", false).replace("Chacalluta", "Otro paso").replace("Perú", "Marte")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.producto").exists()).andExpect(jsonPath("$.campos.paso").exists()).andExpect(jsonPath("$.campos.paisOrigen").exists());
        crear(declaracion("Miel", false).replace("\"Producto\"", "\"Otra\"")).andExpect(jsonPath("$.campos.categoria").exists());
        crear(declaracion("Miel".repeat(60), false).replace("\"borrador\":false", "\"borrador\":true")).andExpect(jsonPath("$.campos.producto").exists());
        verify(buzon, never()).enviar(eq("ms-notificaciones"), any(), any());
    }

    @Test
    void elRechazoAvisaYSePuedeCorregir() throws Exception {
        String folio = leer(crear(vehiculo("JJKK88", 10, false)), "$.folio");
        como(PASAJERA, post("/api/pasajero/tramites/" + folio + "/corregir"), null).andExpect(status().isBadRequest());
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":false,\"motivo\":\"Falta el padrón.\"}").andExpect(jsonPath("$.tramite.estado", is("RECHAZADO")));
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/correos"), argThat(m -> ((Mensaje) m).texto().startsWith("Falta el padrón.")));
        como(PASAJERA, post("/api/pasajero/tramites/" + folio + "/corregir"), null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado", is("BORRADOR"))).andExpect(jsonPath("$.patente", is("JJKK88"))).andExpect(jsonPath("$.motivo").isEmpty())
                .andExpect(jsonPath("$.folio", not(folio)));
    }

    @Test
    void soloLoQueNoTieneCertificadoPideUnaAlerta() throws Exception {
        crear(declaracion("Lácteos", true)).andExpect(status().isCreated());
        verify(buzon, never()).enviar(eq("ms-notificaciones"), eq("/alertas"), any());
        crear(declaracion("Carnes", false)).andExpect(status().isCreated());
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/alertas"), any());
    }

    @Test
    void unaAlertaEscaladaSoloLaDecideElSupervisor() throws Exception {
        String folio = leer(crear(declaracion("Miel", false)), "$.folio");
        when(alertas.escalada(folio)).thenReturn(true);
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(status().isNotFound());
        como(SAG, post("/api/sag/declaraciones/" + folio), "{\"aprobar\":true}").andExpect(status().isBadRequest());
        como(SUPERVISORA, post("/api/sag/declaraciones/" + folio), "{\"aprobar\":true}").andExpect(jsonPath("$.estado", is("APROBADO")));
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/alertas/" + folio + "/cerrar"), any());
    }

    @Test
    void elDecomisoRechazaLaDeclaracion() throws Exception {
        String folio = leer(crear(declaracion("Frutas", false)), "$.folio");
        interno(post("/interno/tramites/" + folio + "/retener"), "{\"accion\":\"Decomiso\",\"inspector\":\"Pablo Molina Díaz\"}").andExpect(status().isOk());
        como(PASAJERA, get("/api/pasajero/tramites/" + folio), null).andExpect(jsonPath("$.estado", is("RECHAZADO"))).andExpect(jsonPath("$.motivo", containsString("Decomiso")));
    }

    @Test
    void laDeclaracionExigeNumeroDeCertificadoYCantidadDeAnimales() throws Exception {
        crear(declaracion("Miel", true).replace("CZE-10203", "")).andExpect(jsonPath("$.campos.numeroCertificado").exists());
        crear(declaracion("Perro", true).replace("\"Producto\"", "\"Animal\"")).andExpect(jsonPath("$.campos.cantidad").exists());
    }

    @Test
    void lasListasLleganPorPartesSinRepetirNada() throws Exception {
        for (int i = 0; i < 101; i++) {
            Tramite t = new Tramite();
            t.setFolio("VH-T" + i);
            t.setTipo(TipoTramite.VEHICULO);
            t.setEstado(EstadoTramite.APROBADO);
            t.setDocumento("PARTES01");
            t.setPasajero("Cuenta Temporal");
            tramites.save(t);
        }
        String primera = como(ADMIN, get("/api/admin/vehiculos"), null).andExpect(jsonPath("$", hasSize(100))).andReturn().getResponse().getContentAsString();
        String segunda = como(ADMIN, get("/api/admin/vehiculos?pagina=1"), null).andReturn().getResponse().getContentAsString();
        List<String> folios = new ArrayList<>(JsonPath.<List<String>>read(primera, "$[*].folio"));
        folios.addAll(JsonPath.<List<String>>read(segunda, "$[*].folio"));
        assertThat(folios).doesNotHaveDuplicates().contains("VH-T0", "VH-T100");
    }

    @Test
    void alEliminarLaCuentaSeBorranLosDatosDeLaPersona() throws Exception {
        Pase persona = new Pase("OLVIDO01", "Cuenta Temporal", Rol.TURISTA, null, false, null);
        String enviado = leer(como(persona, post("/api/pasajero/tramites"), declaracion("Miel", false)), "$.folio");
        String borrador = leer(como(persona, post("/api/pasajero/tramites"), vehiculo("JJKK66", 10, true)), "$.folio");
        interno(get("/interno/personas/OLVIDO01/en-revision"), null).andExpect(content().string("1"));
        como(SAG, post("/api/sag/declaraciones/" + enviado), "{\"aprobar\":true}").andExpect(status().isOk());
        interno(get("/interno/personas/OLVIDO01/en-revision"), null).andExpect(content().string("0"));

        interno(post("/interno/olvidar"), "{\"documento\":\"OLVIDO01\"}").andExpect(status().isOk());
        assertThat(tramites.existsByFolio(borrador)).isFalse();
        como(SAG, get("/api/sag/declaraciones/" + enviado), null).andExpect(jsonPath("$.pasajero", is("Cuenta eliminada")))
                .andExpect(jsonPath("$.documento", is("ELIMINADO"))).andExpect(jsonPath("$.descripcion").isEmpty()).andExpect(jsonPath("$.producto", is("Miel")));
        verify(buzon).enviar("ms-notificaciones", "/declaraciones/olvidar", List.of(enviado));
    }

    @Test
    void elSagVeAparteLoRevisado() throws Exception {
        String folio = leer(crear(declaracion("Miel", true)), "$.folio");
        como(SAG, get("/api/sag/turno"), null).andExpect(jsonPath("$.ultima", is(folio)));
        como(SAG, get("/api/sag/declaraciones"), null).andExpect(jsonPath("$[*].folio", hasItem(folio))).andExpect(jsonPath("$[*].estado", everyItem(is("PENDIENTE"))));
        como(SAG, post("/api/sag/declaraciones/" + folio), "{\"aprobar\":true}").andExpect(status().isOk());
        como(SAG, get("/api/sag/declaraciones?revisadas=true"), null).andExpect(jsonPath("$[*].folio", hasItem(folio)));
        como(SAG, get("/api/sag/declaraciones/" + folio), null).andExpect(jsonPath("$.estado", is("APROBADO")));
        como(SAG, get("/api/sag/declaraciones/" + leer(crear(vehiculo("JJKK77", 10, false)), "$.folio")), null).andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @CsvSource({"/api/control/tramites/VH-1,TURISTA", "/api/sag/declaraciones,PDI", "/api/pasajero/tramites,ADMIN", "/api/admin/vehiculos,SAG"})
    void cadaRolVeSoloLoSuyo(String ruta, Rol rol) throws Exception {
        como(new Pase("1-9", "Alguien", rol, null, false, null), get(ruta), null).andExpect(status().isForbidden());
        como(null, get(ruta), null).andExpect(status().isUnauthorized());
    }
}
