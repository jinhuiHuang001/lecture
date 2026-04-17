package com.example.fraud.service.impl;

import com.example.fraud.entity.Indicator;
import com.example.fraud.repository.IndicatorRepository;
import com.example.fraud.service.IndicatorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class IndicatorServiceImpl implements IndicatorService {

    @Autowired
    private IndicatorRepository indicatorRepository;

    @Override
    public Indicator createIndicator(Indicator indicator) {
        return indicatorRepository.save(indicator);
    }

    @Override
    public Optional<Indicator> getIndicatorById(String id) {
        return indicatorRepository.findById(id);
    }

    @Override
    public Optional<Indicator> getIndicatorByCode(String code) {
        return indicatorRepository.findByCode(code);
    }

    @Override
    public List<Indicator> getAllIndicators() {
        return indicatorRepository.findAll();
    }

    @Override
    public Indicator updateIndicator(String id, Indicator indicatorDetails) {
        Optional<Indicator> optionalIndicator = indicatorRepository.findById(id);
        if (optionalIndicator.isPresent()) {
            Indicator indicator = optionalIndicator.get();
            indicator.setCode(indicatorDetails.getCode());
            indicator.setDescription(indicatorDetails.getDescription());
            indicator.setEnabled(indicatorDetails.getEnabled());
            indicator.setSubjectType(indicatorDetails.getSubjectType());
            indicator.setLookbackValue(indicatorDetails.getLookbackValue());
            indicator.setLookbackUnit(indicatorDetails.getLookbackUnit());
            indicator.setType(indicatorDetails.getType());
            indicator.setTriggerEvent(indicatorDetails.getTriggerEvent());
            indicator.setTriggerConditionsField(indicatorDetails.getTriggerConditionsField());
            indicator.setTriggerConditionsOperator(indicatorDetails.getTriggerConditionsOperator());
            indicator.setTriggerConditionsValue(indicatorDetails.getTriggerConditionsValue());
            indicator.setTriggerWindowValue(indicatorDetails.getTriggerWindowValue());
            indicator.setTriggerWindowUnit(indicatorDetails.getTriggerWindowUnit());
            indicator.setTargetEvent(indicatorDetails.getTargetEvent());
            indicator.setTargetConditionsField(indicatorDetails.getTargetConditionsField());
            indicator.setTargetConditionsOperator(indicatorDetails.getTargetConditionsOperator());
            indicator.setTargetConditionsValue(indicatorDetails.getTargetConditionsValue());
            indicator.setMethod(indicatorDetails.getMethod());
            indicator.setDeduplicateBy(indicatorDetails.getDeduplicateBy());
            return indicatorRepository.save(indicator);
        }
        return null;
    }

    @Override
    public void deleteIndicator(String id) {
        indicatorRepository.deleteById(id);
    }

    @Override
    public Boolean existsByCode(String code) {
        return indicatorRepository.existsByCode(code);
    }
}
