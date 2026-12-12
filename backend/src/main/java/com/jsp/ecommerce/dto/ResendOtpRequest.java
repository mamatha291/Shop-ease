package com.jsp.ecommerce.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Resend OTP request payload")
public class ResendOtpRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Check email format")
    @Schema(description = "Registered email address", example = "merchant@example.com")
    private String email;

    public void setEmail(String email) {
        this.email = email == null ? null : email.trim().toLowerCase();
    }
}
