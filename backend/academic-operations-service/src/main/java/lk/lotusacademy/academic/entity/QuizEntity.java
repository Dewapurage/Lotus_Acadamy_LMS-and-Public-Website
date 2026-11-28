package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "quizzes", schema = "academic_schema")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizEntity {

    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "course_id", nullable = false, length = 100)
    private String courseId;

    @Column(name = "class_id", length = 100)
    private String classId;

    @Column(nullable = false, length = 255)
    private String title;

    @Builder.Default
    @Column(name = "time_limit_minutes", nullable = false)
    private Integer timeLimitMinutes = 45;

    @Builder.Default
    @Column(name = "pass_percentage", precision = 5, scale = 2, nullable = false)
    private BigDecimal passPercentage = new BigDecimal("70.00");

    @Column(name = "questions_json", columnDefinition = "TEXT")
    private String questionsJson;

    @Builder.Default
    @Column(name = "is_published")
    private Boolean isPublished = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
