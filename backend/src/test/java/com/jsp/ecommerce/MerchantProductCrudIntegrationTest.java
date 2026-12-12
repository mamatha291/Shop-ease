package com.jsp.ecommerce;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jsp.ecommerce.entity.Merchant;
import com.jsp.ecommerce.helper.AES;
import com.jsp.ecommerce.helper.CloudinaryHelper;
import com.jsp.ecommerce.repository.MerchantRepository;
import com.jsp.ecommerce.repository.ProductRepository;

@SpringBootTest
@AutoConfigureMockMvc
class MerchantProductCrudIntegrationTest {

    private static final String TEST_EMAIL = "crud.merchant.test@example.com";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private ProductRepository productRepository;

    @MockitoBean
    private CloudinaryHelper cloudinaryHelper;

    private Merchant testMerchant;

    @BeforeEach
    void setUp() {
        cleanup();
        Merchant m = new Merchant();
        m.setName("CRUD Merchant");
        m.setEmail(TEST_EMAIL);
        m.setPassword(AES.encrypt("Password@123"));
        testMerchant = merchantRepository.save(m);

        when(cloudinaryHelper.saveImage(any()))
                .thenReturn("https://res.cloudinary.com/demo/image/upload/mock-product.jpg");
    }

    @AfterEach
    void cleanup() {
        Merchant existing = merchantRepository.findByEmail(TEST_EMAIL);
        if (existing != null) {
            productRepository.deleteAll(productRepository.findByMerchant_id(existing.getId()));
            merchantRepository.delete(existing);
        }
    }

    @Test
    void merchantAddListUpdateAndDeleteProductFlowWorks() throws Exception {
        MockMultipartFile imageFile = new MockMultipartFile(
                "image", "thermometer.jpg", "image/jpeg", "fake-image-bytes".getBytes(StandardCharsets.UTF_8));

        // 1. Validation check: description too short -> 400
        mockMvc.perform(multipart("/api/merchant/{id}/products/upload", testMerchant.getId())
                        .param("name", "Thermometer")
                        .param("description", "Too short")
                        .param("price", "499")
                        .param("stock", "10")
                        .param("category", "Medical Devices")
                        .param("imageUrl", "https://example.com/p.jpg"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        // 2. Add product with uploaded image
        MvcResult createResult = mockMvc.perform(multipart("/api/merchant/{id}/products/upload", testMerchant.getId())
                        .file(imageFile)
                        .param("name", "Infrared Thermometer")
                        .param("description", "Non-contact clinical forehead thermometer with LCD alert")
                        .param("price", "899")
                        .param("stock", "15")
                        .param("category", "Medical Devices"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andExpect(jsonPath("$.data.merchant.password").doesNotExist())
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long productId = createdJson.get("data").get("id").asLong();

        // 3. Manage products list
        mockMvc.perform(get("/api/merchant/{id}/products", testMerchant.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(productId))
                .andExpect(jsonPath("$.data[0].name").value("Infrared Thermometer"))
                .andExpect(jsonPath("$.data[0].merchant.password").doesNotExist());

        // 4. Get single product
        mockMvc.perform(get("/api/merchant/{mId}/products/{pId}", testMerchant.getId(), productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(productId));

        // 5. Update product (PUT multipart, keeping uploaded image)
        mockMvc.perform(multipart(HttpMethod.PUT, "/api/merchant/{mId}/products/{pId}/upload",
                        testMerchant.getId(), productId)
                        .param("name", "Infrared Thermometer Pro")
                        .param("description", "Updated clinical thermometer with fast 1-second scan")
                        .param("price", "799")
                        .param("stock", "20")
                        .param("category", "Medical Devices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Infrared Thermometer Pro"))
                .andExpect(jsonPath("$.data.price").value(799.0))
                .andExpect(jsonPath("$.data.stock").value(20));

        // 6. Delete product
        mockMvc.perform(delete("/api/merchant/{mId}/products/{pId}", testMerchant.getId(), productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        assertThat(productRepository.findById(productId)).isEmpty();
    }
}
