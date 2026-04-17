package com.example.fraud;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class FraudDetectionSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(FraudDetectionSystemApplication.class, args);
    }

}
