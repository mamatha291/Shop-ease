package com.jsp.ecommerce.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "OTP verification request payload")
public class VerifyOtpRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Check email format")
    @Schema(description = "Registered email address", example = "merchant@example.com")
    private String email;

    @NotBlank(message = "OTP is required")
    @Pattern(regexp = "^\\d{6}$", message = "Invalid OTP format. Please enter a 6-digit numeric OTP.")
    @Schema(description = "6-digit verification OTP", example = "123456")
    private String otp;

    public void setEmail(String email) {
        this.email = email == null ? null : email.trim().toLowerCase();
    }

    public void setOtp(String otp) {
        this.otp = otp == null ? null : otp.trim();
    }
}
