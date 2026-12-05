package tn.visioncare.backend.web;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@RestController
@Tag(name = "Anatomie", description = "Structures de l'œil affichées dans la vue éclatée")
@RequestMapping("/api/eye-parts")
public class EyePartsController {
 private final JdbcTemplate jdbc;
 public EyePartsController(JdbcTemplate jdbc){this.jdbc=jdbc;}
@Operation(summary = "Lister les structures de l'œil", description = "Nom, couleur, rôle, fait marquant et question de quiz, dans l'ordre d'affichage. Accès public.", responses = {@ApiResponse(responseCode = "200", description = "Liste des structures")})
  @GetMapping public List<Map<String,Object>> all(){return jdbc.queryForList("select id,name,color,role,fact,quiz,display_order from eye_parts order by display_order");}
}
