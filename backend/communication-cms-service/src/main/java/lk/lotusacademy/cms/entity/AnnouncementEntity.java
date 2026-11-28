package lk.lotusacademy.cms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "announcements", schema = "cms_schema")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnnouncementEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Builder.Default
    @Column(length = 50)
    private String category = "ACADEMIC";

    @Builder.Default
    @Column(length = 50)
    private String priority = "NORMAL";

    @Column(name = "author_id")
    private UUID authorId;

    @Builder.Default
    @Column(name = "target_role", length = 50)
    private String targetRole = "ALL";

    @CreationTimestamp
    @Column(name = "published_at", updatable = false)
    private Instant publishedAt;
}
