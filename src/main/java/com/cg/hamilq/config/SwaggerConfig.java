package com.cg.hamilq.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI hamilqOpenAPI() {
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("HamilQ - AI Recruitment Platform API")
                        .description("Enterprise-grade AI-powered recruitment system. " +
                                "Roles: ADMIN | HR | CANDIDATE. " +
                                "Authenticate via /api/auth/login to get a JWT token, " +
                                "then click Authorize and paste: Bearer <token>")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("HamilQ Team")
                                .email("hamilq@cg.com")))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")));
    }
}
