package com.cg.hamilq.config;

import com.cg.hamilq.security.JwtAuthFilter;
import com.cg.hamilq.security.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, CustomUserDetailsService userDetailsService) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> {})           .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()

                // Admin only
                .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")

                // HR can post and manage jobs
                .requestMatchers(HttpMethod.POST, "/api/jobs/**").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/jobs/**").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/jobs/**").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")

                // HR can view applications and trigger scoring/shortlisting
                .requestMatchers("/api/applications/job/**").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                .requestMatchers("/api/applications/*/shortlist").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                .requestMatchers("/api/applications/*/score").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                .requestMatchers("/api/applications/*/status").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")

                // Candidates can view jobs and apply
                .requestMatchers(HttpMethod.GET, "/api/jobs/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/applications").hasAuthority("ROLE_CANDIDATE")
                .requestMatchers("/api/applications/my").hasAuthority("ROLE_CANDIDATE")

                .anyRequest().authenticated()
            )
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
    	DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
    	provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
