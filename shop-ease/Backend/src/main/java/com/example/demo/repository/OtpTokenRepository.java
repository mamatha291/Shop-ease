package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entities.OtpToken;

@Repository
public interface OtpTokenRepository extends JpaRepository<OtpToken, Integer> {

	Optional<OtpToken> findTopByEmailAndPurposeOrderByCreatedAtDesc(String email, String purpose);

	void deleteByEmailAndPurpose(String email, String purpose);
}
