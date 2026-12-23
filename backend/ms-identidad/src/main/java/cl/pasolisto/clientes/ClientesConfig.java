package cl.pasolisto.clientes;

import cl.pasolisto.comun.Servicios;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClientesConfig {

    @Bean
    Seguridad seguridad(Servicios servicios) {
        return servicios.cliente("ms-seguridad", Seguridad.class);
    }

    @Bean
    Notaria notaria(Servicios servicios) {
        return servicios.cliente("ms-documentos", Notaria.class);
    }

    @Bean
    Vehiculos vehiculos(Servicios servicios) {
        return servicios.cliente("ms-vehiculos", Vehiculos.class);
    }
}
