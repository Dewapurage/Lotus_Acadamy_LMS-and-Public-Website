package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lk.lotusacademy.shared.enums.StudyMode;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "timetable_sessions", schema = "academic_schema")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableSessionEntity {

    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "class_id", nullable = false, length = 100)
    private String classId;

    @Column(name = "lecturer_id", nullable = false)
    private UUID lecturerId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "session_date", nullable = false)
    private LocalDate sessionDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Builder.Default
    @Column(length = 50)
    private String timezone = "Asia/Colombo";

    @Enumerated(EnumType.STRING)
    @Column(name = "study_mode", length = 50)
    @Builder.Default
    private StudyMode studyMode = StudyMode.PHYSICAL;

    @Column(name = "room_or_link", nullable = false, length = 255)
    private String roomOrLink;

    @Builder.Default
    @Column(name = "is_cancelled")
    private Boolean isCancelled = false;

    @Column(name = "cancellation_reason", columnDefinition = "TEXT")
    private String cancellationReason;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
