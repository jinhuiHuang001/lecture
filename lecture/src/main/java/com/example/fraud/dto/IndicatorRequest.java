package com.example.fraud.dto;

public class IndicatorRequest {
    private String id;
    private String code;
    private String description;
    private String enabled;
    private String subjectType;
    private Integer lookbackValue;
    private String lookbackUnit;
    private String type;
    private String triggerEvent;
    private String triggerConditionsField;
    private String triggerConditionsOperator;
    private Integer triggerConditionsValue;
    private Integer triggerWindowValue;
    private String triggerWindowUnit;
    private String targetEvent;
    private String targetConditionsField;
    private String targetConditionsOperator;
    private Integer targetConditionsValue;
    private String method;
    private String deduplicateBy;

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getEnabled() {
        return enabled;
    }

    public void setEnabled(String enabled) {
        this.enabled = enabled;
    }

    public String getSubjectType() {
        return subjectType;
    }

    public void setSubjectType(String subjectType) {
        this.subjectType = subjectType;
    }

    public Integer getLookbackValue() {
        return lookbackValue;
    }

    public void setLookbackValue(Integer lookbackValue) {
        this.lookbackValue = lookbackValue;
    }

    public String getLookbackUnit() {
        return lookbackUnit;
    }

    public void setLookbackUnit(String lookbackUnit) {
        this.lookbackUnit = lookbackUnit;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTriggerEvent() {
        return triggerEvent;
    }

    public void setTriggerEvent(String triggerEvent) {
        this.triggerEvent = triggerEvent;
    }

    public String getTriggerConditionsField() {
        return triggerConditionsField;
    }

    public void setTriggerConditionsField(String triggerConditionsField) {
        this.triggerConditionsField = triggerConditionsField;
    }

    public String getTriggerConditionsOperator() {
        return triggerConditionsOperator;
    }

    public void setTriggerConditionsOperator(String triggerConditionsOperator) {
        this.triggerConditionsOperator = triggerConditionsOperator;
    }

    public Integer getTriggerConditionsValue() {
        return triggerConditionsValue;
    }

    public void setTriggerConditionsValue(Integer triggerConditionsValue) {
        this.triggerConditionsValue = triggerConditionsValue;
    }

    public Integer getTriggerWindowValue() {
        return triggerWindowValue;
    }

    public void setTriggerWindowValue(Integer triggerWindowValue) {
        this.triggerWindowValue = triggerWindowValue;
    }

    public String getTriggerWindowUnit() {
        return triggerWindowUnit;
    }

    public void setTriggerWindowUnit(String triggerWindowUnit) {
        this.triggerWindowUnit = triggerWindowUnit;
    }

    public String getTargetEvent() {
        return targetEvent;
    }

    public void setTargetEvent(String targetEvent) {
        this.targetEvent = targetEvent;
    }

    public String getTargetConditionsField() {
        return targetConditionsField;
    }

    public void setTargetConditionsField(String targetConditionsField) {
        this.targetConditionsField = targetConditionsField;
    }

    public String getTargetConditionsOperator() {
        return targetConditionsOperator;
    }

    public void setTargetConditionsOperator(String targetConditionsOperator) {
        this.targetConditionsOperator = targetConditionsOperator;
    }

    public Integer getTargetConditionsValue() {
        return targetConditionsValue;
    }

    public void setTargetConditionsValue(Integer targetConditionsValue) {
        this.targetConditionsValue = targetConditionsValue;
    }

    public String getMethod() {
        return method;
    }

    public void setMethod(String method) {
        this.method = method;
    }

    public String getDeduplicateBy() {
        return deduplicateBy;
    }

    public void setDeduplicateBy(String deduplicateBy) {
        this.deduplicateBy = deduplicateBy;
    }
}
