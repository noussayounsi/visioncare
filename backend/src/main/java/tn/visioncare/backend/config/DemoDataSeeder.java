package tn.visioncare.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import tn.visioncare.backend.domain.UserAccount;
import tn.visioncare.backend.domain.UserRole;
import tn.visioncare.backend.repository.UserRepository;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

/**
 * Demo accounts with a test history, so the dashboard, history and admin statistics show data during the defence.
 * Active ONLY when VISIONCARE_DEMO_DATA=true; idempotent (an existing account is left untouched).
 * Storage convention (same as the Angular tests page): letters = acuity x 100 + eye label; comfort = score /18 + band.
 */
@Configuration
@ConditionalOnProperty(name = "visioncare.demo-data", havingValue = "true")
public class DemoDataSeeder {

    private record Attempt(String code, int score, String interpretation, int daysAgo) {}
    private record DemoUser(String firstName, String lastName, String email, short birthYear, Attempt... attempts) {}

    private static Attempt letters(double acuity, String eye, int daysAgo) {
        return new Attempt("LETTER-READING", (int) Math.round(acuity * 100), eye, daysAgo);
    }
    private static Attempt comfort(int score, int daysAgo) {
        String band = score <= 5 ? "confort satisfaisant" : score <= 11 ? "gêne modérée" : "gêne marquée";
        return new Attempt("COMFORT-QUESTIONNAIRE", score, band, daysAgo);
    }

    private static final DemoUser[] USERS = {
        new DemoUser("Ines", "Ben Salah", "ines.bensalah@demo.visioncare.tn", (short) 2002,
            letters(0.7, "les deux yeux", 40), comfort(9, 35), letters(0.8, "les deux yeux", 20), letters(1.0, "œil droit", 6), comfort(4, 2)),
        new DemoUser("Youssef", "Trabelsi", "youssef.trabelsi@demo.visioncare.tn", (short) 1987,
            letters(0.5, "œil gauche", 30), comfort(13, 28), letters(0.4, "œil gauche", 12), comfort(14, 3)),
        new DemoUser("Mariem", "Jaziri", "mariem.jaziri@demo.visioncare.tn", (short) 1995,
            letters(1.0, "les deux yeux", 18), comfort(2, 10), letters(0.8, "œil droit", 4)),
        new DemoUser("Karim", "Gharbi", "karim.gharbi@demo.visioncare.tn", (short) 1979,
            comfort(7, 25), letters(0.3, "les deux yeux", 15), letters(0.5, "les deux yeux", 1)),
    };

    @Bean
    CommandLineRunner seedDemoData(UserRepository users, PasswordEncoder encoder, JdbcTemplate jdbc,
                                   @Value("${VISIONCARE_DEMO_PASSWORD:Demo_VisionCare_2026!}") String password) {
        return args -> {
            Instant now = Instant.now();
            for (DemoUser d : USERS) {
                if (users.existsByEmailIgnoreCase(d.email())) continue;
                UserAccount u = new UserAccount(d.firstName(), d.lastName(), d.email(), encoder.encode(password), UserRole.USER);
                u.updateProfile(d.firstName(), d.lastName(), d.email(), d.birthYear());
                Long userId = users.save(u).getId();
                for (Attempt a : d.attempts()) {
                    jdbc.update("insert into test_attempts(user_id, visual_test_id, completed_at, result_score, interpretation) "
                            + "select ?, id, ?, ?, ? from visual_tests where code = ?",
                        userId, Timestamp.from(now.minus(a.daysAgo(), ChronoUnit.DAYS)), a.score(), a.interpretation(), a.code());
                }
            }
        };
    }
}
