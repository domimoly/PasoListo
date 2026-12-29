package cl.pasolisto;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.clientes.Documentos;
import cl.pasolisto.comun.Anotacion;
import cl.pasolisto.comun.Buzon;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Mensaje;
import cl.pasolisto.comun.Olvido;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.modelo.Usuario;
import cl.pasolisto.repositorio.UsuarioRepository;
import cl.pasolisto.servicio.TokenService;
import com.jayway.jsonpath.JsonPath;
import io.jsonwebtoken.UnsupportedJwtException;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.zip.Deflater;
import java.util.zip.DeflaterOutputStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.BeanUtils;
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
class SeguridadTest {

    private static final Pase PASAJERA = new Pase("44444444-4", "Camila Soto Rojas", Rol.TURISTA, null, false, null);
    private static final Pase PDI = new Pase("11111111-1", "Andrea Lagos Vera", Rol.PDI, "Los Libertadores", false, null);
    private static final Pase ADMIN = new Pase("33333333-3", "Laura Ibáñez Pino", Rol.ADMIN, null, false, null);

    @MockitoBean
    private Buzon buzon;
    @MockitoBean
    private Documentos documentos;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private TokenService tokens;
    @Autowired
    private MockMvc mvc;
    @Autowired
    private Firma firma;

    private ResultActions como(Pase quien, MockHttpServletRequestBuilder peticion, String cuerpo) throws Exception {
        if (quien != null) peticion.header("Authorization", "Bearer " + firma.dePase(quien));
        if (cuerpo != null) peticion.contentType(MediaType.APPLICATION_JSON).content(cuerpo);
        return mvc.perform(peticion);
    }

    private static String leer(ResultActions r, String ruta) throws Exception {
        return JsonPath.read(r.andReturn().getResponse().getContentAsString(), ruta).toString();
    }

    private static String entrada(String documento, String clave, boolean funcionario, String codigo) {
        return "{\"documento\":\"%s\",\"clave\":\"%s\",\"funcionario\":%s,\"codigo\":\"%s\"}".formatted(documento, clave, funcionario, codigo);
    }

    private ResultActions entrar(String documento, String clave, boolean funcionario, String codigo) throws Exception {
        return como(null, post("/api/acceso/entrar"), entrada(documento, clave, funcionario, codigo));
    }

    private ResultActions registro(String documento, String nacimiento, String correo, String codigo) throws Exception {
        return como(null, post("/api/acceso/registro"), ("{\"documento\":\"%s\",\"nombre\":\"Cuenta Temporal\",\"correo\":\"%s\",\"nacionalidad\":\"Otro\","
                + "\"clave\":\"clave12345\",\"nacimiento\":\"%s\",\"codigo\":\"%s\"}").formatted(documento, correo, nacimiento, codigo));
    }

    private ResultActions registrar(String documento, String nacimiento) throws Exception {
        ResultActions primero = registro(documento, nacimiento, "t@ejemplo.cl", "");
        if (primero.andReturn().getResponse().getStatus() != 200) return primero;
        return registro(documento, nacimiento, "t@ejemplo.cl", leer(primero, "$.codigoDemo"));
    }

    private ResultActions pase(String sesion) throws Exception {
        return mvc.perform(get("/interno/pase").header("Authorization", "Bearer " + sesion));
    }

    @Test
    void entraConElDocumentoConPuntosYRecuerdaElAccesoAnterior() throws Exception {
        entrar("44.444.444-4", "transito2026", false, "").andExpect(status().isOk()).andExpect(jsonPath("$.rol", is("TURISTA")));
        como(PASAJERA, get("/api/cuenta"), null).andExpect(jsonPath("$.accesoAnterior").isNotEmpty()).andExpect(jsonPath("$.ultimoAcceso").doesNotExist());
    }

    @Test
    void cadaCuentaEntraPorSuPuerta() throws Exception {
        entrar("44444444-4", "transito2026", true, "").andExpect(status().isBadRequest());
        entrar("11111111-1", "transito2026", false, "").andExpect(status().isBadRequest());
    }

