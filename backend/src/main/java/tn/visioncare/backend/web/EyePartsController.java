package tn.visioncare.backend.web;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/eye-parts")
public class EyePartsController {
 private final JdbcTemplate jdbc;
 public EyePartsController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 @GetMapping public List<Map<String,Object>> all(){return jdbc.queryForList("select id,name,color,role,fact,display_order from eye_parts order by display_order");}
}
