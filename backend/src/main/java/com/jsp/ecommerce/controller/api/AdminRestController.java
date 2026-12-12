package com.jsp.ecommerce.controller.api;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.ecommerce.dto.ApiResponse;
import com.jsp.ecommerce.dto.OrderStatus;
import com.jsp.ecommerce.dto.RegisterRequest;
import com.jsp.ecommerce.dto.ResendOtpRequest;
import com.jsp.ecommerce.dto.Status;
import com.jsp.ecommerce.dto.VerifyOtpRequest;
import com.jsp.ecommerce.entity.Admin;
import com.jsp.ecommerce.entity.Orders;
import com.jsp.ecommerce.entity.Product;
import com.jsp.ecommerce.helper.AES;
import com.jsp.ecommerce.helper.OtpService;
import com.jsp.ecommerce.repository.AdminRepository;
import com.jsp.ecommerce.repository.CustomerRepository;
import com.jsp.ecommerce.repository.MerchantRepository;
import com.jsp.ecommerce.repository.OrderRepository;
import com.jsp.ecommerce.repository.ProductRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin", description = "Admin management APIs — registration, product approval, order management, and dashboard overview")
public class AdminRestController {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OtpService otpService;

    @Autowired
    private RegistrationOtpHelper registrationOtpHelper;

    @PostMapping("/register")
    @Operation(summary = "Register a new admin", description = "Create a new admin account directly")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(@Valid @RequestBody RegisterRequest request) {
        otpService.normalizeRequest(request);
        if (otpService.emailExists(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already exists"));
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Passwords do not match"));
        }

        Admin admin = createAdmin(request);
        Map<String, Object> data = Map.of("id", admin.getId(), "name", admin.getName(), "email", admin.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Admin registered successfully", data));
    }

    @PostMapping("/register/send-otp")
    @Operation(summary = "Send OTP for admin registration", description = "Validate details and send OTP to admin email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(@Valid @RequestBody RegisterRequest request) {
        return registrationOtpHelper.sendOtp("ADMIN", request);
    }

    @PostMapping("/register/resend-otp")
    @Operation(summary = "Resend OTP for admin registration", description = "Resend a fresh 6-digit OTP to a pending admin registration email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        return registrationOtpHelper.resendOtp("ADMIN", request);
    }

    @PostMapping("/register/verify-otp")
    @Operation(summary = "Verify OTP and complete admin registration", description = "Verify the OTP sent to email and create the admin account")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(@Valid @RequestBody VerifyOtpRequest payload) {
        return registrationOtpHelper.verifyOtp("ADMIN", payload, verified -> {
            Admin admin = createAdmin(verified.name(), verified.email(), verified.encryptedPassword());
            return Map.of("id", admin.getId(), "name", admin.getName(), "email", admin.getEmail());
        });
    }

    private Admin createAdmin(RegisterRequest request) {
        return createAdmin(
                request.getName().trim(),
                otpService.normalizeEmail(request.getEmail()),
                AES.encrypt(request.getPassword()));
    }

    private Admin createAdmin(String name, String email, String encryptedPassword) {
        Admin admin = new Admin();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(encryptedPassword);
        return adminRepository.save(admin);
    }

    @GetMapping("/products")
    @Operation(summary = "Get all products", description = "Retrieve all products for admin review (all statuses)")
    public ResponseEntity<ApiResponse<List<Product>>> getAllProducts() {
        List<Product> products = productRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Products fetched successfully", products));
    }

    @PutMapping("/products/{id}/approve")
    @Operation(summary = "Approve a product", description = "Approve a pending product by its ID")
    public ResponseEntity<ApiResponse<Product>> approveProduct(
            @Parameter(description = "Product ID") @PathVariable Long id) {
        Optional<Product> optional = productRepository.findById(id);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        product.setStatus(Status.APPROVED);
        product = productRepository.save(product);
        return ResponseEntity.ok(ApiResponse.success("Product approved", product));
    }

    @PutMapping("/products/{id}/reject")
    @Operation(summary = "Reject a product", description = "Reject a product with a reason")
    public ResponseEntity<ApiResponse<Product>> rejectProduct(
            @Parameter(description = "Product ID") @PathVariable Long id,
            @Parameter(description = "Rejection reason") @RequestParam String reason) {
        Optional<Product> optional = productRepository.findById(id);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        product.setStatus(Status.REJECTED);
        product.setReason(reason);
        product = productRepository.save(product);
        return ResponseEntity.ok(ApiResponse.success("Product rejected", product));
    }

    @GetMapping("/orders")
    @Operation(summary = "Get all orders", description = "Retrieve all orders for admin management")
    public ResponseEntity<ApiResponse<List<Orders>>> getAllOrders() {
        List<Orders> orders = orderRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Orders fetched successfully", orders));
    }

    @PutMapping("/orders/{orderId}/status")
    @Operation(summary = "Update order status", description = "Update the status of an order (PLACED, PROCESSING, SHIPPED, DELIVERED, CANCELLED)")
    public ResponseEntity<ApiResponse<Orders>> updateOrderStatus(
            @Parameter(description = "Order ID") @PathVariable Long orderId,
            @Parameter(description = "New status") @RequestParam String status) {
        Optional<Orders> optional = orderRepository.findById(orderId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Order not found"));
        }
        Orders order = optional.get();
        try {
            order.setOrderStatus(OrderStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Invalid status. Valid values: PLACED, PROCESSING, SHIPPED, DELIVERED, CANCELLED"));
        }
        order = orderRepository.save(order);
        return ResponseEntity.ok(ApiResponse.success("Order status updated", order));
    }

    @GetMapping("/overview")
    @Operation(summary = "Dashboard overview", description = "Get admin dashboard overview with counts of orders, merchants, customers, products, and delivered revenue")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview() {
        List<Orders> allOrders = orderRepository.findAll();
        double totalRevenue = allOrders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .mapToDouble(Orders::getTotalAmount)
                .sum();

        Map<String, Object> overview = new HashMap<>();
        overview.put("totalOrders", allOrders.size());
        overview.put("totalMerchants", merchantRepository.count());
        overview.put("totalCustomers", customerRepository.count());
        overview.put("totalProducts", productRepository.count());
        overview.put("totalAdmins", adminRepository.count());
        overview.put("totalRevenue", totalRevenue);
        return ResponseEntity.ok(ApiResponse.success("Overview fetched", overview));
    }
}
