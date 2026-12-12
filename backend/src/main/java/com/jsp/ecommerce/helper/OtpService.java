package com.jsp.ecommerce.helper;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.jsp.ecommerce.dto.RegisterRequest;
import com.jsp.ecommerce.dto.UserDto;
import com.jsp.ecommerce.dto.VerifyOtpRequest;
import com.jsp.ecommerce.entity.PendingOtp;
import com.jsp.ecommerce.repository.AdminRepository;
import com.jsp.ecommerce.repository.CustomerRepository;
import com.jsp.ecommerce.repository.MerchantRepository;
import com.jsp.ecommerce.repository.PendingOtpRepository;

@Service
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long OTP_TTL_MINUTES = 10;

    public enum OtpCheckStatus {
        VALID,
        NOT_FOUND_OR_EXPIRED,
        MISMATCH,
        INVALID_FORMAT
    }

    public record VerifiedRegistration(String name, String email, String encryptedPassword) {
    }

    public record OtpVerificationResult(OtpCheckStatus status, VerifiedRegistration registration) {
    }

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private MerchantRepository merchantRepository;

    @Autowired
    private PendingOtpRepository pendingOtpRepository;

    @Autowired
    private EmailSender emailSender;

    public boolean emailExists(String email) {
        String normalized = normalizeEmail(email);
        return adminRepository.existsByEmail(normalized)
                || customerRepository.existsByEmail(normalized)
                || merchantRepository.existsByEmail(normalized);
    }

    public String normalizeRole(String role) {
        return role == null ? "" : role.trim().toUpperCase();
    }

    public String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    public void normalizeRequest(RegisterRequest request) {
        if (request.getName() != null) {
            request.setName(request.getName().trim());
        }
        if (request.getEmail() != null) {
            request.setEmail(normalizeEmail(request.getEmail()));
        }
    }

    @Transactional
    public void remove(String role, String email) {
        pendingOtpRepository.deleteByRoleAndEmail(normalizeRole(role), normalizeEmail(email));
    }

    @Transactional
    public boolean sendAndStoreOtp(String role, RegisterRequest request) {
        normalizeRequest(request);
        String normalizedRole = normalizeRole(role);
        String normalizedEmail = request.getEmail();
        String encryptedPassword = AES.encrypt(request.getPassword());
        if (encryptedPassword == null) {
            return false;
        }

        int otp = 100000 + RANDOM.nextInt(900000);
        if (!sendOtpEmail(normalizedRole, request.getName(), normalizedEmail, otp)) {
            return false;
        }

        upsertPendingOtp(normalizedRole, request.getName(), normalizedEmail, encryptedPassword, otp);
        return true;
    }

    @Transactional
    public Boolean resendStoredOtp(String role, String email) {
        String normalizedRole = normalizeRole(role);
        String normalizedEmail = normalizeEmail(email);
        Optional<PendingOtp> existing = pendingOtpRepository.findByRoleAndEmail(normalizedRole, normalizedEmail);
        if (existing.isEmpty()) {
            return null;
        }

        PendingOtp pending = existing.get();
        int otp = 100000 + RANDOM.nextInt(900000);
        if (!sendOtpEmail(normalizedRole, pending.getName(), pending.getEmail(), otp)) {
            return false;
        }

        pending.setOtp(otp);
        pending.setExpiresAt(LocalDateTime.now().plusMinutes(OTP_TTL_MINUTES));
        pendingOtpRepository.save(pending);
        return true;
    }

    @Transactional
    public OtpVerificationResult verifyPendingOtp(String role, VerifyOtpRequest payload) {
        String normalizedRole = normalizeRole(role);
        String normalizedEmail = normalizeEmail(payload.getEmail());
        String otpRaw = payload.getOtp() == null ? "" : payload.getOtp().trim();
        if (!otpRaw.matches("\\d{6}")) {
            return new OtpVerificationResult(OtpCheckStatus.INVALID_FORMAT, null);
        }
        int otp = Integer.parseInt(otpRaw);

        Optional<PendingOtp> optional = pendingOtpRepository.findByRoleAndEmail(normalizedRole, normalizedEmail);
        if (optional.isEmpty()) {
            return new OtpVerificationResult(OtpCheckStatus.NOT_FOUND_OR_EXPIRED, null);
        }

        PendingOtp pending = optional.get();
        if (pending.isExpired()) {
            pendingOtpRepository.delete(pending);
            return new OtpVerificationResult(OtpCheckStatus.NOT_FOUND_OR_EXPIRED, null);
        }
        if (pending.getOtp() != otp) {
            return new OtpVerificationResult(OtpCheckStatus.MISMATCH, null);
        }

        VerifiedRegistration verified = new VerifiedRegistration(
                pending.getName(),
                pending.getEmail(),
                pending.getEncryptedPassword());
        return new OtpVerificationResult(OtpCheckStatus.VALID, verified);
    }

    private void upsertPendingOtp(String role, String name, String email, String encryptedPassword, int otp) {
        PendingOtp pending = pendingOtpRepository.findByRoleAndEmail(role, email)
                .orElseGet(PendingOtp::new);
        pending.setRole(role);
        pending.setName(name);
        pending.setEmail(email);
        pending.setEncryptedPassword(encryptedPassword);
        pending.setOtp(otp);
        pending.setExpiresAt(LocalDateTime.now().plusMinutes(OTP_TTL_MINUTES));
        pendingOtpRepository.save(pending);
    }

    private boolean sendOtpEmail(String role, String name, String email, int otp) {
        UserDto dto = new UserDto();
        dto.setName(name);
        dto.setEmail(email);
        return emailSender.sendEmail(role, dto, otp);
    }
}
