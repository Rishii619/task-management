package com.enterprise.taskmanager.service;

import com.enterprise.taskmanager.dto.AuthResponse;
import com.enterprise.taskmanager.dto.LoginRequest;
import com.enterprise.taskmanager.dto.UserDto;
import com.enterprise.taskmanager.entity.User;

import java.util.List;

public interface AuthService {
    AuthResponse login(LoginRequest loginRequest);
    List<UserDto> getEmployees();
    User findByUsername(String username);
    String getCurrentUsername();
    User getCurrentUser();
}
