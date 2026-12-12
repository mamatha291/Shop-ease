package com.jsp.ecommerce.controller.api;

import java.util.Map;
import java.util.function.Function;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

import com.jsp.ecommerce.dto.ApiResponse;
import com.jsp.ecommerce.dto.RegisterRequest;
import com.jsp.ecommerce.dto.ResendOtpRequest;
import com.jsp.ecommerce.dto.VerifyOtpRequest;
import com.jsp.ecommerce.helper.OtpService;

@Component
class RegistrationOtpHelper {

    @Autowired
    private OtpService otpService;

    ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(String role, RegisterRequest request) {
        otpService.normalizeRequest(request);
        if (otpService.emailExists(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already exists"));
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Passwords do not match"));
        }

        boolean sent = otpService.sendAndStoreOtp(role, request);
        if (!sent) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to send OTP to email. Please check mail configuration or try again."));
        }

        return ResponseEntity.ok(ApiResponse.success("OTP sent successfully to " + request.getEmail(),
                Map.of("email", request.getEmail())));
    }

    ResponseEntity<ApiResponse<Map<String, Object>>> resendOtp(String role, ResendOtpRequest request) {
        String email = otpService.normalizeEmail(request.getEmail());
        if (otpService.emailExists(email)) {
            otpService.remove(role, email);
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already exists. Please login."));
        }

        Boolean sent = otpService.resendStoredOtp(role, email);
        if (sent == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("No pending registration found for this email. Please register again."));
        }
        if (!sent) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to resend OTP to email. Please try again."));
        }

        return ResponseEntity.ok(ApiResponse.success("New OTP sent successfully to " + email,
                Map.of("email", email)));
    }

    ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(
            String role,
            VerifyOtpRequest payload,
            Function<OtpService.VerifiedRegistration, Map<String, Object>> accountCreator) {
        OtpService.OtpVerificationResult result = otpService.verifyPendingOtp(role, payload);
        switch (result.status()) {
            case INVALID_FORMAT:
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Invalid OTP format. Please enter a 6-digit numeric OTP."));
            case NOT_FOUND_OR_EXPIRED:
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("OTP expired or not found. Please register again."));
            case MISMATCH:
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("OTP mismatch. Please check and try again."));
            case VALID:
                break;
        }

        OtpService.VerifiedRegistration verified = result.registration();
        if (otpService.emailExists(verified.email())) {
            otpService.remove(role, verified.email());
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already exists"));
        }

        Map<String, Object> data = accountCreator.apply(verified);
        otpService.remove(role, verified.email());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account created successfully", data));
    }
}
