package com.example.fraud.dto;

import java.time.LocalDateTime;
import java.util.List;

public class FraudDetectionResult {
    private String taskId;
    private String ruleId;
    private String status;
    private String message;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int totalRecords;
    private int fraudRecords;
    private List<String> output;
    private String error;

    public FraudDetectionResult() {
    }

    public FraudDetectionResult(String taskId, String ruleId, String status, String message) {
        this.taskId = taskId;
        this.ruleId = ruleId;
        this.status = status;
        this.message = message;
        this.startTime = LocalDateTime.now();
    }

    // Getters and Setters
    public String getTaskId() {
        return taskId;
    }

    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }

    public String getRuleId() {
        return ruleId;
    }

    public void setRuleId(String ruleId) {
        this.ruleId = ruleId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public int getTotalRecords() {
        return totalRecords;
    }

    public void setTotalRecords(int totalRecords) {
        this.totalRecords = totalRecords;
    }

    public int getFraudRecords() {
        return fraudRecords;
    }

    public void setFraudRecords(int fraudRecords) {
        this.fraudRecords = fraudRecords;
    }

    public List<String> getOutput() {
        return output;
    }

    public void setOutput(List<String> output) {
        this.output = output;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}




