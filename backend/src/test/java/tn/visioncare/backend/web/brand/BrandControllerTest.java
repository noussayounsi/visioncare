package tn.visioncare.backend.web.brand;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.service.BrandService;
import tn.visioncare.backend.web.GlobalExceptionHandler;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BrandControllerTest {

    private MockMvc mockMvc;

    private BrandService brandService;

    @BeforeEach
    void setUp() {
        brandService = Mockito.mock(BrandService.class);
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mockMvc = MockMvcBuilders.standaloneSetup(new BrandController(brandService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void getAllReturnsBrands() throws Exception {
        when(brandService.findAll()).thenReturn(List.of(new Brand("Ray-Ban", "Italie", null)));

        mockMvc.perform(get("/api/brands"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Ray-Ban"));
    }

    @Test
    void createReturnsCreatedBrand() throws Exception {
        when(brandService.create(any(BrandRequest.class)))
                .thenReturn(new Brand("Oakley", "Etats-Unis", "Sport"));

        mockMvc.perform(post("/api/brands")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Oakley",
                                  "country": "Etats-Unis",
                                  "description": "Sport"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Oakley"));
    }
}
