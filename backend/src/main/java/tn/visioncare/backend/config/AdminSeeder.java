package tn.visioncare.backend.config;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import tn.visioncare.backend.domain.UserAccount;
import tn.visioncare.backend.domain.UserRole;
import tn.visioncare.backend.repository.UserRepository;
import java.util.Locale;
@Configuration
public class AdminSeeder {
 @Bean CommandLineRunner seedAdmin(UserRepository users,PasswordEncoder encoder,
  @Value("${VISIONCARE_ADMIN_EMAIL:admin@visioncare.tn}") String email,
  @Value("${VISIONCARE_ADMIN_PASSWORD:ChangeMe_Admin_2026!}") String password){
  return args->{String normalized=email.trim().toLowerCase(Locale.ROOT);
   if(!users.existsByEmailIgnoreCase(normalized))
    users.save(new UserAccount("Admin","VisionCare",normalized,encoder.encode(password),UserRole.ADMIN));
  };
 }
}
