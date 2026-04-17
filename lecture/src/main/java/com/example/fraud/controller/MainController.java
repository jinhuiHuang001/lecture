package com.example.fraud.controller;

import com.example.fraud.dto.ApiResponse;
import com.example.fraud.entity.User;
import com.example.fraud.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class MainController {

    @Autowired
    private UserService userService;

    @GetMapping("/user/profile")
    public ResponseEntity<ApiResponse<User>> getUserProfile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("用户未登录"));
        }

        Optional<User> userOptional = userService.getUserByUsername(principal.getName());
        if (userOptional.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success(userOptional.get()));
        } else {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("用户不存在"));
        }
    }

    @GetMapping("/dashboard/overview")
    public ResponseEntity<ApiResponse<String>> getDashboardOverview() {
        // 这里应该返回实际的仪表盘数据
        return ResponseEntity.ok(ApiResponse.success("仪表盘概览数据"));
    }

    @GetMapping("/dashboard/statistics")
    public ResponseEntity<ApiResponse<String>> getDashboardStatistics() {
        // 这里应该返回实际的统计数据
        return ResponseEntity.ok(ApiResponse.success("统计数据"));
    }
}
