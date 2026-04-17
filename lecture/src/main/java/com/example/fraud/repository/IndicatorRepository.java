package com.example.fraud.repository;

import com.example.fraud.entity.Indicator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface IndicatorRepository extends JpaRepository<Indicator, String> {
    Optional<Indicator> findByCode(String code);

    Boolean existsByCode(String code);
}
