package cl.pasolisto.comun;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.web.client.HttpClientErrorException;
import tools.jackson.databind.json.JsonMapper;

class BuzonTest {

    private final EnvioRepository envios = mock(EnvioRepository.class);
    private final Servicios servicios = mock(Servicios.class);
    private final Buzon buzon = new Buzon(envios, servicios, JsonMapper.builder().build(), e -> { }, mock(TaskScheduler.class));

    private final Envio primero = new Envio("ms-a", "/uno", "1");
    private final Envio segundo = new Envio("ms-a", "/dos", "2");
    private final Envio otro = new Envio("ms-b", "/tres", "3");

    @BeforeEach
    void preparar() {
        when(envios.pendientes(any(), any())).thenReturn(List.of(primero, segundo, otro));
    }

    @Test
    void entregaEnOrdenYBorraLoEntregado() {
        buzon.entregar();
        var orden = inOrder(servicios);
        orden.verify(servicios).mandar("ms-a", "/uno", "1");
        orden.verify(servicios).mandar("ms-a", "/dos", "2");
        orden.verify(servicios).mandar("ms-b", "/tres", "3");
        verify(envios).delete(primero);
        verify(envios).delete(otro);
    }

    @Test
    void siUnServicioNoRespondeGuardaLoSuyoYSigueConLosDemas() {
        doThrow(new ServicioCaido("ms-a", null)).when(servicios).mandar("ms-a", "/uno", "1");
        buzon.entregar();
        verify(servicios, never()).mandar("ms-a", "/dos", "2");
        verify(envios, never()).delete(primero);
        verify(envios).delete(otro);
    }

    @Test
    void unEnvioQueFallaNoTrabaLosDemasYSeReintentaCadaVezMasTarde() {
        doThrow(new EnvioFallido("ms-a")).when(servicios).mandar("ms-a", "/uno", "1");
        buzon.entregar();
        verify(servicios).mandar("ms-a", "/dos", "2");
        verify(envios).delete(segundo);
        verify(envios, never()).delete(primero);
        verify(envios).save(primero);
        assertThat(primero.getProximo()).isBetween(Instant.now(), Instant.now().plusSeconds(10));

        for (int i = 0; i < 20; i++) primero.aplazar();
        assertThat(Duration.between(Instant.now(), primero.getProximo())).isBetween(Duration.ofMinutes(55), Duration.ofHours(1));
    }

    @Test
    void loQueUnServicioRechazaNoTrabaLaFila() {
        doThrow(HttpClientErrorException.create(HttpStatus.BAD_REQUEST, "", null, null, null)).when(servicios).mandar("ms-a", "/uno", "1");
        buzon.entregar();
        verify(envios).delete(primero);
        verify(servicios).mandar("ms-a", "/dos", "2");
    }
}
