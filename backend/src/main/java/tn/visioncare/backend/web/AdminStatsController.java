package tn.visioncare.backend.web;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api/admin")
public class AdminStatsController {
 private final JdbcTemplate jdbc;
 public AdminStatsController(JdbcTemplate jdbc){this.jdbc=jdbc;}
 @GetMapping("/stats") public Map<String,Object> stats(){
  return Map.of("glasses",count("glasses"),"brands",count("brands"),"users",count("users"),"testAttempts",count("test_attempts"));
 }
 private long count(String table){return jdbc.queryForObject("select count(*) from "+table,Long.class);}
}
