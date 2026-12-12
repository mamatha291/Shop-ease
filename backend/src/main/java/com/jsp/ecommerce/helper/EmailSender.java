package com.jsp.ecommerce.helper;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import com.jsp.ecommerce.dto.UserDto;

import jakarta.mail.internet.MimeMessage;

@Component
public class EmailSender {

	private static final Logger log = LoggerFactory.getLogger(EmailSender.class);
	private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm:ss a");

	@Autowired
	JavaMailSender mailSender;

	@Value("${app.mail.from:${spring.mail.username}}")
	String from;

	@Value("${app.mail.from-name:ShopEase Application}")
	String fromName;

	public boolean sendEmail(UserDto userDto, int otp) {
		return sendEmail(null, userDto, otp);
	}

	public boolean sendEmail(String role, UserDto userDto, int otp) {
		String safeName = HtmlUtils.htmlEscape(userDto.getName() != null ? userDto.getName() : "User");
		String roleLabel = (role != null && !role.isBlank())
				? role.substring(0, 1).toUpperCase() + role.substring(1).toLowerCase()
				: "Account";
		String subject = "ShopEase " + roleLabel + " OTP Verification";
		String plainText = "Hello " + (userDto.getName() != null ? userDto.getName() : "User")
				+ ",\n\nYour ShopEase " + roleLabel + " registration OTP is: " + otp
				+ "\nThis code is valid for 10 minutes.\n";
		String htmlText = buildOtpEmailHtml(safeName, roleLabel, otp);

		try {
			MimeMessage message = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

			helper.setFrom(from, fromName);
			helper.setTo(userDto.getEmail());
			helper.setSubject(subject);
			helper.setText(plainText, htmlText);

			mailSender.send(message);
			log.info("OTP email ({}) handed off to SMTP server from {} to {}", roleLabel, from, userDto.getEmail());
			return true;
		} catch (Exception e) {
			log.error("OTP sending from {} to {} failed: {}", from, userDto.getEmail(), e.getMessage(), e);
			return false;
		}
	}

	private String buildOtpEmailHtml(String name, String roleLabel, int otp) {
		String timestamp = LocalTime.now().format(TIME_FMT);
		return """
				<!DOCTYPE html>
				<html lang="en">
				<head>
				    <meta charset="UTF-8">
				    <meta name="viewport" content="width=device-width, initial-scale=1.0">
				    <title>Email Verification</title>
				</head>
				<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
				    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0">
				        <tr>
				            <td style="padding: 20px 0; text-align: center; background-color: #ffffff;">
				                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
				                    <h1 style="color: #333333; margin-bottom: 20px;">%s Registration OTP</h1>
				                    <p style="color: #666666; font-size: 16px; line-height: 1.5;">
				                        Hello %s,
				                    </p>
				                    <p style="color: #666666; font-size: 16px; line-height: 1.5;">
				                        Thank you for registering as %s. Please use the following OTP to verify your email address:
				                    </p>
				                    <div style="background-color: #f8f8f8; padding: 15px; margin: 25px 0; border-radius: 5px;">
				                        <h2 style="color: #333333; margin: 0; letter-spacing: 5px;">%d</h2>
				                    </div>
				                    <p style="color: #666666; font-size: 14px;">
				                        Valid for 10 minutes (generated at %s). If you didn't request this verification, please ignore this email.
				                    </p>
				                    <hr style="border: 1px solid #eeeeee; margin: 20px 0;">
				                    <p style="color: #999999; font-size: 12px;">
				                        This is an automated message, please do not reply.
				                    </p>
				                </div>
				            </td>
				        </tr>
				    </table>
				</body>
				</html>
				""".formatted(roleLabel, name, roleLabel, otp, timestamp);
	}
}
