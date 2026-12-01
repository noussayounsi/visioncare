package tn.visioncare.backend.web.glasses;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.domain.GlassesType;
import tn.visioncare.backend.service.GlassesService;
import tn.visioncare.backend.web.GlobalExceptionHandler;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlassesControllerTest {

    private MockMvc mockMvc;
    private GlassesService glassesService;

    @BeforeEach
    void setUp() {
        glassesService = Mockito.mock(GlassesService.class);
        LocalValidatorFactoryBean validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mockMvc = MockMvcBuilders.standaloneSetup(new GlassesController(glassesService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void getAllReturnsGlasses() throws Exception {
        Brand brand = new Brand("Ray-Ban", "Italie", null);
        when(glassesService.findAll()).thenReturn(List.of(glasses(brand)));

        mockMvc.perform(get("/api/glasses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Aviator"))
                .andExpect(jsonPath("$[0].brandName").value("Ray-Ban"));
    }

    @Test
    void createReturnsCreatedGlasses() throws Exception {
        Brand brand = new Brand("Ray-Ban", "Italie", null);
        when(glassesService.create(any(GlassesRequest.class))).thenReturn(glasses(brand));

        mockMvc.perform(post("/api/glasses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "brandId": 1,
                                  "name": "Aviator",
                                  "reference": "RB-001",
                                  "priceTnd": 499.900,
                                  "type": "SUNGLASSES",
                                  "available": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Aviator"));
    }

    private Glasses glasses(Brand brand) {
        return new Glasses(brand, "Aviator", "RB-001", null, new BigDecimal("499.900"),
                GlassesType.SUNGLASSES, "Aviateur", "Acétate", "Noir", "Classique", null, true);
    }
}
