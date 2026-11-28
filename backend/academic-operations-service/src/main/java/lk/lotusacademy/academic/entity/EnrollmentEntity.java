package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lk.lotusacademy.shared.enums.EnrollmentStatus;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "enrollments", schema = "academic_schema",
       uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "class_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnrollmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "class_id", nullable = false, length = 100)
    private String classId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private EnrollmentStatus status = EnrollmentStatus.PENDING;

    @CreationTimestamp
    @Column(name = "enrolled_at", updatable = false)
    private Instant enrolledAt;

    @Builder.Default
    @Column(name = "tuition_paid")
    private Boolean tuitionPaid = false;

    @Column(columnDefinition = "TEXT")
    private String notes;
}
