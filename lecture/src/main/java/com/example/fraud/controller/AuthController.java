package com.example.fraud.controller;

import com.example.fraud.dto.ApiResponse;
import com.example.fraud.entity.User;
import com.example.fraud.security.JwtUtil;
import com.example.fraud.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<User>> registerUser(@RequestBody User user) {
        // 检查用户名是否已存在
        if (userService.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("用户名已存在"));
        }

        // 检查邮箱是否已存在
        if (userService.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("邮箱已被注册"));
        }

        // 加密密码
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // 创建用户
        User createdUser = userService.createUser(user);

        return ResponseEntity.ok(ApiResponse.success("注册成功", createdUser));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> loginUser(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOptional = userService.getUserByUsername(loginRequest.getUsername());

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
                // 生成JWT token
                String token = jwtUtil.generateToken(user.getUsername());
                return ResponseEntity.ok(ApiResponse.success("登录成功", token));
            }
        }

        return ResponseEntity.badRequest()
                .body(ApiResponse.error("用户名或密码错误"));
    }

    // 登录请求DTO
    public static class LoginRequest {
        private String username;
        private String password;

        // Getters and setters
        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}
