package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "grade_progress", schema = "academic_schema",
       uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "class_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GradeProgressEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "class_id", nullable = false, length = 100)
    private String classId;

    @Builder.Default
    @Column(name = "listening_score", precision = 5, scale = 2)
    private BigDecimal listeningScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "reading_score", precision = 5, scale = 2)
    private BigDecimal readingScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "speaking_score", precision = 5, scale = 2)
    private BigDecimal speakingScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "writing_score", precision = 5, scale = 2)
    private BigDecimal writingScore = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "overall_band", length = 20)
    private String overallBand = "A1";

    @Builder.Default
    @Column(name = "attendance_percentage", precision = 5, scale = 2)
    private BigDecimal attendancePercentage = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "lessons_completed")
    private Integer lessonsCompleted = 0;

    @Builder.Default
    @Column(name = "total_lessons")
    private Integer totalLessons = 0;

    @UpdateTimestamp
    @Column(name = "last_updated")
    private Instant lastUpdated;
}
