package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.repositorio.UsuarioRepository;
import cl.pasolisto.seguridad.JwtService;
import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("demo")
class ApiTest {

    private static final String PASAJERA = "44444444-4";
    private static final String PDI = "11111111-1";
    private static final String SAG = "22222222-2";
    private static final String ADMIN = "33333333-3";
    private static final String SUPERVISORA = "55555555-5";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private JwtService jwt;

    private ResultActions como(String documento, MockHttpServletRequestBuilder peticion, String cuerpo) throws Exception {
        if (documento != null) peticion.header("Authorization", "Bearer " + jwt.crear(usuarios.findByDocumento(documento).orElseThrow()));
        if (cuerpo != null) peticion.contentType(MediaType.APPLICATION_JSON).content(cuerpo);
        return mvc.perform(peticion);
    }

    private static String leer(ResultActions r, String ruta) throws Exception {
        return JsonPath.read(r.andReturn().getResponse().getContentAsString(), ruta).toString();
    }

    private static String entrada(String documento, String clave, boolean funcionario, String codigo) {
        return "{\"documento\":\"%s\",\"clave\":\"%s\",\"funcionario\":%s,\"codigo\":\"%s\"}".formatted(documento, clave, funcionario, codigo);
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

    private ResultActions consultar(String folio, String documento) throws Exception {
        return como(null, post("/api/consulta"), "{\"folio\":\"%s\",\"documento\":\"%s\"}".formatted(folio, documento));
    }

    private static String reporte(String tipo, int dias, String extra) {
        return "/api/admin/reportes?tipo=%s&desde=%s&hasta=%s%s".formatted(tipo, LocalDate.now().minusDays(dias - 1L), LocalDate.now(), extra);
    }

    @Test
    void entraConElDocumentoConPuntos() throws Exception {
        como(null, post("/api/acceso/entrar"), entrada("44.444.444-4", "transito2026", false, ""))
                .andExpect(status().isOk()).andExpect(jsonPath("$.rol", is("TURISTA")));
    }

    @Test
    void cadaCuentaEntraPorSuPuerta() throws Exception {
        como(null, post("/api/acceso/entrar"), entrada(PASAJERA, "transito2026", true, "")).andExpect(status().isBadRequest());
        como(null, post("/api/acceso/entrar"), entrada(PDI, "transito2026", false, "")).andExpect(status().isBadRequest());
    }

    @Test
    void elAdministradorNecesitaElCodigo() throws Exception {
        String codigo = leer(como(null, post("/api/acceso/entrar"), entrada(ADMIN, "transito2026", true, ""))
                .andExpect(jsonPath("$.pideCodigo", is(true))).andExpect(jsonPath("$.token").isEmpty()), "$.codigoDemo");
        como(null, post("/api/acceso/entrar"), entrada(ADMIN, "transito2026", true, "nada")).andExpect(status().isBadRequest());
        como(null, post("/api/acceso/entrar"), entrada(ADMIN, "transito2026", true, codigo))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void bloqueaTrasCincoContrasenasMalas() throws Exception {
        for (int i = 0; i < 5; i++) como(null, post("/api/acceso/entrar"), entrada("AAB123456", "mala", false, "")).andExpect(status().isUnauthorized());
        como(null, post("/api/acceso/entrar"), entrada("AAB123456", "transito2026", false, "")).andExpect(status().isTooManyRequests());
    }

    @Test
    void creaUnaCuentaSoloSiEsMayorDeEdad() throws Exception {
        String datos = "{\"documento\":\"12.345.678-5\",\"nombre\":\"Juan Pérez Rojas\",\"correo\":\"juan@ejemplo.cl\",\"nacionalidad\":\"Chile\",\"clave\":\"clave12345\",\"nacimiento\":\"%s\"}";
        como(null, post("/api/acceso/registro"), datos.formatted(LocalDate.now().minusYears(17)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.nacimiento").exists());
        como(null, post("/api/acceso/registro"), datos.formatted("1995-03-02")).andExpect(status().isCreated()).andExpect(jsonPath("$.rol", is("TURISTA")));
        como(null, post("/api/acceso/registro"), datos.formatted("1995-03-02")).andExpect(jsonPath("$.campos.documento", containsString("Ya existe")));
    }

    @ParameterizedTest
    @CsvSource({"/api/admin/resumen,44444444-4", "/api/admin/usuarios,11111111-1", "/api/sag/alertas,11111111-1",
            "/api/control,22222222-2", "/api/pasajero/tramites,33333333-3"})
    void cadaRolVeSoloLoSuyo(String ruta, String documento) throws Exception {
        como(documento, get(ruta), null).andExpect(status().isForbidden());
        como(null, get(ruta), null).andExpect(status().isUnauthorized());
    }

    @Test
    void nuncaDevuelveLaContrasena() throws Exception {
        como(ADMIN, get("/api/admin/usuarios"), null).andExpect(status().isOk()).andExpect(jsonPath("$[*].clave").doesNotExist());
    }

    @Test
    void elVehiculoVaDeBorradorAAprobado() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), vehiculo("", 0, true)).andExpect(status().isCreated()), "$.folio");
        consultar(folio, PASAJERA).andExpect(status().isNotFound());
        como(PASAJERA, put("/api/pasajero/tramites/" + folio), vehiculo("AEIO12", 200, false))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.patente").exists()).andExpect(jsonPath("$.campos.dias").exists());
        como(PASAJERA, put("/api/pasajero/tramites/" + folio), vehiculo("bb-cl.23".replace(".", ""), 30, false)).andExpect(jsonPath("$.estado", is("PENDIENTE")));
        como(PASAJERA, delete("/api/pasajero/tramites/" + folio), null).andExpect(status().isBadRequest());

        como(PDI, get("/api/control/tramites/BBCL23"), null).andExpect(jsonPath("$.tramite.folio", is(folio))).andExpect(jsonPath("$.revisiones", hasSize(2)));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":false}").andExpect(jsonPath("$.campos.motivo").exists());
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(jsonPath("$.tramite.estado", is("APROBADO")));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(status().isBadRequest());
        consultar(folio.toLowerCase(), "44.444.444-4").andExpect(jsonPath("$.estado", is("APROBADO"))).andExpect(jsonPath("$.pasajero").doesNotExist());
    }

    @Test
    void consultarUnFolioExigeElDocumentoDeQuienLoHizo() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), vehiculo("GGHH77", 10, false)), "$.folio");
        consultar(folio, "AAB123456").andExpect(status().isNotFound());
        consultar(folio, PASAJERA).andExpect(jsonPath("$.estado", is("PENDIENTE")));
    }

    @Test
    void unMenorQueSaleSinSusDosPadresNecesitaPermisoNotarial() throws Exception {
        como(PASAJERA, post("/api/pasajero/tramites"), menor("Uno de sus padres", "")).andExpect(jsonPath("$.campos.folioNotarial").exists());
        como(PASAJERA, post("/api/pasajero/tramites"), menor("Sus dos padres", "")).andExpect(status().isCreated()).andExpect(jsonPath("$.folioNotarial").isEmpty());
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), menor("Otro adulto", "0000")).andExpect(status().isCreated()), "$.folio");
        como(PDI, get("/api/control/tramites/" + folio), null).andExpect(jsonPath("$.revisiones[2].bien", is(false)));
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":true}").andExpect(jsonPath("$.tramite.estado", is("APROBADO")));
        como(PDI, get("/api/control"), null).andExpect(jsonPath("$[0].tipo", is("MENOR"))).andExpect(jsonPath("$[0].detalle", containsString(folio)));
    }

    @Test
    void elRechazoLlegaPorCorreoYSePuedeCorregir() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), vehiculo("JJKK88", 10, false)), "$.folio");
        como(PASAJERA, post("/api/pasajero/tramites/" + folio + "/corregir"), null).andExpect(status().isBadRequest());
        como(PDI, post("/api/control/tramites/" + folio), "{\"aprobar\":false,\"motivo\":\"Falta el padrón.\"}").andExpect(jsonPath("$.tramite.estado", is("RECHAZADO")));
        como(PASAJERA, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[0].asunto", containsString(folio))).andExpect(jsonPath("$[0].texto", containsString("Falta el padrón.")));
        como(PASAJERA, post("/api/pasajero/tramites/" + folio + "/corregir"), null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado", is("BORRADOR"))).andExpect(jsonPath("$.patente", is("JJKK88"))).andExpect(jsonPath("$.motivo").isEmpty())
                .andExpect(jsonPath("$.folio", not(folio)));
    }

    @Test
    void nadieVeLosTramitesDeOtraPersona() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), vehiculo("CCDD45", 10, false)), "$.folio");
        como("AAB123456", get("/api/pasajero/tramites/" + folio), null).andExpect(status().isNotFound());
    }

    @Test
    void unProductoSinCertificadoCreaUnaAlertaYElDecomisoLoRechaza() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), declaracion("Carnes", false)), "$.folio");
        como(SAG, get("/api/cuenta/mensajes"), null).andExpect(jsonPath("$[*].asunto", hasItem("Nueva declaración " + folio))).andExpect(jsonPath("$[*].asunto", hasItem("Alerta: Carnes sin certificado")));
        String id = leer(como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[0].nivel", is("ALTA"))).andExpect(jsonPath("$[0].folio", is(folio))), "$[0].id");
        como(SAG, post("/api/sag/alertas/" + id + "/escalar"), null).andExpect(jsonPath("$.estado", is("ESCALADA")));
        como(SAG, post("/api/sag/alertas/" + id + "/resolver"), "{\"accion\":\"Decomiso\"}").andExpect(status().isBadRequest());
        como(SAG, post("/api/sag/declaraciones/" + folio), "{\"aprobar\":true}").andExpect(status().isBadRequest());
        como(SUPERVISORA, post("/api/sag/alertas/" + id + "/resolver"), "{\"accion\":\"Decomiso\"}").andExpect(jsonPath("$.estado", is("RESUELTA")));
        como(PASAJERA, get("/api/pasajero/tramites/" + folio), null).andExpect(jsonPath("$.estado", is("RECHAZADO"))).andExpect(jsonPath("$.motivo", containsString("Decomiso")));
    }

    @Test
    void conCertificadoNoHayAlerta() throws Exception {
        String folio = leer(como(PASAJERA, post("/api/pasajero/tramites"), declaracion("Lácteos", true)), "$.folio");
        como(SAG, get("/api/sag/alertas"), null).andExpect(jsonPath("$[*].folio", not(hasItem(folio))));
    }

    @Test
    void losControlesAvisanDocumentosConProblemas() throws Exception {
        como(PDI, post("/api/control/identidad"), "{\"documento\":\"12.345.678-5\",\"pasaporte\":false}").andExpect(jsonPath("$.aprobado", is(true)));
        como(PDI, post("/api/control/identidad"), "{\"documento\":\"99999999-9\",\"pasaporte\":false}").andExpect(jsonPath("$.aprobado", is(false)));
        como(PDI, post("/api/control/identidad"), "{\"documento\":\"12.345.678-9\",\"pasaporte\":false}").andExpect(status().isBadRequest());
        String permiso = "{\"folio\":\"%s\",\"menor\":\"Sofía Soto\",\"notaria\":\"Notaría 1\",\"fecha\":\"%s\"}";
        como(PDI, post("/api/control/notarial"), permiso.formatted("0000", LocalDate.now())).andExpect(jsonPath("$.aprobado", is(false)));
        como(PDI, post("/api/control/notarial"), permiso.formatted("12345", LocalDate.now().minusYears(11))).andExpect(jsonPath("$.campos.fecha").exists());
    }

    @Test
    void elTurnoCuentaLosControlesDelDia() throws Exception {
        int antes = Integer.parseInt(leer(como(PDI, get("/api/control/turno"), null).andExpect(status().isOk()), "$.controles"));
        como(PDI, post("/api/control/identidad"), "{\"documento\":\"99999999-9\",\"pasaporte\":false}").andExpect(status().isOk());
        como(PDI, get("/api/control/turno"), null).andExpect(jsonPath("$.controles", is(antes + 1))).andExpect(jsonPath("$.conAlerta", greaterThan(0)));
    }

    @Test
    void laCuentaRecuerdaElAccesoAnterior() throws Exception {
        como(null, post("/api/acceso/entrar"), entrada(PASAJERA, "transito2026", false, "")).andExpect(status().isOk());
        como(PASAJERA, get("/api/cuenta"), null).andExpect(jsonPath("$.accesoAnterior").isNotEmpty()).andExpect(jsonPath("$.ultimoAcceso").doesNotExist());
    }

    @Test
    void laDeclaracionExigeNumeroDeCertificadoYCantidadDeAnimales() throws Exception {
        como(PASAJERA, post("/api/pasajero/tramites"), declaracion("Miel", true).replace("CZE-10203", "")).andExpect(jsonPath("$.campos.numeroCertificado").exists());
        como(PASAJERA, post("/api/pasajero/tramites"), declaracion("Perro", true).replace("\"Producto\"", "\"Animal\"")).andExpect(jsonPath("$.campos.cantidad").exists());
    }

    @Test
    void elAdministradorInspeccionaYElFuncionarioDecide() throws Exception {
        String nuevo = "{\"patente\":\"vxck-50\",\"conductor\":\"Luis Ortega\",\"transportista\":\"Prueba\",\"paso\":\"Chacalluta\",\"sentido\":\"INGRESO\",\"carga\":\"Papel\",\"toneladas\":20.5}";
        String id = leer(como(ADMIN, post("/api/admin/transitos"), nuevo).andExpect(status().isCreated()), "$.transito.id");
        como(ADMIN, get("/api/admin/transitos?texto=VXCK50&paso=Chacalluta&estado=EN_TRANSITO"), null).andExpect(jsonPath("$.filas", hasSize(1)));
        como(ADMIN, post("/api/admin/transitos/" + id + "/inspeccion"), null).andExpect(jsonPath("$.transito.estado", is("INSPECCION")));
        como(ADMIN, post("/api/control/transitos/" + id), "{\"estado\":\"APROBADO\"}").andExpect(status().isForbidden());
        como(PDI, get("/api/control/tramites/VXCK50"), null).andExpect(jsonPath("$.transito.transito.id", is(Integer.parseInt(id))));
        como(PDI, post("/api/control/transitos/" + id), "{\"estado\":\"APROBADO\"}").andExpect(jsonPath("$.eventos", hasSize(3)));
        como(ADMIN, post("/api/admin/transitos/" + id + "/inspeccion"), null).andExpect(status().isBadRequest());
        como(ADMIN, get("/api/admin/auditoria"), null).andExpect(jsonPath("$[0].accion", is("Salida autorizada"))).andExpect(jsonPath("$[0].ip", is("127.0.0.1")));
    }

    @Test
    void elReporteSumaLoMismoPorDiaYPorPaso() throws Exception {
        ResultActions r = como(ADMIN, get(reporte("TODO", 30, "")), null).andExpect(jsonPath("$.serie", hasSize(30))).andExpect(jsonPath("$.total", greaterThan(1000)));
        String json = r.andReturn().getResponse().getContentAsString();
        int total = JsonPath.read(json, "$.total");
        assertThat(sumar(json, "$.serie[*].ingresos") + sumar(json, "$.serie[*].salidas")).isEqualTo(total).isEqualTo(sumar(json, "$.pasos[*].total"));
        assertThat(JsonPath.<Integer>read(json, "$.ingresos") + JsonPath.<Integer>read(json, "$.salidas")).isEqualTo(total);
    }

    private static int sumar(String json, String ruta) {
        return JsonPath.<List<Integer>>read(json, ruta).stream().mapToInt(Integer::intValue).sum();
    }

    @Test
    void losReportesSeFiltranPorTipoPasoYFechas() throws Exception {
        como(ADMIN, get(reporte("INGRESOS", 7, "&paso=Chacalluta")), null).andExpect(jsonPath("$.salidas", is(0))).andExpect(jsonPath("$.pasos", hasSize(1)));
        como(ADMIN, get(reporte("TODO", 30, "")), null).andExpect(jsonPath("$.variacion").isEmpty());
        como(ADMIN, get(reporte("TODO", 7, "")), null).andExpect(jsonPath("$.variacion").isNumber());
        como(ADMIN, get(reporte("MENORES", 30, "")), null).andExpect(jsonPath("$.total", greaterThan(10)));
        como(ADMIN, get(reporte("SAG", 1, "")), null).andExpect(jsonPath("$.porHora", is(true))).andExpect(jsonPath("$.serie", hasSize(24)));
        como(ADMIN, get("/api/admin/reportes?desde=2026-02-01&hasta=2026-01-01"), null).andExpect(jsonPath("$.campos.hasta").exists());
        como(ADMIN, get(reporte("TODO", 120, "")), null).andExpect(jsonPath("$.campos.desde").exists());
    }

    @Test
    void cambiarLaContrasenaCierraLasOtrasSesiones() throws Exception {
        como(null, post("/api/acceso/registro"), "{\"documento\":\"PRUEBA02\",\"nombre\":\"Cuenta Temporal\",\"correo\":\"t2@ejemplo.cl\",\"nacionalidad\":\"Otro\",\"clave\":\"clave12345\",\"nacimiento\":\"1990-01-01\"}");
        String vieja = jwt.crear(usuarios.findByDocumento("PRUEBA02").orElseThrow());
        como("PRUEBA02", put("/api/cuenta/clave"), "{\"actual\":\"mala\",\"clave\":\"nueva12345\"}").andExpect(jsonPath("$.campos.actual").exists());
        Thread.sleep(1100);
        String nueva = leer(como("PRUEBA02", put("/api/cuenta/clave"), "{\"actual\":\"clave12345\",\"clave\":\"nueva12345\"}").andExpect(status().isOk()), "$.token");
        mvc.perform(get("/api/cuenta").header("Authorization", "Bearer " + vieja)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/cuenta").header("Authorization", "Bearer " + nueva)).andExpect(status().isOk());
    }

    @Test
    void losIntentosFallidosQuedanEnLaAuditoria() throws Exception {
        como(null, post("/api/acceso/entrar"), entrada("44444444-4", "mala", false, "")).andExpect(status().isUnauthorized());
        como(ADMIN, get("/api/admin/auditoria"), null).andExpect(jsonPath("$[0].accion", is("Falló al entrar"))).andExpect(jsonPath("$[0].atencion", is(true)));
    }

    @Test
    void unaCuentaDesactivadaPierdeElAcceso() throws Exception {
        como(null, post("/api/acceso/registro"), "{\"documento\":\"PRUEBA01\",\"nombre\":\"Cuenta Temporal\",\"correo\":\"t@ejemplo.cl\",\"nacionalidad\":\"Otro\",\"clave\":\"clave12345\",\"nacimiento\":\"1990-01-01\"}");
        Long id = usuarios.findByDocumento("PRUEBA01").orElseThrow().getId();
        como("PRUEBA01", get("/api/cuenta"), null).andExpect(status().isOk());
        como(ADMIN, post("/api/admin/usuarios/" + id + "/activo"), "{\"activo\":false}").andExpect(jsonPath("$.activo", is(false)));
        como("PRUEBA01", get("/api/cuenta"), null).andExpect(status().isUnauthorized());
        Long propia = usuarios.findByDocumento(ADMIN).orElseThrow().getId();
        como(ADMIN, post("/api/admin/usuarios/" + propia + "/activo"), "{\"activo\":false}").andExpect(status().isBadRequest());
    }

    @Test
    void unDispositivoCaidoVuelveAlReiniciarlo() throws Exception {
        String id = leer(como(ADMIN, get("/api/admin/dispositivos"), null), "$[?(@.estado=='SIN_RESPUESTA')].id").replaceAll("\\D", "");
        como(ADMIN, post("/api/admin/dispositivos/" + id + "/probar"), null).andExpect(status().isBadRequest());
        como(ADMIN, post("/api/admin/dispositivos/" + id + "/reiniciar"), null).andExpect(jsonPath("$.estado", is("EN_LINEA")));
        como(ADMIN, get("/api/admin/dispositivos"), null).andExpect(jsonPath("$[*].estado", everyItem(not("SIN_RESPUESTA"))));
    }

    @Test
    void unErrorNoMuestraDetallesInternos() throws Exception {
        como(null, post("/api/acceso/entrar"), "{no es json").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje", is("Los datos enviados no se pudieron leer.")));
    }
}
