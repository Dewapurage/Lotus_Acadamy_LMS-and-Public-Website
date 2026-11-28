package lk.lotusacademy.identity.repository;

import lk.lotusacademy.identity.entity.UserEntity;
import lk.lotusacademy.shared.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, UUID> {
    Optional<UserEntity> findByEmail(String email);
    Optional<UserEntity> findByEmailIgnoreCase(String email);
    Optional<UserEntity> findByPersonalEmailIgnoreCase(String personalEmail);
    Optional<UserEntity> findBySupabaseAuthId(UUID supabaseAuthId);
    List<UserEntity> findByRole(UserRole role);
    boolean existsByEmail(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPersonalEmailIgnoreCase(String personalEmail);
}
