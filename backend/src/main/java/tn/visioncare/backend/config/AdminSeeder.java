package tn.visioncare.backend.config;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import tn.visioncare.backend.domain.UserAccount;
import tn.visioncare.backend.domain.UserRole;
import tn.visioncare.backend.repository.UserRepository;
import java.util.Locale;
import java.util.Set;
/**
 * Creates the first ADMIN account from VISIONCARE_ADMIN_EMAIL / VISIONCARE_ADMIN_PASSWORD.
 * No default password: a blank, too short or publicly documented password creates no admin (the app still starts).
 */
@Configuration
public class AdminSeeder {
 private static final Logger log=LoggerFactory.getLogger(AdminSeeder.class);
 /** Passwords that were published in this repository: never accepted. */
 static final Set<String> PUBLIC_PASSWORDS=Set.of("ChangeMe_Admin_2026!","change_me_admin_password");
 static final int MIN_LENGTH=12;

 @Bean CommandLineRunner seedAdmin(UserRepository users,PasswordEncoder encoder,
  @Value("${VISIONCARE_ADMIN_EMAIL:admin@visioncare.tn}") String email,
  @Value("${VISIONCARE_ADMIN_PASSWORD:}") String password){
  return args->{String normalized=email.trim().toLowerCase(Locale.ROOT);
   if(users.existsByEmailIgnoreCase(normalized)) return;
   if(!isAcceptable(password)){
    log.warn("Compte administrateur non créé : définissez VISIONCARE_ADMIN_PASSWORD ({} caractères minimum, différent de l'exemple) dans .env.",MIN_LENGTH);
    return;
   }
   users.save(new UserAccount("Admin","VisionCare",normalized,encoder.encode(password),UserRole.ADMIN));
  };
 }
 static boolean isAcceptable(String password){
  return password!=null&&password.length()>=MIN_LENGTH&&!PUBLIC_PASSWORDS.contains(password);
 }
}
