package tn.visioncare.backend.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.domain.GlassesType;
import tn.visioncare.backend.repository.BrandRepository;
import tn.visioncare.backend.repository.GlassesRepository;
import tn.visioncare.backend.web.glasses.GlassesRequest;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GlassesServiceTest {

    @Mock
    private GlassesRepository glassesRepository;

    @Mock
    private BrandRepository brandRepository;

    @InjectMocks
    private GlassesService glassesService;

    @Test
    void createTrimsNameAndUsesExistingBrand() {
        Brand brand = new Brand("Ray-Ban", "Italie", null);
        GlassesRequest request = request(1L, "  Aviator  ", "RB-001");
        when(brandRepository.findById(1L)).thenReturn(Optional.of(brand));
        when(glassesRepository.save(any(Glasses.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Glasses created = glassesService.create(request);

        assertThat(created.getName()).isEqualTo("Aviator");
        assertThat(created.getBrand()).isSameAs(brand);
        verify(glassesRepository).save(any(Glasses.class));
    }

    @Test
    void createWithoutReferenceDoesNotCheckDuplicateReference() {
        Brand brand = new Brand("Ray-Ban", "Italie", null);
        when(brandRepository.findById(1L)).thenReturn(Optional.of(brand));
        when(glassesRepository.save(any(Glasses.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Glasses created = glassesService.create(request(1L, "Aviator", " "));

        assertThat(created.getReference()).isNull();
    }

    private GlassesRequest request(Long brandId, String name, String reference) {
        return new GlassesRequest(
                brandId, name, reference, "Monture légère", new BigDecimal("499.900"),
                GlassesType.SUNGLASSES, "Aviateur", "Acétate", "Noir", "Classique", null, true);
    }
}
