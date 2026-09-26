package com.example.demo.services;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.entities.Role;
import com.example.demo.entities.Users;
import com.example.demo.repository.UserRepository;

@Service
public class UserService {
	
	
		UserRepository urepo;
		BCryptPasswordEncoder passwordEncoder;
		OtpService otpService;
		
		public UserService(UserRepository urepo, OtpService otpService) {
			this.passwordEncoder =new BCryptPasswordEncoder();
			this.urepo = urepo;
			this.otpService = otpService;
		}

		
		public Users register(Users user) throws RuntimeException{
			
				if (urepo.findByUsername (user.getUsername()).isPresent()) 
				{
						throw new RuntimeException("Username is already taken");
				}
				
				if (urepo.findByEmail(user.getEmail()).isPresent()) 
				{
						throw new RuntimeException("Email is already registered");
				}

				if (!otpService.isVerified(user.getEmail(), OtpService.PURPOSE_REGISTER)) {
						throw new RuntimeException("Please verify your email with the OTP before registering");
				}

				// The public registration form can only ever create CUSTOMER accounts.
				// Admin accounts are never self-service - see README for how to promote one.
				user.setRole(Role.CUSTOMER);
				
				user.setPassword (passwordEncoder.encode(user.getPassword()));
				
				Users saved = urepo.save(user);
				otpService.consumeOtp(user.getEmail(), OtpService.PURPOSE_REGISTER);
				return saved;
				}

		public void resetPassword(String email, String newPassword) throws RuntimeException {
				Users user = urepo.findByEmail(email)
						.orElseThrow(() -> new RuntimeException("No account found for this email"));

				if (!otpService.isVerified(email, OtpService.PURPOSE_RESET_PASSWORD)) {
						throw new RuntimeException("Please verify the OTP sent to your email before resetting your password");
				}

				user.setPassword(passwordEncoder.encode(newPassword));
				urepo.save(user);
				otpService.consumeOtp(email, OtpService.PURPOSE_RESET_PASSWORD);
		}
		
		
}
