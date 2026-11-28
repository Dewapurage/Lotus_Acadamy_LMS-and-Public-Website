package lk.lotusacademy.identity.controller;

import jakarta.validation.Valid;
import lk.lotusacademy.identity.dto.AuthRequestDto;
import lk.lotusacademy.identity.dto.AuthResponseDto;
import lk.lotusacademy.identity.dto.RegisterRequestDto;
import lk.lotusacademy.identity.dto.UserResponseDto;
import lk.lotusacademy.identity.service.AuthService;
import lk.lotusacademy.shared.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponseDto>> register(@Valid @RequestBody RegisterRequestDto request) {
        UserResponseDto user = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("User registered successfully", user));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponseDto>> login(@Valid @RequestBody AuthRequestDto request) {
        AuthResponseDto response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }
}
