package cl.pasolisto.clientes;

import cl.pasolisto.comun.Servicios;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClientesConfig {

    @Bean
    Vehiculos vehiculos(Servicios servicios) {
        return servicios.cliente("ms-vehiculos", Vehiculos.class);
    }

    @Bean
    Documentos documentos(Servicios servicios) {
        return servicios.cliente("ms-documentos", Documentos.class);
    }

    @Bean
    Identidad identidad(Servicios servicios) {
        return servicios.cliente("ms-identidad", Identidad.class);
    }

    @Bean
    Notificaciones notificaciones(Servicios servicios) {
        return servicios.cliente("ms-notificaciones", Notificaciones.class);
    }
}
