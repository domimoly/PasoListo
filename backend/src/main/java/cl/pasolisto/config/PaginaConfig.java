package cl.pasolisto.config;

import java.io.IOException;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

@Configuration
public class PaginaConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registro) {
        registro.addViewController("/").setViewName("forward:/index.html");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registro) {
        registro.addResourceHandler("/**").addResourceLocations("classpath:/static/").resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String ruta, Resource base) throws IOException {
                        Resource archivo = base.createRelative(ruta);
                        if (archivo.exists() && archivo.isReadable()) return archivo;
                        boolean esPagina = !ruta.startsWith("api/") && !ruta.contains(".");
                        Resource inicio = new ClassPathResource("/static/index.html");
                        return esPagina && inicio.exists() ? inicio : null;
                    }
                });
    }
}
