package tn.visioncare.backend.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tn.visioncare.backend.domain.Brand;
import tn.visioncare.backend.repository.BrandRepository;
import tn.visioncare.backend.web.brand.BrandNotFoundException;
import tn.visioncare.backend.web.brand.BrandRequest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BrandServiceTest {

    @Mock
    private BrandRepository brandRepository;

    @InjectMocks
    private BrandService brandService;

    @Test
    void createTrimsNameAndSavesBrand() {
        when(brandRepository.existsByNameIgnoreCase("Ray-Ban")).thenReturn(false);
        when(brandRepository.save(any(Brand.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Brand created = brandService.create(new BrandRequest("  Ray-Ban  ", "Italie", "Lunettes iconiques"));

        assertEquals("Ray-Ban", created.getName());
        assertEquals("Italie", created.getCountry());
        verify(brandRepository).save(any(Brand.class));
    }

    @Test
    void findByIdThrowsWhenBrandDoesNotExist() {
        when(brandRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(BrandNotFoundException.class, () -> brandService.findById(99L));
    }
}
