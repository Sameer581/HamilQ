package com.cg.hamilq.service;

import com.cg.hamilq.dto.request.LoginRequest;
import com.cg.hamilq.dto.request.RegisterRequest;
import com.cg.hamilq.dto.response.AuthResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}
