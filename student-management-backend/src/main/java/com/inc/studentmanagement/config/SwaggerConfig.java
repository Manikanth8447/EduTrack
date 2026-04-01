package com.inc.studentmanagement.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import springfox.documentation.builders.ApiInfoBuilder;
import springfox.documentation.builders.PathSelectors;
import springfox.documentation.builders.RequestHandlerSelectors;
import springfox.documentation.service.ApiInfo;
import springfox.documentation.spi.DocumentationType;
import springfox.documentation.spring.web.plugins.Docket;

// ─────────────────────────────────────────────────────────────
// SwaggerConfig.java
// Purpose : Configures Swagger UI for API documentation.
//           Accessible at http://localhost:8080/swagger-ui/
//           after application starts.
//           Scans all controllers in the base package.
// ─────────────────────────────────────────────────────────────

@Configuration
public class SwaggerConfig {

	@Bean
	public Docket api() {
		return new Docket(DocumentationType.OAS_30).apiInfo(apiInfo()).select()
				.apis(RequestHandlerSelectors.basePackage("com.inc.studentmanagement")).paths(PathSelectors.any())
				.build();
	}

	private ApiInfo apiInfo() {
		return new ApiInfoBuilder().title("Student Management API")
				.description("REST API for managing student records — CRUD, analytics, pagination.").version("1.0.0")
				.build();
	}
}

//---
//
//Once you add these three things and restart Spring Boot, Swagger UI will be available at:
//```
//http://localhost:8080/swagger-ui/