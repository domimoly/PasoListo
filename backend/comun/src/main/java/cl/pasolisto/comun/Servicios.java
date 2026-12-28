package cl.pasolisto.comun;

import java.io.IOException;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.cloud.client.loadbalancer.LoadBalancerInterceptor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Component
public class Servicios {

    private final RestClient base;

    public Servicios(LoadBalancerInterceptor balanceador, Firma firma) {
        var fabrica = new JdkClientHttpRequestFactory(HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(2)).build());
        fabrica.setReadTimeout(Duration.ofSeconds(10));
        base = RestClient.builder().requestFactory(fabrica)
                .requestInterceptor((peticion, cuerpo, sigue) -> {
                    String servicio = peticion.getURI().getHost();
                    peticion.getHeaders().setBearerAuth(firma.deServicio());
                    try {
                        return sigue.execute(peticion, cuerpo);
                    } catch (IOException | IllegalStateException e) {
                        throw new ServicioCaido(servicio, e);
                    }
                })
                .requestInterceptor(balanceador)
                .defaultStatusHandler(HttpStatusCode::is5xxServerError, (peticion, respuesta) -> {
                    throw new ServicioCaido(peticion.getURI().getHost(), null);
                })
                .build();
    }

    public <T> T cliente(String servicio, Class<T> tipo) {
        RestClient cliente = base.mutate().baseUrl("http://" + servicio + "/interno").build();
        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(cliente)).build().createClient(tipo);
    }

    void mandar(String servicio, String ruta, String json) {
        base.post().uri("http://" + servicio + "/interno" + ruta).contentType(MediaType.APPLICATION_JSON).body(json).retrieve()
                .onStatus(estado -> estado.isSameCodeAs(HttpStatus.INTERNAL_SERVER_ERROR), (peticion, respuesta) -> {
                    throw new EnvioFallido(servicio);
                })
                .toBodilessEntity();
    }
}
