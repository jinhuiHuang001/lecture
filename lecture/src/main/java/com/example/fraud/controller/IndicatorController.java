package com.example.fraud.controller;

import com.example.fraud.dto.IndicatorRequest;
import com.example.fraud.entity.Indicator;
import com.example.fraud.service.IndicatorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/fraud/indicators")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class IndicatorController {

    @Autowired
    private IndicatorService indicatorService;

    @PostMapping
    public ResponseEntity<Indicator> createIndicator(@RequestBody IndicatorRequest request) {
        Indicator indicator = new Indicator();
        indicator.setId(request.getId());
        indicator.setCode(request.getCode());
        indicator.setDescription(request.getDescription());
        indicator.setEnabled(request.getEnabled());
        indicator.setSubjectType(request.getSubjectType());
        indicator.setLookbackValue(request.getLookbackValue());
        indicator.setLookbackUnit(request.getLookbackUnit());
        indicator.setType(request.getType());
        indicator.setTriggerEvent(request.getTriggerEvent());
        indicator.setTriggerConditionsField(request.getTriggerConditionsField());
        indicator.setTriggerConditionsOperator(request.getTriggerConditionsOperator());
        indicator.setTriggerConditionsValue(request.getTriggerConditionsValue());
        indicator.setTriggerWindowValue(request.getTriggerWindowValue());
        indicator.setTriggerWindowUnit(request.getTriggerWindowUnit());
        indicator.setTargetEvent(request.getTargetEvent());
        indicator.setTargetConditionsField(request.getTargetConditionsField());
        indicator.setTargetConditionsOperator(request.getTargetConditionsOperator());
        indicator.setTargetConditionsValue(request.getTargetConditionsValue());
        indicator.setMethod(request.getMethod());
        indicator.setDeduplicateBy(request.getDeduplicateBy());
        Indicator createdIndicator = indicatorService.createIndicator(indicator);
        return ResponseEntity.ok(createdIndicator);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Indicator> getIndicatorById(@PathVariable String id) {
        Optional<Indicator> indicator = indicatorService.getIndicatorById(id);
        if (indicator.isPresent()) {
            return ResponseEntity.ok(indicator.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Indicator>> getAllIndicators() {
        List<Indicator> indicators = indicatorService.getAllIndicators();
        return ResponseEntity.ok(indicators);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Indicator> updateIndicator(@PathVariable String id, @RequestBody IndicatorRequest request) {
        Indicator indicatorDetails = new Indicator();
        indicatorDetails.setCode(request.getCode());
        indicatorDetails.setDescription(request.getDescription());
        indicatorDetails.setEnabled(request.getEnabled());
        indicatorDetails.setSubjectType(request.getSubjectType());
        indicatorDetails.setLookbackValue(request.getLookbackValue());
        indicatorDetails.setLookbackUnit(request.getLookbackUnit());
        indicatorDetails.setType(request.getType());
        indicatorDetails.setTriggerEvent(request.getTriggerEvent());
        indicatorDetails.setTriggerConditionsField(request.getTriggerConditionsField());
        indicatorDetails.setTriggerConditionsOperator(request.getTriggerConditionsOperator());
        indicatorDetails.setTriggerConditionsValue(request.getTriggerConditionsValue());
        indicatorDetails.setTriggerWindowValue(request.getTriggerWindowValue());
        indicatorDetails.setTriggerWindowUnit(request.getTriggerWindowUnit());
        indicatorDetails.setTargetEvent(request.getTargetEvent());
        indicatorDetails.setTargetConditionsField(request.getTargetConditionsField());
        indicatorDetails.setTargetConditionsOperator(request.getTargetConditionsOperator());
        indicatorDetails.setTargetConditionsValue(request.getTargetConditionsValue());
        indicatorDetails.setMethod(request.getMethod());
        indicatorDetails.setDeduplicateBy(request.getDeduplicateBy());
        Indicator updatedIndicator = indicatorService.updateIndicator(id, indicatorDetails);
        if (updatedIndicator != null) {
            return ResponseEntity.ok(updatedIndicator);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIndicator(@PathVariable String id) {
        indicatorService.deleteIndicator(id);
        return ResponseEntity.ok().build();
    }
}
