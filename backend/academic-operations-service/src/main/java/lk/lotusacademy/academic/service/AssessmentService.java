package lk.lotusacademy.academic.service;

import lk.lotusacademy.academic.dto.AssignmentDto;
import lk.lotusacademy.academic.dto.AssignmentSubmissionDto;
import lk.lotusacademy.academic.dto.QuizAttemptDto;
import lk.lotusacademy.academic.dto.QuizDto;
import lk.lotusacademy.academic.entity.*;
import lk.lotusacademy.academic.repository.*;
import lk.lotusacademy.shared.enums.SubmissionStatus;
import lk.lotusacademy.shared.exception.BadRequestException;
import lk.lotusacademy.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssessmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final QuizRepository quizRepository;
    private final QuizAttemptRepository attemptRepository;
    private final GradeProgressRepository gradeProgressRepository;

    // --- ASSIGNMENTS ---
    @Transactional
    public AssignmentDto createAssignment(AssignmentDto dto) {
        String id = (dto.getId() != null && !dto.getId().isBlank())
                ? dto.getId()
                : "ASN-" + dto.getClassId() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        AssignmentEntity entity = AssignmentEntity.builder()
                .id(id)
                .classId(dto.getClassId())
                .title(dto.getTitle())
                .description(dto.getDescription())
                .deadline(dto.getDeadline())
                .maxScore(dto.getMaxScore() != null ? dto.getMaxScore() : 100)
                .build();

        return mapToAssignmentDto(assignmentRepository.save(entity));
    }

    @Transactional
    public AssignmentSubmissionDto submitAssignment(String assignmentId, UUID studentId, String submissionUrl) {
        AssignmentEntity assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found: " + assignmentId));

        SubmissionStatus status = Instant.now().isAfter(assignment.getDeadline())
                ? SubmissionStatus.LATE
                : SubmissionStatus.SUBMITTED;

        AssignmentSubmissionEntity submission = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId)
                .orElse(AssignmentSubmissionEntity.builder()
                        .assignmentId(assignmentId)
                        .studentId(studentId)
                        .build());

        submission.setSubmissionUrl(submissionUrl);
        submission.setStatus(status);

        return mapToSubmissionDto(submissionRepository.save(submission));
    }

    @Transactional
    public AssignmentSubmissionDto gradeSubmission(UUID submissionId, BigDecimal score, String feedback, UUID graderId) {
        AssignmentSubmissionEntity submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found: " + submissionId));

        submission.setScore(score);
        submission.setFeedback(feedback);
        submission.setGradedBy(graderId);
        submission.setGradedAt(Instant.now());
        submission.setStatus(SubmissionStatus.GRADED);

        return mapToSubmissionDto(submissionRepository.save(submission));
    }

    @Transactional(readOnly = true)
    public List<AssignmentDto> getAssignmentsByClass(String classId) {
        return assignmentRepository.findByClassIdOrderByDeadlineAsc(classId).stream()
                .map(this::mapToAssignmentDto)
                .collect(Collectors.toList());
    }

    // --- QUIZZES ---
    @Transactional
    public QuizDto createQuiz(QuizDto dto) {
        String id = (dto.getId() != null && !dto.getId().isBlank())
                ? dto.getId()
                : "QZ-" + dto.getCourseId() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        QuizEntity entity = QuizEntity.builder()
                .id(id)
                .courseId(dto.getCourseId())
                .classId(dto.getClassId())
                .title(dto.getTitle())
                .timeLimitMinutes(dto.getTimeLimitMinutes() != null ? dto.getTimeLimitMinutes() : 45)
                .passPercentage(dto.getPassPercentage() != null ? dto.getPassPercentage() : new BigDecimal("70.00"))
                .questionsJson(dto.getQuestionsJson() != null ? dto.getQuestionsJson() : "[]")
                .isPublished(dto.getIsPublished() != null ? dto.getIsPublished() : true)
                .build();

        return mapToQuizDto(quizRepository.save(entity));
    }

    @Transactional
    public QuizAttemptDto submitQuizAttempt(String quizId, UUID studentId, BigDecimal score, String answersJson) {
        QuizEntity quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found: " + quizId));

        boolean passed = score.compareTo(quiz.getPassPercentage()) >= 0;

        QuizAttemptEntity attempt = QuizAttemptEntity.builder()
                .quizId(quizId)
                .studentId(studentId)
                .score(score)
                .passed(passed)
                .answersJson(answersJson)
                .build();

        return mapToAttemptDto(attemptRepository.save(attempt));
    }

    @Transactional(readOnly = true)
    public List<QuizDto> getQuizzesByCourse(String courseId) {
        return quizRepository.findByCourseIdAndIsPublishedTrue(courseId).stream()
                .map(this::mapToQuizDto)
                .collect(Collectors.toList());
    }

    private AssignmentDto mapToAssignmentDto(AssignmentEntity entity) {
        return AssignmentDto.builder()
                .id(entity.getId())
                .classId(entity.getClassId())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .deadline(entity.getDeadline())
                .maxScore(entity.getMaxScore())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    private AssignmentSubmissionDto mapToSubmissionDto(AssignmentSubmissionEntity entity) {
        return AssignmentSubmissionDto.builder()
                .id(entity.getId())
                .assignmentId(entity.getAssignmentId())
                .studentId(entity.getStudentId())
                .submissionUrl(entity.getSubmissionUrl())
                .submittedAt(entity.getSubmittedAt())
                .score(entity.getScore())
                .feedback(entity.getFeedback())
                .gradedBy(entity.getGradedBy())
                .gradedAt(entity.getGradedAt())
                .status(entity.getStatus())
                .build();
    }

    private QuizDto mapToQuizDto(QuizEntity entity) {
        return QuizDto.builder()
                .id(entity.getId())
                .courseId(entity.getCourseId())
                .classId(entity.getClassId())
                .title(entity.getTitle())
                .timeLimitMinutes(entity.getTimeLimitMinutes())
                .passPercentage(entity.getPassPercentage())
                .questionsJson(entity.getQuestionsJson())
                .isPublished(entity.getIsPublished())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    private QuizAttemptDto mapToAttemptDto(QuizAttemptEntity entity) {
        return QuizAttemptDto.builder()
                .id(entity.getId())
                .quizId(entity.getQuizId())
                .studentId(entity.getStudentId())
                .score(entity.getScore())
                .passed(entity.getPassed())
                .answersJson(entity.getAnswersJson())
                .completedAt(entity.getCompletedAt())
                .build();
    }
}
