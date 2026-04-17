package com.example.fraud.entity;

import javax.persistence.*;
import javax.validation.constraints.Size;

@Entity
@Table(name = "fraud_indicators")
public class Indicator {
    @Id
    @Size(max = 255)
    @Column(name = "id")
    private String id;

    @Column(name = "code")
    private String code;

    @Column(name = "description")
    private String description;

    @Column(name = "enabled")
    private String enabled;

    @Column(name = "subjectType")
    private String subjectType;

    @Column(name = "lookback_value")
    private Integer lookbackValue;

    @Column(name = "lookback_unit")
    private String lookbackUnit;

    @Column(name = "type")
    private String type;

    @Column(name = "trigger_event")
    private String triggerEvent;

    @Column(name = "triggerConditions_field")
    private String triggerConditionsField;

    @Column(name = "triggerConditions_operator")
    private String triggerConditionsOperator;

    @Column(name = "triggerConditions_value")
    private Integer triggerConditionsValue;

    @Column(name = "triggerWindow_value")
    private Integer triggerWindowValue;

    @Column(name = "triggerWindow_unit")
    private String triggerWindowUnit;

    @Column(name = "targetEvent")
    private String targetEvent;

    @Column(name = "targetConditions_field")
    private String targetConditionsField;

    @Column(name = "targetConditions_operator")
    private String targetConditionsOperator;

    @Column(name = "targetConditions_value")
    private Integer targetConditionsValue;

    @Column(name = "method")
    private String method;

    @Column(name = "deduplicateBy")
    private String deduplicateBy;

    // Constructors
    public Indicator() {}

    public Indicator(String id, String code, String description) {
        this.id = id;
        this.code = code;
        this.description = description;
    }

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