    @Test
    void elAdministradorNecesitaElCodigo() throws Exception {
        String codigo = leer(entrar("33333333-3", "transito2026", true, "").andExpect(jsonPath("$.pideCodigo", is(true)))
                .andExpect(jsonPath("$.token").isEmpty()), "$.codigoDemo");
        entrar("33333333-3", "transito2026", true, "nada").andExpect(status().isBadRequest());
        entrar("33333333-3", "transito2026", true, codigo).andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void pedirOtroCodigoNoDevuelveLosIntentosGastados() throws Exception {
        registrar("PRUEBA03", "1990-01-01").andExpect(status().isCreated());
        String pedido = "{\"documento\":\"PRUEBA03\",\"correo\":\"t@ejemplo.cl\"}";
        String cambio = "{\"documento\":\"PRUEBA03\",\"codigo\":\"%s\",\"clave\":\"nueva12345\"}";
        String codigo = "";
        for (int i = 0; i < 5; i++) {
            codigo = leer(como(null, post("/api/acceso/recuperar"), pedido).andExpect(status().isOk()), "$.codigoDemo");
            como(null, post("/api/acceso/restablecer"), cambio.formatted("nada")).andExpect(status().isBadRequest());
        }
        como(null, post("/api/acceso/restablecer"), cambio.formatted(codigo)).andExpect(status().isBadRequest());
        como(null, post("/api/acceso/recuperar"), pedido).andExpect(status().isOk()).andExpect(jsonPath("$.codigoDemo").isEmpty());
    }

    @Test
    void elAdministradorEsperaTrasCincoCodigosMalos() throws Exception {
        Usuario otra = usuarios.findByDocumento("33333333-3").orElseThrow();
        Usuario u = new Usuario();
        BeanUtils.copyProperties(otra, u, "id");
        u.setDocumento("PRUEBA04");
        usuarios.save(u);
        entrar("PRUEBA04", "transito2026", true, "").andExpect(jsonPath("$.pideCodigo", is(true)));
        for (int i = 0; i < 5; i++) entrar("PRUEBA04", "transito2026", true, "nada").andExpect(status().isBadRequest());
        entrar("PRUEBA04", "transito2026", true, "").andExpect(status().isTooManyRequests());
        verify(buzon, times(5)).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).detalle().equals("Código incorrecto")));
    }

    @Test
    void bloqueaTrasCincoContrasenasMalasYLasAnota() throws Exception {
        for (int i = 0; i < 5; i++) entrar("AAB123456", "mala", false, "").andExpect(status().isUnauthorized());
        entrar("AAB123456", "transito2026", false, "").andExpect(status().isTooManyRequests());
        verify(buzon, times(5)).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).atencion()));
    }

    @Test
    void creaUnaCuentaSoloSiEsMayorDeEdad() throws Exception {
        registrar("12.345.678-5", LocalDate.now().minusYears(17).toString()).andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.nacimiento").exists());
        registrar("12.345.678-5", "1995-03-02").andExpect(status().isCreated()).andExpect(jsonPath("$.rol", is("TURISTA")));
        registrar("12.345.678-5", "1995-03-02").andExpect(jsonPath("$.campos.documento", containsString("Ya existe")));
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/correos"), argThat(m -> ((Mensaje) m).destino().equals("12345678-5")));
    }

    @Test
    void laCuentaSeCreaSoloConElCodigoQueLlegoAEseCorreo() throws Exception {
        String codigo = leer(registro("PRUEBA07", "1990-01-01", "mio@ejemplo.cl", "").andExpect(status().isOk()).andExpect(jsonPath("$.token").isEmpty()), "$.codigoDemo");
        assertThat(usuarios.existsByDocumento("PRUEBA07")).isFalse();
        registro("PRUEBA07", "1990-01-01", "ajeno@ejemplo.cl", codigo).andExpect(jsonPath("$.campos.codigo").exists());
        registro("PRUEBA08", "1990-01-01", "mio@ejemplo.cl", codigo).andExpect(jsonPath("$.campos.codigo").exists());
        registro("PRUEBA07", "1990-01-01", "mio@ejemplo.cl", codigo).andExpect(status().isCreated()).andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void cambiarElCorreoPideLaContrasenaYAvisaAlAnterior() throws Exception {
        registrar("PRUEBA05", "1990-01-01").andExpect(status().isCreated());
        Pase cuenta = new Pase("PRUEBA05", "Cuenta Temporal", Rol.TURISTA, null, false, null);
        String perfil = "{\"nombre\":\"Cuenta Temporal\",\"correo\":\"%s\",\"nacionalidad\":\"Otro\",\"clave\":\"%s\"}";
        como(cuenta, put("/api/cuenta"), perfil.formatted("T@ejemplo.cl", "")).andExpect(status().isOk());
        como(cuenta, put("/api/cuenta"), perfil.formatted("otro@ejemplo.cl", "")).andExpect(jsonPath("$.campos.clave").exists());
        como(cuenta, put("/api/cuenta"), perfil.formatted("otro@ejemplo.cl", "mala")).andExpect(jsonPath("$.campos.clave").exists());
        como(cuenta, put("/api/cuenta"), perfil.formatted("otro@ejemplo.cl", "clave12345")).andExpect(jsonPath("$.correo", is("otro@ejemplo.cl")));
        verify(buzon).enviar(eq("ms-notificaciones"), eq("/correos"), argThat(m -> "T@ejemplo.cl".equals(((Mensaje) m).correo())));
    }

    @Test
    void elPasajeroPuedeEliminarSuCuentaSiNadaEstaEnRevision() throws Exception {
        String sesion = leer(registrar("PRUEBA09", "1990-01-01"), "$.token");
        Pase cuenta = new Pase("PRUEBA09", "Cuenta Temporal", Rol.TURISTA, null, false, null);
        como(cuenta, post("/api/cuenta/eliminar"), "{\"clave\":\"mala\"}").andExpect(jsonPath("$.campos.clave").exists());
        when(documentos.enRevision("PRUEBA09")).thenReturn(1L);
        como(cuenta, post("/api/cuenta/eliminar"), "{\"clave\":\"clave12345\"}").andExpect(status().isBadRequest());
        pase(sesion).andExpect(status().isOk());

        when(documentos.enRevision("PRUEBA09")).thenReturn(0L);
        como(cuenta, post("/api/cuenta/eliminar"), "{\"clave\":\"clave12345\"}").andExpect(status().isNoContent());
        pase(sesion).andExpect(status().isUnauthorized());
        verify(buzon).enviar("ms-documentos", "/olvidar", new Olvido("PRUEBA09"));
        verify(buzon).enviar("ms-notificaciones", "/olvidar", new Olvido("PRUEBA09"));
        registrar("PRUEBA09", "1990-01-01").andExpect(status().isCreated());
    }

    @Test
    void elAdministradorEliminaCuentasDePasajerosPeroNoDeFuncionarios() throws Exception {
        registrar("PRUEBA10", "1990-01-01").andExpect(status().isCreated());
        Long pasajero = usuarios.findByDocumento("PRUEBA10").orElseThrow().getId();
        Long funcionaria = usuarios.findByDocumento("11111111-1").orElseThrow().getId();
        como(PDI, post("/api/admin/usuarios/" + pasajero + "/eliminar"), null).andExpect(status().isForbidden());
        como(ADMIN, post("/api/admin/usuarios/" + pasajero + "/eliminar"), null).andExpect(status().isNoContent());
        assertThat(usuarios.existsByDocumento("PRUEBA10")).isFalse();
        como(ADMIN, post("/api/admin/usuarios/" + funcionaria + "/eliminar"), null).andExpect(status().isBadRequest());
        como(PDI, post("/api/cuenta/eliminar"), "{\"clave\":\"transito2026\"}").andExpect(status().isForbidden());
    }

    @Test
    void unaSesionAbiertaNoSirveParaAdivinarLaContrasena() throws Exception {
        registrar("PRUEBA06", "1990-01-01").andExpect(status().isCreated());
        Pase cuenta = new Pase("PRUEBA06", "Cuenta Temporal", Rol.TURISTA, null, false, null);
        String cambio = "{\"actual\":\"%s\",\"clave\":\"nueva12345\"}";
        for (int i = 0; i < 5; i++) como(cuenta, put("/api/cuenta/clave"), cambio.formatted("mala")).andExpect(status().isBadRequest());
        como(cuenta, put("/api/cuenta/clave"), cambio.formatted("clave12345")).andExpect(status().isTooManyRequests());
    }

    @Test
    void losFuncionariosNoEditanSusDatos() throws Exception {
        como(PDI, put("/api/cuenta"), "{\"nombre\":\"Otro Nombre\",\"correo\":\"x@ejemplo.cl\",\"nacionalidad\":\"Chile\"}").andExpect(status().isForbidden());
    }

    @Test
    void laNacionalidadSaleDeLaLista() throws Exception {
        String perfil = "{\"nombre\":\"Camila Soto Rojas\",\"correo\":\"camila@ejemplo.cl\",\"nacionalidad\":\"%s\"}";
        for (String mala : List.of("Marte", "x".repeat(300))) {
            como(PASAJERA, put("/api/cuenta"), perfil.formatted(mala)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.nacionalidad").exists());
        }
        como(PASAJERA, put("/api/cuenta"), perfil.formatted("Chile")).andExpect(status().isOk());
    }

    @Test
    void cambiaLaSesionPorUnPaseInterno() throws Exception {
        String sesion = leer(entrar("11111111-1", "transito2026", true, "").andExpect(status().isOk()), "$.token");
        String interno = pase(sesion).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        mvc.perform(get("/api/cuenta").header("Authorization", "Bearer " + interno)).andExpect(jsonPath("$.paso", is("Los Libertadores")));
        mvc.perform(get("/api/cuenta").header("Authorization", "Bearer " + sesion)).andExpect(status().isUnauthorized());
        pase("cualquier.cosa.falsa").andExpect(status().isUnauthorized());
    }

    @Test
    void cambiarLaContrasenaCierraLasOtrasSesiones() throws Exception {
        String vieja = leer(registrar("PRUEBA02", "1990-01-01"), "$.token");
        Pase cuenta = new Pase("PRUEBA02", "Cuenta Temporal", Rol.TURISTA, null, false, null);
        como(cuenta, put("/api/cuenta/clave"), "{\"actual\":\"mala\",\"clave\":\"nueva12345\"}").andExpect(jsonPath("$.campos.actual").exists());
        Thread.sleep(1100);
        String nueva = leer(como(cuenta, put("/api/cuenta/clave"), "{\"actual\":\"clave12345\",\"clave\":\"nueva12345\"}").andExpect(status().isOk()), "$.token");
        pase(vieja).andExpect(status().isUnauthorized());
        pase(nueva).andExpect(status().isOk());
    }

    @Test
    void salirCierraSoloEsaSesion() throws Exception {
        String primera = leer(entrar("22222222-2", "transito2026", true, ""), "$.token");
        String segunda = leer(entrar("22222222-2", "transito2026", true, ""), "$.token");
        for (int i = 0; i < 2; i++) como(null, post("/api/acceso/salir"), "{\"token\":\"%s\"}".formatted(primera)).andExpect(status().isNoContent());
        pase(primera).andExpect(status().isUnauthorized());
        pase(segunda).andExpect(status().isOk());
        como(null, post("/api/acceso/salir"), "{\"token\":\"cualquier.cosa.falsa\"}").andExpect(status().isNoContent());
        verify(buzon).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).accion().equals("Cerró su sesión")));
    }

    @Test
    void rechazaDocumentosYClavesGigantes() throws Exception {
        String gigante = "9".repeat(5000);
        entrar(gigante, "transito2026", false, "").andExpect(status().isBadRequest()).andExpect(jsonPath("$.campos.documento").exists());
        entrar("44444444-4", gigante, false, "").andExpect(jsonPath("$.campos.clave").exists());
        como(null, post("/api/acceso/recuperar"), "{\"documento\":\"%s\",\"correo\":\"%s\"}".formatted(gigante, gigante))
                .andExpect(jsonPath("$.campos.documento").exists()).andExpect(jsonPath("$.campos.correo").exists());
    }

    @Test
    void unTokenGiganteNoAgotaLaMemoria() throws Exception {
        como(null, post("/api/acceso/salir"), "{\"token\":\"%s\"}".formatted("a".repeat(5000))).andExpect(status().isBadRequest());
        ByteArrayOutputStream salida = new ByteArrayOutputStream();
        try (DeflaterOutputStream comprimido = new DeflaterOutputStream(salida, new Deflater(9))) {
            comprimido.write(new byte[500_000]);
        }
        Base64.Encoder base64 = Base64.getUrlEncoder().withoutPadding();
        String token = base64.encodeToString("{\"alg\":\"HS256\",\"zip\":\"DEF\"}".getBytes()) + "." + base64.encodeToString(salida.toByteArray()) + ".AAAA";
        assertThatThrownBy(() -> tokens.leer(token)).isInstanceOf(UnsupportedJwtException.class);
        pase(token).andExpect(status().isUnauthorized());
    }

    @Test
    void unaCuentaDesactivadaPierdeElAcceso() throws Exception {
        String sesion = leer(registrar("PRUEBA01", "1990-01-01"), "$.token");
        String lista = como(ADMIN, get("/api/admin/usuarios"), null).andReturn().getResponse().getContentAsString();
        List<Integer> suya = JsonPath.read(lista, "$[?(@.documento=='PRUEBA01')].id");
        List<Integer> propia = JsonPath.read(lista, "$[?(@.documento=='33333333-3')].id");
        como(ADMIN, post("/api/admin/usuarios/" + suya.get(0) + "/activo"), "{\"activo\":false}").andExpect(jsonPath("$.activo", is(false)));
        pase(sesion).andExpect(status().isUnauthorized());
        como(ADMIN, post("/api/admin/usuarios/" + propia.get(0) + "/activo"), "{\"activo\":false}").andExpect(status().isBadRequest());
    }

    private ResultActions crear(Pase quien, String documento, String rol, String paso) throws Exception {
        return como(quien, post("/api/admin/usuarios"), "{\"documento\":\"%s\",\"nombre\":\"Rosa Peña Díaz\",\"correo\":\"rosa@ejemplo.cl\",\"rol\":\"%s\",\"paso\":\"%s\",\"supervisor\":true}"
                .formatted(documento, rol, paso));
    }

    @Test
    void elAdministradorCreaUnaCuentaYElFuncionarioEligeSuContrasena() throws Exception {
        crear(ADMIN, "12.312.312-3", "PDI", "Chacalluta").andExpect(status().isCreated()).andExpect(jsonPath("$.rol", is("PDI")))
                .andExpect(jsonPath("$.supervisor", is(false))).andExpect(jsonPath("$.clave").doesNotExist());
        crear(ADMIN, "12312312-3", "PDI", "Chacalluta").andExpect(jsonPath("$.campos.documento", containsString("Ya existe")));
        String codigo = leer(como(null, post("/api/acceso/recuperar"), "{\"documento\":\"12312312-3\",\"correo\":\"rosa@ejemplo.cl\"}"), "$.codigoDemo");
        como(null, post("/api/acceso/restablecer"), "{\"documento\":\"12312312-3\",\"codigo\":\"%s\",\"clave\":\"primera123\"}".formatted(codigo)).andExpect(status().isNoContent());
        entrar("12312312-3", "primera123", true, "").andExpect(status().isOk()).andExpect(jsonPath("$.rol", is("PDI")));
        verify(buzon).enviar(eq("ms-reportes"), eq("/auditoria"), argThat(a -> ((Anotacion) a).accion().equals("Creó una cuenta de funcionario")));
    }

    @Test
    void soloElAdministradorCreaCuentasDeFuncionarios() throws Exception {
        crear(PDI, "13.131.313-6", "ADMIN", "").andExpect(status().isForbidden());
        crear(ADMIN, "13.131.313-0", "PDI", "Otro paso").andExpect(jsonPath("$.campos.documento").exists()).andExpect(jsonPath("$.campos.paso").exists());
        crear(ADMIN, "AAB999999", "TURISTA", "").andExpect(jsonPath("$.campos.documento").exists()).andExpect(jsonPath("$.campos.rol").exists());
    }

    @Test
    void nuncaDevuelveLaContrasena() throws Exception {
        como(ADMIN, get("/api/admin/usuarios"), null).andExpect(status().isOk()).andExpect(jsonPath("$[*].clave").doesNotExist());
        como(PDI, get("/api/admin/usuarios"), null).andExpect(status().isForbidden());
    }

    @Test
    void lasRutasInternasSoloAtiendenAOtrosServicios() throws Exception {
        como(ADMIN, get("/interno/personas/44444444-4"), null).andExpect(status().isForbidden());
        como(null, get("/interno/personas/44444444-4"), null).andExpect(status().isUnauthorized());
        mvc.perform(get("/interno/personas/44444444-4").header("Authorization", "Bearer " + firma.deServicio())).andExpect(jsonPath("$.correo", is("camila@ejemplo.cl")));
    }

    @Test
    void unErrorNoMuestraDetallesInternos() throws Exception {
        como(null, post("/api/acceso/entrar"), "{no es json").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje", is("Los datos enviados no se pudieron leer.")));
    }
}
