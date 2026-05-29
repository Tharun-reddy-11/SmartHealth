package com.smarthospital.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.smarthospital.security.JwtAuthenticationFilter;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService() {

        return username -> {
            throw new UsernameNotFoundException("Password login is disabled. Use SmartHealth JWT login.");
        };
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .httpBasic(httpBasic -> httpBasic.disable())
                .formLogin(formLogin -> formLogin.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                        .requestMatchers("/api/auth/**", "/ws/**").permitAll()
                        .requestMatchers("/api/uploads/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/marketplace/partner-applications").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/hospitals/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/doctors/review-queue")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/doctors/hospital/*/manage")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/doctors/*/review")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/doctors/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/departments/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/hospitals/**")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/hospitals/**")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/doctors/**")
                        .hasAnyAuthority("ROLE_HOSPITAL")
                        .requestMatchers(HttpMethod.POST, "/api/departments/**")
                        .hasAnyAuthority("ROLE_HOSPITAL")
                        .requestMatchers("/api/analytics/**")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers("/api/admin/**")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/marketplace/partner-applications")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/marketplace/partner-applications/**")
                        .hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers("/api/marketplace/care-requests/**")
                        .authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/medical-records/**", "/api/prescriptions/**")
                        .hasAnyAuthority("ROLE_USER", "ROLE_DOCTOR", "ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/prescriptions/**")
                        .hasAnyAuthority("ROLE_USER", "ROLE_DOCTOR", "ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers("/api/medical-records/**", "/api/prescriptions/**", "/api/queue/**")
                        .hasAnyAuthority("ROLE_DOCTOR", "ROLE_ADMIN", "ROLE_HOSPITAL", "ROLE_SUPER_ADMIN")
                        .requestMatchers("/api/family/**", "/api/pregnancy/**", "/api/appointments/**")
                        .authenticated()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://127.0.0.1:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
