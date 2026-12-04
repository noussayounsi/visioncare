package tn.visioncare.backend.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.visioncare.backend.domain.UserAccount;
import java.util.Optional;
public interface UserRepository extends JpaRepository<UserAccount,Long>{
 Optional<UserAccount> findByEmailIgnoreCase(String email);
 boolean existsByEmailIgnoreCase(String email);
}
