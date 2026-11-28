package lk.lotusacademy.academic.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.academic.dto.AssignmentDto;
import lk.lotusacademy.academic.dto.AssignmentSubmissionDto;
import lk.lotusacademy.academic.dto.QuizAttemptDto;
import lk.lotusacademy.academic.dto.QuizDto;
import lk.lotusacademy.academic.service.AssessmentService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/assessments")
@RequiredArgsConstructor
public class AssessmentController {

    private final AssessmentService assessmentService;

    // --- ASSIGNMENTS ---
    @PostMapping("/assignments")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<AssignmentDto>> createAssignment(@Valid @RequestBody AssignmentDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Assignment created successfully",
                assessmentService.createAssignment(dto)));
    }

    @GetMapping("/assignments/class/{classId}")
    public ResponseEntity<ApiResponse<List<AssignmentDto>>> getAssignmentsByClass(@PathVariable String classId) {
        return ResponseEntity.ok(ApiResponse.success("Class assignments retrieved",
                assessmentService.getAssignmentsByClass(classId)));
    }

    @PostMapping("/assignments/{assignmentId}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<AssignmentSubmissionDto>> submitAssignment(
            @PathVariable String assignmentId,
            @RequestParam UUID studentId,
            @RequestParam String submissionUrl) {
        return ResponseEntity.ok(ApiResponse.success("Assignment submitted",
                assessmentService.submitAssignment(assignmentId, studentId, submissionUrl)));
    }

    @PatchMapping("/assignments/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<AssignmentSubmissionDto>> gradeSubmission(
            @PathVariable UUID submissionId,
            @RequestParam BigDecimal score,
            @RequestParam String feedback,
            @RequestParam UUID graderId) {
        return ResponseEntity.ok(ApiResponse.success("Assignment submission graded",
                assessmentService.gradeSubmission(submissionId, score, feedback, graderId)));
    }

    // --- QUIZZES ---
    @PostMapping("/quizzes")
    @PreAuthorize("hasAnyRole('LECTURER', 'ADMIN')")
    public ResponseEntity<ApiResponse<QuizDto>> createQuiz(@Valid @RequestBody QuizDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Quiz created successfully",
                assessmentService.createQuiz(dto)));
    }

    @GetMapping("/quizzes/course/{courseId}")
    public ResponseEntity<ApiResponse<List<QuizDto>>> getQuizzesByCourse(@PathVariable String courseId) {
        return ResponseEntity.ok(ApiResponse.success("Course quizzes retrieved",
                assessmentService.getQuizzesByCourse(courseId)));
    }

    @PostMapping("/quizzes/{quizId}/attempt")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<QuizAttemptDto>> submitQuizAttempt(
            @PathVariable String quizId,
            @RequestParam UUID studentId,
            @RequestParam BigDecimal score,
            @RequestParam(required = false) String answersJson) {
        return ResponseEntity.ok(ApiResponse.success("Quiz attempt evaluated",
                assessmentService.submitQuizAttempt(quizId, studentId, score, answersJson)));
    }
}
