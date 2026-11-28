package lk.lotusacademy.identity.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lecturers", schema = "identity_schema")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LecturerEntity {

    @Id
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "id")
    private UserEntity user;

    @Builder.Default
    private String title = "Lecturer";

    @Column(columnDefinition = "TEXT")
    private String biography;

    private String specialization;

    @Column(columnDefinition = "TEXT")
    private String accreditations;

    @Column(name = "pass_rate_percentage")
    @Builder.Default
    private BigDecimal passRatePercentage = BigDecimal.valueOf(98.0);

    @Column(name = "hourly_rate")
    private BigDecimal hourlyRate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
