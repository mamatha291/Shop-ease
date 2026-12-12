package com.jsp.ecommerce.controller.api;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.jsp.ecommerce.dto.PaymentStatus;
import com.jsp.ecommerce.dto.RegisterRequest;
import com.jsp.ecommerce.dto.ResendOtpRequest;
import com.jsp.ecommerce.dto.Status;
import com.jsp.ecommerce.dto.VerifyOtpRequest;
import com.jsp.ecommerce.entity.Cart;
import com.jsp.ecommerce.entity.Customer;
import com.jsp.ecommerce.entity.OrderItem;
import com.jsp.ecommerce.entity.Orders;
import com.jsp.ecommerce.entity.Payment;
import com.jsp.ecommerce.entity.Product;
import com.jsp.ecommerce.helper.AES;
import com.jsp.ecommerce.helper.OtpService;
import com.jsp.ecommerce.helper.RazorPayHelper;
import com.jsp.ecommerce.repository.CartRepository;
import com.jsp.ecommerce.repository.CustomerRepository;
import com.jsp.ecommerce.repository.OrderItemRepository;
import com.jsp.ecommerce.repository.OrderRepository;
import com.jsp.ecommerce.repository.PaymentRepsoitory;
import com.jsp.ecommerce.repository.ProductRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/customer")
@Tag(name = "Customer", description = "Customer APIs — registration, browsing products, cart, checkout, orders, profile, and order tracking")
public class CustomerRestController {

    private static final String PASSWORD_REGEX = "^.*(?=.{8,})(?=..*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=]).*$";

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepsoitory paymentRepository;

    @Autowired
    private RazorPayHelper payHelper;

    @Autowired
    private OtpService otpService;

    @Autowired
    private RegistrationOtpHelper registrationOtpHelper;

    @Value("${razorpay.key.id:}")
    private String razorpayKey;

    // ==================== Registration ====================

    @PostMapping("/register")
    @Operation(summary = "Register a new customer", description = "Create a new customer account directly")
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

        Customer customer = createCustomer(request);
        Map<String, Object> data = Map.of("id", customer.getId(), "name", customer.getName(), "email", customer.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Customer registered successfully", data));
    }

    @PostMapping("/register/send-otp")
    @Operation(summary = "Send OTP for customer registration", description = "Validate details and send OTP to customer email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendOtp(@Valid @RequestBody RegisterRequest request) {
        return registrationOtpHelper.sendOtp("CUSTOMER", request);
    }

    @PostMapping("/register/resend-otp")
    @Operation(summary = "Resend OTP for customer registration", description = "Resend a fresh 6-digit OTP to a pending customer registration email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        return registrationOtpHelper.resendOtp("CUSTOMER", request);
    }

    @PostMapping("/register/verify-otp")
    @Operation(summary = "Verify OTP and complete customer registration", description = "Verify the OTP sent to email and create the customer account")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyOtp(@Valid @RequestBody VerifyOtpRequest payload) {
        return registrationOtpHelper.verifyOtp("CUSTOMER", payload, verified -> {
            Customer customer = createCustomer(verified.name(), verified.email(), verified.encryptedPassword());
            return Map.of("id", customer.getId(), "name", customer.getName(), "email", customer.getEmail());
        });
    }

    private Customer createCustomer(RegisterRequest request) {
        return createCustomer(
                request.getName().trim(),
                otpService.normalizeEmail(request.getEmail()),
                AES.encrypt(request.getPassword()));
    }

    private Customer createCustomer(String name, String email, String encryptedPassword) {
        Customer customer = new Customer();
        customer.setName(name);
        customer.setEmail(email);
        customer.setPassword(encryptedPassword);
        customer = customerRepository.save(customer);

        Cart cart = new Cart();
        cart.setCustomer(customer);
        cartRepository.save(cart);
        return customer;
    }

    // ==================== Products ====================

    @GetMapping("/categories")
    @Operation(summary = "List product categories", description = "Get distinct categories for approved products")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        List<String> categories = productRepository.findByStatus(Status.APPROVED, Sort.by("category").ascending())
                .stream()
                .map(Product::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .distinct()
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Categories fetched", categories));
    }

