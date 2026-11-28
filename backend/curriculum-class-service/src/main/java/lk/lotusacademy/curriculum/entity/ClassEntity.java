package lk.lotusacademy.curriculum.entity;

import jakarta.persistence.*;
import lk.lotusacademy.shared.enums.ClassStatus;
import lk.lotusacademy.shared.enums.StudyMode;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "classes", schema = "curriculum_schema")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassEntity {

    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "course_id", nullable = false, length = 100)
    private String courseId;

    @Column(name = "lecturer_id", nullable = false)
    private UUID lecturerId;

    @Column(nullable = false, length = 255)
    private String name;

    @Builder.Default
    @Column(nullable = false)
    private Integer capacity = 15;

    @Enumerated(EnumType.STRING)
    @Column(name = "study_mode", nullable = false, length = 50)
    @Builder.Default
    private StudyMode studyMode = StudyMode.PHYSICAL;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private ClassStatus status = ClassStatus.SCHEDULED;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
