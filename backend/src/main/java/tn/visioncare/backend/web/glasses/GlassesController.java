package tn.visioncare.backend.web.glasses;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.visioncare.backend.domain.Glasses;
import tn.visioncare.backend.service.GlassesService;

import java.util.List;

@RestController
@RequestMapping("/api/glasses")
public class GlassesController {

    private final GlassesService glassesService;

    public GlassesController(GlassesService glassesService) {
        this.glassesService = glassesService;
    }

    @GetMapping
    public List<GlassesResponse> findAll() {
        return glassesService.findAll().stream().map(GlassesResponse::from).toList();
    }

    @GetMapping("/{id}")
    public GlassesResponse findById(@PathVariable Long id) {
        return GlassesResponse.from(glassesService.findById(id));
    }

    @PostMapping
    public ResponseEntity<GlassesResponse> create(@Valid @RequestBody GlassesRequest request) {
        Glasses createdGlasses = glassesService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(GlassesResponse.from(createdGlasses));
    }

    @PutMapping("/{id}")
    public GlassesResponse update(@PathVariable Long id, @Valid @RequestBody GlassesRequest request) {
        return GlassesResponse.from(glassesService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        glassesService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
