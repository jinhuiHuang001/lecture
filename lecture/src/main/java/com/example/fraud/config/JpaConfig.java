package com.example.fraud.config;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration
@EnableJpaRepositories(basePackages = "com.example.fraud.repository")
@EntityScan(basePackages = "com.example.fraud.entity")
public class JpaConfig {
    // 确保JPA只扫描MySQL相关的实体和仓库
    // ClickHouse相关的服务不会被JPA管理
}
