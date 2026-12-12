package com.jsp.ecommerce.controller.api;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.jsp.ecommerce.dto.ApiResponse;
import com.jsp.ecommerce.dto.ProductRequest;
import com.jsp.ecommerce.dto.RegisterRequest;
import com.jsp.ecommerce.dto.ResendOtpRequest;
import com.jsp.ecommerce.dto.Status;
import com.jsp.ecommerce.dto.VerifyOtpRequest;
import com.jsp.ecommerce.entity.Merchant;
import com.jsp.ecommerce.entity.OrderItem;
import com.jsp.ecommerce.entity.Product;
import com.jsp.ecommerce.helper.AES;
import com.jsp.ecommerce.helper.CloudinaryHelper;
import com.jsp.ecommerce.helper.OtpService;
import com.jsp.ecommerce.repository.MerchantRepository;
import com.jsp.ecommerce.repository.OrderItemRepository;
import com.jsp.ecommerce.repository.ProductRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/merchant")
@Tag(name = "Merchant", description = "Merchant management APIs — registration, product CRUD, and profile management")
public class MerchantRestController {

    private static final String PASSWORD_REGEX = "^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$";

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CloudinaryHelper cloudinaryHelper;

    @Autowired
    private OtpService otpService;

    @Autowired
    private RegistrationOtpHelper registrationOtpHelper;

    @PostMapping("/register")
    @Operation(summary = "Register a new merchant", description = "Create a new merchant account directly")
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

        Merchant merchant = createMerchant(request);
        Map<String, Object> data = Map.of("id", merchant.getId(), "name", merchant.getName(), "email", merchant.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Merchant registered successfully", data));
    }

    @PostMapping("/register/send-otp")
    @Operation(summary = "Send OTP for merchant registration", description = "Validate details and send OTP to merchant email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(@Valid @RequestBody RegisterRequest request) {
        return registrationOtpHelper.sendOtp("MERCHANT", request);
    }

    @PostMapping("/register/resend-otp")
    @Operation(summary = "Resend OTP for merchant registration", description = "Resend a fresh 6-digit OTP to a pending merchant registration email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        return registrationOtpHelper.resendOtp("MERCHANT", request);
    }

    @PostMapping("/register/verify-otp")
    @Operation(summary = "Verify OTP and complete merchant registration", description = "Verify the OTP sent to email and create the merchant account")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(@Valid @RequestBody VerifyOtpRequest payload) {
        return registrationOtpHelper.verifyOtp("MERCHANT", payload, verified -> {
            Merchant merchant = createMerchant(verified.name(), verified.email(), verified.encryptedPassword());
            return Map.of("id", merchant.getId(), "name", merchant.getName(), "email", merchant.getEmail());
        });
    }

    private Merchant createMerchant(RegisterRequest request) {
        return createMerchant(
                request.getName().trim(),
                otpService.normalizeEmail(request.getEmail()),
                AES.encrypt(request.getPassword()));
    }

    private Merchant createMerchant(String name, String email, String encryptedPassword) {
        Merchant merchant = new Merchant();
        merchant.setName(name);
        merchant.setEmail(email);
        merchant.setPassword(encryptedPassword);
        return merchantRepository.save(merchant);
    }

