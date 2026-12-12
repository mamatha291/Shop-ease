package com.jsp.ecommerce.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Registration request payload")
public class RegisterRequest {

    @Size(min = 5, max = 15, message = "Name should be 5~15 characters")
    @Schema(description = "Full name", example = "John Doe")
    private String name;

    @NotEmpty(message = "Email is required")
    @Email(message = "Check email format")
    @Schema(description = "Email address", example = "john@example.com")
    private String email;

    @Pattern(regexp = "^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$",
            message = "Password should contain at least 8 characters, one uppercase, one lowercase, one number and one special character")
    @Schema(description = "Password", example = "Password@123")
    private String password;

    @Pattern(regexp = "^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$",
            message = "Passwords must match and meet complexity requirements")
    @Schema(description = "Confirm password", example = "Password@123")
    private String confirmPassword;

    public void setName(String name) {
        this.name = name == null ? null : name.trim();
    }

    public void setEmail(String email) {
        this.email = email == null ? null : email.trim().toLowerCase();
    }
}
