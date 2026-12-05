package tn.visioncare.backend.web;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@Tag(name = "Administration", description = "Indicateurs réservés aux administrateurs")
@RequestMapping("/api/admin")
public class AdminStatsController {
 private final JdbcTemplate jdbc;
 public AdminStatsController(JdbcTemplate jdbc){this.jdbc=jdbc;}
@Operation(summary = "Statistiques globales", description = "Nombre de montures, marques, comptes, tests, et répartition des acuités indicatives (moins de 0,5 / 0,5 à 0,7 / 0,8 et plus).", responses = {@ApiResponse(responseCode = "200", description = "Statistiques"), @ApiResponse(responseCode = "401", description = "Non connecté"), @ApiResponse(responseCode = "403", description = "Rôle ADMIN requis")})
  @GetMapping("/stats") public Map<String,Object> stats(){
  // Letter-reading scores are acuity x 100 (see the Angular tests page).
  Map<String,Object> bands=jdbc.queryForMap("select count(*) filter (where ta.result_score < 50) as low, count(*) filter (where ta.result_score >= 50 and ta.result_score < 80) as mid, count(*) filter (where ta.result_score >= 80) as high from test_attempts ta join visual_tests vt on vt.id=ta.visual_test_id where vt.code='LETTER-READING'");
  return Map.of("glasses",count("glasses"),"brands",count("brands"),"users",count("users"),"testAttempts",count("test_attempts"),"acuityBands",bands);
 }
 private long count(String table){return jdbc.queryForObject("select count(*) from "+table,Long.class);}
}
