package tn.visioncare.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI visionCareOpenApi() {
        return new OpenAPI().info(new Info()
                .title("VisionCare API")
                .version("v1")
                .description("API de sensibilisation à la santé visuelle et de découverte de lunettes. Les tests sont indicatifs.")
                .contact(new Contact().name("Équipe VisionCare")));
    }
}
