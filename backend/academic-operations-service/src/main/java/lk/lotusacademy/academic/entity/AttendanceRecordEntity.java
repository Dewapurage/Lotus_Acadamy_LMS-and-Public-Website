package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lk.lotusacademy.shared.enums.AttendanceStatus;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "attendance_records", schema = "academic_schema",
       uniqueConstraints = @UniqueConstraint(columnNames = {"session_id", "student_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceRecordEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "session_id", nullable = false, length = 100)
    private String sessionId;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private AttendanceStatus status = AttendanceStatus.PRESENT;

    @CreationTimestamp
    @Column(name = "marked_at", updatable = false)
    private Instant markedAt;

    @Column(name = "marked_by")
    private UUID markedBy;

    @Column(name = "correction_notes", columnDefinition = "TEXT")
    private String correctionNotes;
}
