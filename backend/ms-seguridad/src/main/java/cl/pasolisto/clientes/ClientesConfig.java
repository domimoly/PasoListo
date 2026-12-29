package cl.pasolisto.clientes;

import cl.pasolisto.comun.Servicios;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ClientesConfig {

    @Bean
    Documentos documentos(Servicios servicios) {
        return servicios.cliente("ms-documentos", Documentos.class);
    }
}
