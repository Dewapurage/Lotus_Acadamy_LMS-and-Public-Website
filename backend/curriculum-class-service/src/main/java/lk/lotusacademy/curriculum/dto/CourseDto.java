package lk.lotusacademy.curriculum.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseDto {
    @NotBlank
    private String id;
    @NotBlank
    private String languageId;
    @NotBlank
    private String name;
    @NotBlank
    private String level;
    private String description;
    private Integer durationWeeks;
    private BigDecimal feeAmount;
    private String syllabus;
    private String prerequisites;
    private String thumbnailUrl;
    private Boolean isActive;
    private Instant createdAt;
}