    @GetMapping("/products")
    @Operation(summary = "Browse products", description = "Browse approved products with optional category filter, sorting, and search")
    public ResponseEntity<ApiResponse<List<Product>>> getProducts(
            @Parameter(description = "Filter by category") @RequestParam(required = false) String category,
            @Parameter(description = "Sort order: name_asc, name_desc, price_asc, price_desc, newest, low, high") @RequestParam(required = false) String sort,
            @Parameter(description = "Search by product name or description") @RequestParam(required = false) String search) {

        Sort sorting = Sort.by("name").ascending();
        if ("high".equalsIgnoreCase(sort) || "price_desc".equalsIgnoreCase(sort)) {
            sorting = Sort.by("price").descending();
        } else if ("low".equalsIgnoreCase(sort) || "price_asc".equalsIgnoreCase(sort)) {
            sorting = Sort.by("price").ascending();
        } else if ("name_desc".equalsIgnoreCase(sort)) {
            sorting = Sort.by("name").descending();
        } else if ("newest".equalsIgnoreCase(sort)) {
            sorting = Sort.by("createdTime").descending();
        }

        List<Product> products = productRepository.findByStatus(Status.APPROVED, sorting);
        if (category != null && !category.isBlank()) {
            String catLower = category.trim().toLowerCase();
            products = products.stream()
                    .filter(p -> p.getCategory() != null && p.getCategory().toLowerCase().equals(catLower))
                    .toList();
        }
        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            products = products.stream()
                    .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(q))
                            || (p.getDescription() != null && p.getDescription().toLowerCase().contains(q)))
                    .toList();
        }

        return ResponseEntity.ok(ApiResponse.success("Products fetched", products));
    }

    // ==================== Cart ====================

    @PostMapping("/{customerId}/cart/{productId}")
    @Operation(summary = "Add product to cart", description = "Add a product to the customer's cart")
    public ResponseEntity<ApiResponse<OrderItem>> addToCart(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Product ID") @PathVariable Long productId) {
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Product not found"));
        }

        Product product = productOpt.get();
        if (product.getStock() <= 0) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(product.getName() + " is out of stock"));
        }

        Cart cart = cartRepository.findByCustomer(customerOpt.get());
        if (cart == null) {
            cart = new Cart();
            cart.setCustomer(customerOpt.get());
            cart = cartRepository.save(cart);
        }

        List<OrderItem> items = orderItemRepository.findByCart(cart);
        for (OrderItem item : items) {
            if (item.getProduct().getId().equals(productId)) {
                if (item.getQuantity() >= product.getStock()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(product.getName() + " is already at maximum available stock"));
                }
                item.setQuantity(item.getQuantity() + 1);
                item.setPrice(product.getPrice());
                orderItemRepository.save(item);
                return ResponseEntity.ok(ApiResponse.success(product.getName() + " quantity increased in cart", item));
            }
        }

        OrderItem orderItem = new OrderItem();
        orderItem.setProduct(product);
        orderItem.setQuantity(1);
        orderItem.setPrice(product.getPrice());
        orderItem.setCart(cart);
        orderItem = orderItemRepository.save(orderItem);

        return ResponseEntity.ok(ApiResponse.success(product.getName() + " added to cart", orderItem));
    }

    @GetMapping("/{customerId}/cart")
    @Operation(summary = "View cart", description = "Get all items in the customer's cart")
    public ResponseEntity<ApiResponse<Map<String, Object>>> viewCart(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }

        Cart cart = cartRepository.findByCustomer(customerOpt.get());
        List<OrderItem> items = (cart != null) ? orderItemRepository.findByCart(cart) : new ArrayList<>();

        double total = items.stream()
                .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
                .sum();

        Map<String, Object> data = new HashMap<>();
        data.put("items", items);
        data.put("totalAmount", total);
        data.put("itemCount", items.size());

        return ResponseEntity.ok(ApiResponse.success("Cart fetched", data));
    }

    @PutMapping("/{customerId}/cart/{itemId}/increase")
    @Operation(summary = "Increase item quantity", description = "Increase the quantity of a cart item by 1")
    public ResponseEntity<ApiResponse<OrderItem>> increaseQuantity(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Cart Item ID") @PathVariable Long itemId) {
        Optional<OrderItem> optional = orderItemRepository.findById(itemId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Cart item not found"));
        }
        OrderItem item = optional.get();
        Product product = item.getProduct();
        if (item.getQuantity() >= product.getStock()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Out of Stock"));
        }
        item.setQuantity(item.getQuantity() + 1);
        item.setPrice(product.getPrice());
        item = orderItemRepository.save(item);
        return ResponseEntity.ok(ApiResponse.success("Quantity increased", item));
    }

    @PutMapping("/{customerId}/cart/{itemId}/decrease")
    @Operation(summary = "Decrease item quantity", description = "Decrease the quantity of a cart item by 1. Removes item if quantity reaches 0")
    public ResponseEntity<ApiResponse<String>> decreaseQuantity(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Cart Item ID") @PathVariable Long itemId) {
        Optional<OrderItem> optional = orderItemRepository.findById(itemId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Cart item not found"));
        }
        OrderItem item = optional.get();
        if (item.getQuantity() <= 1) {
            orderItemRepository.delete(item);
            return ResponseEntity.ok(ApiResponse.success("Item removed from cart"));
        }
        item.setQuantity(item.getQuantity() - 1);
        item.setPrice(item.getProduct().getPrice());
        orderItemRepository.save(item);
        return ResponseEntity.ok(ApiResponse.success("Quantity decreased"));
    }

    @DeleteMapping("/{customerId}/cart/{itemId}")
    @Operation(summary = "Remove item from cart", description = "Remove a specific item from the cart")
    public ResponseEntity<ApiResponse<Void>> removeFromCart(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Cart Item ID") @PathVariable Long itemId) {
        if (!orderItemRepository.existsById(itemId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Cart item not found"));
        }
        orderItemRepository.deleteById(itemId);
        return ResponseEntity.ok(ApiResponse.success("Item removed from cart"));
    }

    // ==================== Checkout & Payment ====================

    @PostMapping("/{customerId}/checkout")
    @Operation(summary = "Proceed to payment / initiate checkout", description = "Validates customer profile, creates pending order, and initializes Razorpay order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkout(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        Customer customer = customerOpt.get();
        if (customer.getAddress() == null || customer.getAddress().isBlank() || customer.getMobile() == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Please add Address and Mobile Number in Manage Profile first"));
        }

        Cart cart = cartRepository.findByCustomer(customer);
        List<OrderItem> items = (cart != null) ? orderItemRepository.findByCart(cart) : List.of();
        if (items.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("No items in cart"));
        }

        double amount = items.stream()
                .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
                .sum();

        String razorpayOrderId = null;
        try {
            razorpayOrderId = payHelper.createPayment(amount);
        } catch (Exception ignored) {
        }

        Orders order = new Orders();
        order.setCustomer(customer);
        order.setOrderStatus(OrderStatus.PLACED);
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setTotalAmount(amount);
        order.setAddress(customer.getAddress());
        order.setMobile(customer.getMobile());
        order = orderRepository.save(order);

        Map<String, Object> data = new HashMap<>();
        data.put("orderId", order.getId());
        data.put("amount", amount);
        data.put("amountInPaise", Math.round(amount * 100));
        data.put("razorpayOrderId", razorpayOrderId);
        data.put("razorpayKey", razorpayKey);
        data.put("address", customer.getAddress());
        data.put("mobile", customer.getMobile());
        data.put("customerName", customer.getName());
        data.put("customerEmail", customer.getEmail());

        return ResponseEntity.ok(ApiResponse.success("Checkout initialized", data));
    }

    @PostMapping("/{customerId}/orders/{orderId}/confirm")
    @Operation(summary = "Confirm payment and finalize order", description = "Records payment, links cart items to the order, and updates product stock")
    public ResponseEntity<ApiResponse<Orders>> confirmPayment(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Order ID") @PathVariable Long orderId,
            @RequestBody(required = false) Map<String, String> payload) {
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        Optional<Orders> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Order not found"));
        }

        Orders order = orderOpt.get();
        if (!order.getCustomer().getId().equals(customerId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Order does not belong to this customer"));
        }

        String paymentId = (payload != null && payload.get("razorpayPaymentId") != null
                && !payload.get("razorpayPaymentId").isBlank())
                ? payload.get("razorpayPaymentId")
                : "pay_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);

        order.setPaymentStatus(PaymentStatus.PAID);
        order = orderRepository.save(order);

        Payment payment = new Payment();
        payment.setAmount(order.getTotalAmount());
        payment.setOrders(order);
        payment.setPaymentId(paymentId);
        payment.setStatus(PaymentStatus.PAID);
        paymentRepository.save(payment);

        Cart cart = cartRepository.findByCustomer(customerOpt.get());
        if (cart != null) {
            List<OrderItem> items = orderItemRepository.findByCart(cart);
            for (OrderItem item : items) {
                item.setCart(null);
                item.setOrders(order);
                item.setPrice(item.getProduct().getPrice());
                orderItemRepository.save(item);

                Product product = item.getProduct();
                product.setStock(Math.max(0, product.getStock() - item.getQuantity()));
                productRepository.save(product);
            }
        }

        return ResponseEntity.ok(ApiResponse.success("Payment successful and order placed", order));
    }

    // ==================== Orders ====================

    @GetMapping("/{customerId}/orders")
    @Operation(summary = "Order history", description = "Get the customer's order history with items")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getOrderHistory(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        Optional<Customer> customerOpt = customerRepository.findById(customerId);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        List<Orders> orders = orderRepository.findByCustomer(customerOpt.get());
        List<Map<String, Object>> result = new ArrayList<>();
        for (Orders o : orders) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("id", o.getId());
            entry.put("totalAmount", o.getTotalAmount());
            entry.put("paymentStatus", o.getPaymentStatus());
            entry.put("orderStatus", o.getOrderStatus());
            entry.put("creationTime", o.getCreationTime());
            entry.put("mobile", o.getMobile());
            entry.put("address", o.getAddress());
            entry.put("items", orderItemRepository.findByOrdersId(o.getId()));
            result.add(entry);
        }
        return ResponseEntity.ok(ApiResponse.success("Order history fetched", result));
    }

    @GetMapping("/{customerId}/orders/{orderId}")
    @Operation(summary = "Track order", description = "Get details and status of a specific order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> trackOrder(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Order ID") @PathVariable Long orderId) {
        Optional<Orders> optional = orderRepository.findById(orderId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Order not found"));
        }
        Orders order = optional.get();
        if (!order.getCustomer().getId().equals(customerId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Invalid Order ID"));
        }
        List<OrderItem> items = orderItemRepository.findByOrdersId(orderId);

        Map<String, Object> data = new HashMap<>();
        data.put("order", order);
        data.put("items", items);
        return ResponseEntity.ok(ApiResponse.success("Order details fetched", data));
    }

    // ==================== Profile ====================

    @GetMapping("/{customerId}/profile")
    @Operation(summary = "Get customer profile", description = "Retrieve customer profile details")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        Optional<Customer> optional = customerRepository.findById(customerId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        Customer customer = optional.get();
        Map<String, Object> data = new HashMap<>();
        data.put("id", customer.getId());
        data.put("name", customer.getName());
        data.put("email", customer.getEmail());
        data.put("address", customer.getAddress());
        data.put("mobile", customer.getMobile());
        data.put("createdTime", customer.getCreatedTime());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", data));
    }

    @PutMapping("/{customerId}/profile")
    @Operation(summary = "Update customer profile", description = "Update customer name, address, mobile number, and optional password")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfile(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @RequestBody Map<String, Object> request) {
        Optional<Customer> optional = customerRepository.findById(customerId);
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
        Customer customer = optional.get();
        if (request.containsKey("name") && request.get("name") != null && !request.get("name").toString().isBlank()) {
            customer.setName(request.get("name").toString());
        }
        if (request.containsKey("address") && request.get("address") != null) {
            customer.setAddress(request.get("address").toString());
        }
        if (request.containsKey("mobile") && request.get("mobile") != null && !request.get("mobile").toString().isBlank()) {
            customer.setMobile(Long.valueOf(request.get("mobile").toString()));
        }
        if (request.containsKey("password") && request.get("password") != null && !request.get("password").toString().isBlank()) {
            String pw = request.get("password").toString();
            if (!pw.matches(PASSWORD_REGEX)) {
                return ResponseEntity.badRequest().body(ApiResponse.error(
                        "Password must be at least 8 characters with uppercase, lowercase, number, and special character"));
            }
            customer.setPassword(AES.encrypt(pw));
        }
        customer = customerRepository.save(customer);

        Map<String, Object> data = new HashMap<>();
        data.put("id", customer.getId());
        data.put("name", customer.getName());
        data.put("email", customer.getEmail());
        data.put("address", customer.getAddress());
        data.put("mobile", customer.getMobile());
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", data));
    }
}