    @GetMapping("/{merchantId}/products")
    @Operation(summary = "Get merchant's products", description = "Retrieve all products belonging to a merchant")
    public ResponseEntity<ApiResponse<List<Product>>> getMerchantProducts(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId) {
        if (!merchantRepository.existsById(merchantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Merchant not found"));
        }
        List<Product> products = productRepository.findByMerchant_id(merchantId);
        return ResponseEntity.ok(ApiResponse.success("Products fetched", products));
    }

    @GetMapping("/{merchantId}/products/{productId}")
    @Operation(summary = "Get single merchant product", description = "Retrieve a single product belonging to a merchant")
    public ResponseEntity<ApiResponse<Product>> getMerchantProduct(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @Parameter(description = "Product ID") @PathVariable Long productId) {
        Optional<Product> optional = productRepository.findById(productId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        if (product.getMerchant() == null || !product.getMerchant().getId().equals(merchantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Product does not belong to this merchant"));
        }
        return ResponseEntity.ok(ApiResponse.success("Product fetched", product));
    }

    @PostMapping("/{merchantId}/products")
    @Operation(summary = "Add a product", description = "Add a new product under a merchant (JSON)")
    public ResponseEntity<ApiResponse<Product>> addProduct(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @Valid @RequestBody ProductRequest request) {
        Optional<Merchant> optional = merchantRepository.findById(merchantId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Merchant not found"));
        }

        String validationError = validateProductInput(
                request.getName(), request.getDescription(), request.getPrice(), request.getStock(), request.getCategory(), false);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(validationError));
        }

        Product product = new Product();
        applyProductFields(product, request.getName(), request.getDescription(), request.getPrice(), request.getStock(), request.getCategory());
        String rawUrl = request.getImageUrl() != null ? request.getImageUrl().trim() : "";
        product.setImageUrl(!rawUrl.isBlank() ? rawUrl : "https://via.placeholder.com/400x300?text=Product");
        product.setMerchant(optional.get());
        product = productRepository.save(product);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product added successfully", product));
    }

    @PostMapping(value = "/{merchantId}/products/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Add a product with image upload", description = "Add a new product with an uploaded image file or imageUrl")
    public ResponseEntity<ApiResponse<Product>> addProductMultipart(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @RequestParam String name,
            @RequestParam String description,
            @RequestParam double price,
            @RequestParam int stock,
            @RequestParam String category,
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) String imageUrl) {
        Optional<Merchant> optional = merchantRepository.findById(merchantId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Merchant not found"));
        }

        String validationError = validateProductInput(name, description, price, stock, category, false);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(validationError));
        }

        String resolvedUrl = resolveProductImage(image, imageUrl);
        if (resolvedUrl == null) {
            String msg = (image != null && !image.isEmpty())
                    ? "Image upload failed. Please try again or provide an image URL."
                    : "Product image is required (either upload an image or provide an image URL)";
            return ResponseEntity.badRequest().body(ApiResponse.error(msg));
        }

        Product product = new Product();
        applyProductFields(product, name, description, price, stock, category);
        product.setImageUrl(resolvedUrl);
        product.setMerchant(optional.get());
        product = productRepository.save(product);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product added successfully", product));
    }

    @PutMapping("/{merchantId}/products/{productId}")
    @Operation(summary = "Update a product", description = "Update an existing product belonging to a merchant")
    public ResponseEntity<ApiResponse<Product>> updateProduct(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @Valid @RequestBody ProductRequest request) {
        Optional<Product> optional = productRepository.findById(productId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        if (product.getMerchant() == null || !product.getMerchant().getId().equals(merchantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Product does not belong to this merchant"));
        }

        String validationError = validateProductInput(
                request.getName(), request.getDescription(), request.getPrice(), request.getStock(), request.getCategory(), true);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(validationError));
        }

        applyProductFields(product, request.getName(), request.getDescription(), request.getPrice(), request.getStock(), request.getCategory());
        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            product.setImageUrl(request.getImageUrl().trim());
        }
        product = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", product));
    }

    @PutMapping(value = "/{merchantId}/products/{productId}/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Update a product with image upload", description = "Update an existing product with optional new image upload")
    public ResponseEntity<ApiResponse<Product>> updateProductMultipart(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @Parameter(description = "Product ID") @PathVariable Long productId,
            @RequestParam String name,
            @RequestParam String description,
            @RequestParam double price,
            @RequestParam int stock,
            @RequestParam String category,
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) String imageUrl) {
        Optional<Product> optional = productRepository.findById(productId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        if (product.getMerchant() == null || !product.getMerchant().getId().equals(merchantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Product does not belong to this merchant"));
        }

        String validationError = validateProductInput(name, description, price, stock, category, true);
        if (validationError != null) {
            return ResponseEntity.badRequest().body(ApiResponse.error(validationError));
        }

        if (image != null && !image.isEmpty()) {
            String uploaded = cloudinaryHelper.saveImage(image);
            if (uploaded == null || uploaded.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Image upload failed. Please try again or provide an image URL."));
            }
            product.setImageUrl(uploaded);
        } else if (imageUrl != null && !imageUrl.isBlank()) {
            product.setImageUrl(imageUrl.trim());
        }

        applyProductFields(product, name, description, price, stock, category);
        product = productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", product));
    }

    @DeleteMapping("/{merchantId}/products/{productId}")
    @Transactional
    @Operation(summary = "Delete a product", description = "Delete a product belonging to a merchant")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @Parameter(description = "Product ID") @PathVariable Long productId) {
        Optional<Product> optional = productRepository.findById(productId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }
        Product product = optional.get();
        if (product.getMerchant() == null || !product.getMerchant().getId().equals(merchantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Product does not belong to this merchant"));
        }

        List<OrderItem> linkedItems = orderItemRepository.findByProductId(productId);
        boolean hasCompletedOrders = linkedItems.stream().anyMatch(item -> item.getOrders() != null);
        if (hasCompletedOrders) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Cannot delete product because it is part of existing customer orders. You can set its stock to 0 instead."));
        }
        if (!linkedItems.isEmpty()) {
            orderItemRepository.deleteAll(linkedItems);
        }

        productRepository.deleteById(productId);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully"));
    }

    private String validateProductInput(
            String name, String description, double price, int stock, String category, boolean isUpdate) {
        String trimmedName = name == null ? "" : name.trim();
        if (trimmedName.length() < 3 || trimmedName.length() > 50) {
            return "Product name must be between 3 and 50 characters";
        }
        String trimmedDesc = description == null ? "" : description.trim();
        if (trimmedDesc.length() < 15 || trimmedDesc.length() > 255) {
            return "Description must be between 15 and 255 characters";
        }
        if (price < 1 || price > 100000) {
            return "Price must be between ₹1 and ₹1,00,000";
        }
        int minStock = isUpdate ? 0 : 1;
        if (stock < minStock || stock > 100) {
            return "Stock must be between " + minStock + " and 100";
        }
        if (category == null || category.trim().isEmpty()) {
            return "Category is required";
        }
        return null;
    }

    private String resolveProductImage(MultipartFile image, String imageUrl) {
        if (image != null && !image.isEmpty()) {
            String uploaded = cloudinaryHelper.saveImage(image);
            if (uploaded != null && !uploaded.isBlank()) {
                return uploaded;
            }
            if (imageUrl != null && !imageUrl.isBlank()) {
                return imageUrl.trim();
            }
            return null;
        }
        return (imageUrl != null && !imageUrl.isBlank()) ? imageUrl.trim() : null;
    }

    private void applyProductFields(
            Product product, String name, String description, double price, int stock, String category) {
        product.setName(name.trim());
        product.setDescription(description.trim());
        product.setPrice(price);
        product.setStock(stock);
        product.setCategory(category.trim());
        product.setStatus(Status.PENDING);
        product.setReason(null);
    }

    @GetMapping("/{merchantId}/profile")
    @Operation(summary = "Get merchant profile", description = "Retrieve merchant profile details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId) {
        Optional<Merchant> optional = merchantRepository.findById(merchantId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Merchant not found"));
        }
        Merchant merchant = optional.get();
        Map<String, Object> data = new HashMap<>();
        data.put("id", merchant.getId());
        data.put("name", merchant.getName());
        data.put("email", merchant.getEmail());
        data.put("createdTime", merchant.getCreatedTime());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", data));
    }

    @PutMapping("/{merchantId}/profile")
    @Operation(summary = "Update merchant profile", description = "Update merchant name and optional password")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfile(
            @Parameter(description = "Merchant ID") @PathVariable Long merchantId,
            @RequestBody Map<String, String> request) {
        Optional<Merchant> optional = merchantRepository.findById(merchantId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Merchant not found"));
        }
        Merchant merchant = optional.get();
        if (request.containsKey("name") && request.get("name") != null && !request.get("name").isBlank()) {
            merchant.setName(request.get("name"));
        }
        if (request.containsKey("password") && request.get("password") != null && !request.get("password").isBlank()) {
            String pw = request.get("password");
            if (!pw.matches(PASSWORD_REGEX)) {
                return ResponseEntity.badRequest().body(ApiResponse.error(
                        "Password must be at least 8 characters with uppercase, lowercase, number, and special character"));
            }
            merchant.setPassword(AES.encrypt(pw));
        }
        merchant = merchantRepository.save(merchant);

        Map<String, Object> data = new HashMap<>();
        data.put("id", merchant.getId());
        data.put("name", merchant.getName());
        data.put("email", merchant.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", data));
    }
}
