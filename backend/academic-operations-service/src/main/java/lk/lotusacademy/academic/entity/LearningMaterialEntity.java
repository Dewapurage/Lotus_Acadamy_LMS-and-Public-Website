package lk.lotusacademy.academic.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "learning_materials", schema = "academic_schema")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningMaterialEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "course_id", nullable = false, length = 100)
    private String courseId;

    @Column(name = "class_id", length = 100)
    private String classId;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "material_type", nullable = false, length = 50)
    private String materialType; // PDF, AUDIO, VIDEO, DOCUMENT, ARCHIVE

    @Column(name = "file_url", nullable = false, columnDefinition = "TEXT")
    private String fileUrl;

    @Builder.Default
    @Column(name = "file_size_bytes")
    private Long fileSizeBytes = 0L;

    @Column(name = "uploaded_by")
    private UUID uploadedBy;

    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private Instant uploadedAt;

    @Builder.Default
    @Column(name = "is_archived")
    private Boolean isArchived = false;
}
