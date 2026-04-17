package com.example.fraud.service;

import com.example.fraud.entity.Indicator;
import java.util.List;
import java.util.Optional;

public interface IndicatorService {
    Indicator createIndicator(Indicator indicator);

    Optional<Indicator> getIndicatorById(String id);

    Optional<Indicator> getIndicatorByCode(String code);

    List<Indicator> getAllIndicators();

    Indicator updateIndicator(String id, Indicator indicatorDetails);

    void deleteIndicator(String id);

    Boolean existsByCode(String code);
}
