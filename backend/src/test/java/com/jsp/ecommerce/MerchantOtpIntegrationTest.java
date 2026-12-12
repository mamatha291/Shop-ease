package com.jsp.ecommerce;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.jsp.ecommerce.entity.Merchant;
import com.jsp.ecommerce.entity.PendingOtp;
import com.jsp.ecommerce.helper.EmailSender;
import com.jsp.ecommerce.helper.OtpService;
import com.jsp.ecommerce.repository.MerchantRepository;
import com.jsp.ecommerce.repository.PendingOtpRepository;

@SpringBootTest
@AutoConfigureMockMvc
class MerchantOtpIntegrationTest {

    private static final String TEST_EMAIL = "otp.merchant.test@example.com";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PendingOtpRepository pendingOtpRepository;

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private OtpService otpService;

    @MockitoBean
    private EmailSender emailSender;

    @BeforeEach
    void setUp() {
        when(emailSender.sendEmail(anyString(), any(), anyInt())).thenReturn(true);
        when(emailSender.sendEmail(any(), anyInt())).thenReturn(true);
        cleanup();
    }

    @AfterEach
    void cleanup() {
        otpService.remove("MERCHANT", TEST_EMAIL);
        Merchant existing = merchantRepository.findByEmail(TEST_EMAIL);
        if (existing != null) {
            merchantRepository.delete(existing);
        }
    }

    @Test
    void merchantSendVerifyAndLoginFlowSucceeds() throws Exception {
        String registerBody = """
                {
                  "name": "Test Merchant",
                  "email": "  Otp.Merchant.Test@Example.com  ",
                  "password": "Password@123",
                  "confirmPassword": "Password@123"
                }
                """;

        mockMvc.perform(post("/api/merchant/register/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(TEST_EMAIL));

        PendingOtp pending = pendingOtpRepository.findByRoleAndEmail("MERCHANT", TEST_EMAIL).orElseThrow();
        int wrongOtp = pending.getOtp() == 100000 ? 100001 : pending.getOtp() - 1;

        mockMvc.perform(post("/api/merchant/register/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "otp": "%d"
                                }
                                """.formatted(TEST_EMAIL, wrongOtp)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("OTP mismatch. Please check and try again."));

        mockMvc.perform(post("/api/merchant/register/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "OTP.MERCHANT.TEST@EXAMPLE.COM",
                                  "otp": " %d "
                                }
                                """.formatted(pending.getOtp())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(TEST_EMAIL));

        assertThat(pendingOtpRepository.findByRoleAndEmail("MERCHANT", TEST_EMAIL)).isEmpty();
        assertThat(merchantRepository.findByEmail(TEST_EMAIL)).isNotNull();

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": " %s ",
                                  "password": "Password@123"
                                }
                                """.formatted(TEST_EMAIL)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("MERCHANT"))
                .andExpect(jsonPath("$.data.email").value(TEST_EMAIL));
    }

    @Test
    void merchantResendOtpReplacesPreviousOtpAndVerifiesWithNumericJson() throws Exception {
        String registerBody = """
                {
                  "name": "Test Merchant",
                  "email": "%s",
                  "password": "Password@123",
                  "confirmPassword": "Password@123"
                }
                """.formatted(TEST_EMAIL);

        mockMvc.perform(post("/api/merchant/register/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isOk());

        int firstOtp = pendingOtpRepository.findByRoleAndEmail("MERCHANT", TEST_EMAIL).orElseThrow().getOtp();

        mockMvc.perform(post("/api/merchant/register/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s"
                                }
                                """.formatted(TEST_EMAIL)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        int latestOtp = pendingOtpRepository.findByRoleAndEmail("MERCHANT", TEST_EMAIL).orElseThrow().getOtp();

        if (firstOtp != latestOtp) {
            mockMvc.perform(post("/api/merchant/register/verify-otp")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("""
                                    {
                                      "email": "%s",
                                      "otp": %d
                                    }
                                    """.formatted(TEST_EMAIL, firstOtp)))
                    .andExpect(status().isBadRequest());
        }

        mockMvc.perform(post("/api/merchant/register/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "otp": %d
                                }
                                """.formatted(TEST_EMAIL, latestOtp)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value(TEST_EMAIL));
    }
}
