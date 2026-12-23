package cl.pasolisto;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.pasolisto.clientes.Documentos;
import cl.pasolisto.clientes.Identidad;
import cl.pasolisto.clientes.Notificaciones;
import cl.pasolisto.clientes.Vehiculos;
import cl.pasolisto.comun.Cruce;
import cl.pasolisto.comun.EstadoTransito;
import cl.pasolisto.comun.Firma;
import cl.pasolisto.comun.Pase;
import cl.pasolisto.comun.Rol;
import cl.pasolisto.comun.ServicioCaido;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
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
class ReportesTest {

    private static final Pase ADMIN = new Pase("33333333-3", "Laura Ibáñez Pino", Rol.ADMIN, null, false, null);

    @MockitoBean
    private Vehiculos vehiculos;
    @MockitoBean
    private Documentos documentos;
    @MockitoBean
    private Identidad identidad;
    @MockitoBean
    private Notificaciones notificaciones;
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

    private static Cruce cruce(int hace, String paso, boolean ingreso, EstadoTransito estado) {
        return new Cruce(LocalDate.now().minusDays(hace).atStartOfDay(), paso, ingreso, 2, estado, 20, 10);
    }

    private static String reporte(String tipo, int dias, String extra) {
        return "/api/admin/reportes?tipo=%s&desde=%s&hasta=%s%s".formatted(tipo, LocalDate.now().minusDays(dias - 1L), LocalDate.now(), extra);
    }

    @BeforeEach
    void preparar() {
        when(vehiculos.primero()).thenReturn(LocalDateTime.now().minusDays(30));
        when(vehiculos.entre(any(), any())).thenReturn(List.of(cruce(0, "Chacalluta", true, EstadoTransito.APROBADO), cruce(1, "Chacalluta", false, EstadoTransito.APROBADO),
                cruce(2, "Los Libertadores", true, EstadoTransito.RECHAZADO), cruce(0, "Los Libertadores", true, EstadoTransito.INSPECCION)));
    }

    @Test
    void elReporteSumaLoMismoPorDiaYPorPaso() throws Exception {
        como(ADMIN, get(reporte("TODO", 7, "")), null).andExpect(jsonPath("$.serie", hasSize(7))).andExpect(jsonPath("$.total", is(4))).andExpect(jsonPath("$.ingresos", is(3)))
                .andExpect(jsonPath("$.salidas", is(1))).andExpect(jsonPath("$.personas", is(8))).andExpect(jsonPath("$.aprobados", is(66.7)))
                .andExpect(jsonPath("$.pasos[*].total", contains(2, 2))).andExpect(jsonPath("$.variacion", is(0.0)));
    }

    @Test
    void seFiltraPorTipoPasoYFechas() throws Exception {
        como(ADMIN, get(reporte("INGRESOS", 7, "&paso=Chacalluta")), null).andExpect(jsonPath("$.total", is(1))).andExpect(jsonPath("$.salidas", is(0)));
        como(ADMIN, get(reporte("TODO", 30, "")), null).andExpect(jsonPath("$.variacion").isEmpty());
        como(ADMIN, get(reporte("SAG", 1, "")), null).andExpect(jsonPath("$.porHora", is(true))).andExpect(jsonPath("$.serie", hasSize(24))).andExpect(jsonPath("$.total", is(0)));
        como(ADMIN, get("/api/admin/reportes?desde=2026-02-01&hasta=2026-01-01"), null).andExpect(jsonPath("$.campos.hasta").exists());
        como(ADMIN, get(reporte("TODO", 120, "")), null).andExpect(jsonPath("$.campos.desde").exists());
    }

    @Test
    void elResumenJuntaLosDatosDeLosDemasServicios() throws Exception {
        when(documentos.pendientes()).thenReturn(new Documentos.Pendientes(3, 5));
        when(vehiculos.dispositivos()).thenReturn(new Vehiculos.EnLinea(11, 12));
        when(notificaciones.alertasSinResolver()).thenReturn(2L);
        como(ADMIN, get("/api/admin/resumen"), null).andExpect(jsonPath("$.transitosHoy", is(2))).andExpect(jsonPath("$.enInspeccion", is(1))).andExpect(jsonPath("$.alertas", is(2)))
                .andExpect(jsonPath("$.vehiculosPendientes", is(3))).andExpect(jsonPath("$.declaracionesPendientes", is(5))).andExpect(jsonPath("$.dispositivosEnLinea", is(11)));
    }

    @Test
    void siUnServicioNoRespondeElMonitoreoLoMuestraCaido() throws Exception {
        como(ADMIN, get("/api/admin/infraestructura"), null).andExpect(status().isOk()).andExpect(jsonPath("$.servicios", hasSize(6)))
                .andExpect(jsonPath("$.servicios[0].nombre", is("Seguridad"))).andExpect(jsonPath("$.servicios[0].estado").isEmpty());
        when(vehiculos.entre(any(), any())).thenThrow(new ServicioCaido("ms-vehiculos", null));
        como(ADMIN, get(reporte("TODO", 7, "")), null).andExpect(status().isServiceUnavailable());
    }

    @Test
    void guardaLaAuditoriaQueMandanLosServicios() throws Exception {
        String datos = "{\"nombre\":\"Desconocido\",\"accion\":\"Falló al entrar\",\"detalle\":\"\",\"ip\":\"10.0.0.7\",\"atencion\":true,\"fecha\":\"%s\"}".formatted(LocalDateTime.now());
        como(ADMIN, post("/interno/auditoria"), datos).andExpect(status().isForbidden());
        interno(post("/interno/auditoria"), datos).andExpect(status().isOk());
        como(ADMIN, get("/api/admin/auditoria"), null).andExpect(jsonPath("$[0].ip", is("10.0.0.7"))).andExpect(jsonPath("$[0].atencion", is(true)));
    }
}
