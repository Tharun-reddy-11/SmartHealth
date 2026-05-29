package com.smarthospital.service.impl;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.smarthospital.dto.*;
import com.smarthospital.entity.User;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.security.JwtService;
import com.smarthospital.service.AuthService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    @Override
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        if (userRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("Phone already registered");
        }

        if (request.getConfirmPassword() != null
                && !request.getConfirmPassword().equals(request.getPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        Role role = Role.ROLE_USER;

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .age(request.getAge())
                .weight(request.getWeight())
                .gender(request.getGender())
                .bloodGroup(request.getBloodGroup())
                .diseaseHistory(request.getDiseaseHistory())
                .allergies(request.getAllergies())
                .previousReportImage(request.getPreviousReportImage())
                .previousTabletImage(request.getPreviousTabletImage())
                .hospitalId(null)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponse.builder()
                .id(user.getId())
                .token(token)
                .role(user.getRole().name())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .age(user.getAge())
                .weight(user.getWeight())
                .gender(user.getGender())
                .bloodGroup(user.getBloodGroup())
                .hospitalId(user.getHospitalId())
                .build();
    }

    @Override
    public AuthResponse login(LoginRequest request) {

        String identifier = request.getEmailOrPhone() != null
                && !request.getEmailOrPhone().isBlank()
                ? request.getEmailOrPhone()
                : request.getEmail();

        if (identifier == null || identifier.isBlank()) {
            throw new RuntimeException("Email or phone is required");
        }

        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByPhone(identifier))
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new RuntimeException("Invalid password");
        }

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponse.builder()
                .id(user.getId())
                .token(token)
                .role(user.getRole().name())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .age(user.getAge())
                .weight(user.getWeight())
                .gender(user.getGender())
                .bloodGroup(user.getBloodGroup())
                .hospitalId(user.getHospitalId())
                .build();
    }
}
