package com.jsp.ecommerce.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.ecommerce.entity.PendingOtp;

public interface PendingOtpRepository extends JpaRepository<PendingOtp, Long> {

    Optional<PendingOtp> findByRoleAndEmail(String role, String email);

    void deleteByRoleAndEmail(String role, String email);
}
