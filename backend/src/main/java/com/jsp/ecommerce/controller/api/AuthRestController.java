package com.jsp.ecommerce.controller.api;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.ecommerce.dto.ApiResponse;
import com.jsp.ecommerce.dto.LoginRequest;
import com.jsp.ecommerce.entity.Admin;
import com.jsp.ecommerce.entity.Customer;
import com.jsp.ecommerce.entity.Merchant;
import com.jsp.ecommerce.helper.AES;
import com.jsp.ecommerce.repository.AdminRepository;
import com.jsp.ecommerce.repository.CustomerRepository;
import com.jsp.ecommerce.repository.MerchantRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Login and logout APIs")
public class AuthRestController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private MerchantRepository merchantRepository;

    @PostMapping("/login")
    @Operation(summary = "User login", description = "Authenticate a user (admin, merchant, or customer) and return user details with role")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String password = request.getPassword();

        // Check Admin
        Admin admin = adminRepository.findByEmail(email);
        if (admin != null && AES.decrypt(admin.getPassword()).equals(password)) {
            Map<String, Object> data = new HashMap<>();
            data.put("role", "ADMIN");
            data.put("id", admin.getId());
            data.put("name", admin.getName());
            data.put("email", admin.getEmail());
            return ResponseEntity.ok(ApiResponse.success("Login successful", data));
        }

        // Check Merchant
        Merchant merchant = merchantRepository.findByEmail(email);
        if (merchant != null && AES.decrypt(merchant.getPassword()).equals(password)) {
            Map<String, Object> data = new HashMap<>();
            data.put("role", "MERCHANT");
            data.put("id", merchant.getId());
            data.put("name", merchant.getName());
            data.put("email", merchant.getEmail());
            return ResponseEntity.ok(ApiResponse.success("Login successful", data));
        }

        // Check Customer
        Customer customer = customerRepository.findByEmail(email);
        if (customer != null && AES.decrypt(customer.getPassword()).equals(password)) {
            Map<String, Object> data = new HashMap<>();
            data.put("role", "CUSTOMER");
            data.put("id", customer.getId());
            data.put("name", customer.getName());
            data.put("email", customer.getEmail());
            return ResponseEntity.ok(ApiResponse.success("Login successful", data));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Invalid email or password"));
    }
}
