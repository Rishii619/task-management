package com.enterprise.taskmanager.service.impl;

import com.enterprise.taskmanager.config.JwtTokenProvider;
import com.enterprise.taskmanager.dto.AuthResponse;
import com.enterprise.taskmanager.dto.LoginRequest;
import com.enterprise.taskmanager.dto.UserDto;
import com.enterprise.taskmanager.entity.User;
import com.enterprise.taskmanager.exception.ResourceNotFoundException;
import com.enterprise.taskmanager.exception.UnauthorizedException;
import com.enterprise.taskmanager.repository.UserRepository;
import com.enterprise.taskmanager.service.ActivityLogService;
import com.enterprise.taskmanager.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private ActivityLogService activityLogService;

    @Override
    public AuthResponse login(LoginRequest loginRequest) {
        User user = userRepository.findByUsername(loginRequest.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid username or password");
        }

        // Generate token
        String token = tokenProvider.generateToken(user.getUsername(), user.getRole().name());

        // Log this activity
        activityLogService.logActivity("USER_LOGIN", user.getUsername(), "User logged in successfully");

        return new AuthResponse(
                token,
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name()
        );
    }

    @Override
    public List<UserDto> getEmployees() {
        return userRepository.findByRole(User.Role.EMPLOYEE)
                .stream()
                .map(user -> new UserDto(
                        user.getId(),
                        user.getUsername(),
                        user.getEmail(),
                        user.getFullName(),
                        user.getRole()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
    }

    @Override
    public String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("User is not authenticated");
        }
        return authentication.getName();
    }

    @Override
    public User getCurrentUser() {
        return findByUsername(getCurrentUsername());
    }
}
