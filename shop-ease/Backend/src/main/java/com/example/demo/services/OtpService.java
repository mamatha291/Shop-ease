package com.example.demo.services;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.example.demo.entities.OtpToken;
import com.example.demo.repository.OtpTokenRepository;

@Service
public class OtpService {

	public static final String PURPOSE_REGISTER = "REGISTER";
	public static final String PURPOSE_RESET_PASSWORD = "RESET_PASSWORD";

	private static final int OTP_LENGTH = 6;
	private static final int OTP_VALID_MINUTES = 10;

	private static final Logger logger = LoggerFactory.getLogger(OtpService.class);
	private static final SecureRandom RANDOM = new SecureRandom();

	private final OtpTokenRepository otpRepo;
	private final JavaMailSender mailSender;

	public OtpService(OtpTokenRepository otpRepo, JavaMailSender mailSender) {
		this.otpRepo = otpRepo;
		this.mailSender = mailSender;
	}

	/**
	 * Generates a fresh OTP for the given email + purpose, stores it (replacing any
	 * previous one for the same email/purpose) and emails it to the user.
	 * Returns the plaintext OTP ONLY so the caller can decide whether to expose it
	 * (used as a fallback when the mail server itself is unreachable, e.g. in an
	 * offline/classroom demo environment without real SMTP access).
	 */
	public String generateAndSendOtp(String email, String purpose) {
		if (email == null || email.isBlank()) {
			throw new RuntimeException("Email is required");
		}

		String otp = String.valueOf(100000 + RANDOM.nextInt(900000)); // 6-digit, no leading zero issues

		// Remove any previous OTPs for this email+purpose so old codes can't be reused
		otpRepo.deleteByEmailAndPurpose(email, purpose);

		OtpToken token = new OtpToken(email, otp, purpose, LocalDateTime.now(),
				LocalDateTime.now().plusMinutes(OTP_VALID_MINUTES));
		otpRepo.save(token);

		boolean emailSent = sendOtpEmail(email, otp, purpose);
		if (!emailSent) {
			// Email delivery failed (e.g. no internet / SMTP blocked in this environment).
			// Log it clearly so whoever is running the backend can still retrieve it,
			// and let the controller decide whether to also return it in the response.
			logger.warn("=== OTP EMAIL DELIVERY FAILED === email={} purpose={} otp={}", email, purpose, otp);
		}
		return emailSent ? null : otp;
	}

	private boolean sendOtpEmail(String email, String otp, String purpose) {
		try {
			SimpleMailMessage message = new SimpleMailMessage();
			message.setTo(email);
			message.setSubject("Marketto - Your verification code");
			String action = PURPOSE_RESET_PASSWORD.equals(purpose) ? "reset your password" : "verify your email";
			message.setText("Your Marketto OTP is: " + otp + "\n\n" +
					"Use this code to " + action + ". It expires in " + OTP_VALID_MINUTES + " minutes.\n\n" +
					"If you did not request this, you can safely ignore this email.");
			mailSender.send(message);
			return true;
		} catch (Exception e) {
			logger.error("Failed to send OTP email to {}: {}", email, e.getMessage());
			return false;
		}
	}

	/** Marks the most recent OTP for this email/purpose as verified, if it matches and hasn't expired. */
	public boolean verifyOtp(String email, String otp, String purpose) {
		Optional<OtpToken> tokenOpt = otpRepo.findTopByEmailAndPurposeOrderByCreatedAtDesc(email, purpose);
		if (tokenOpt.isEmpty()) {
			throw new RuntimeException("No OTP was requested for this email");
		}
		OtpToken token = tokenOpt.get();
		if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
			throw new RuntimeException("OTP has expired, please request a new one");
		}
		if (!token.getOtp().equals(otp)) {
			throw new RuntimeException("Invalid OTP");
		}
		token.setVerified(true);
		otpRepo.save(token);
		return true;
	}

	/** Used right before completing registration/reset to make sure verification actually happened. */
	public boolean isVerified(String email, String purpose) {
		Optional<OtpToken> tokenOpt = otpRepo.findTopByEmailAndPurposeOrderByCreatedAtDesc(email, purpose);
		return tokenOpt.isPresent() && tokenOpt.get().isVerified()
				&& tokenOpt.get().getExpiresAt().isAfter(LocalDateTime.now());
	}

	/** Call after a successful registration/reset so the OTP can't be reused. */
	public void consumeOtp(String email, String purpose) {
		otpRepo.deleteByEmailAndPurpose(email, purpose);
	}
}
