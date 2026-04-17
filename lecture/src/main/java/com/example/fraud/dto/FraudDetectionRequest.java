package com.example.fraud.dto;

public class FraudDetectionRequest {
    private String ruleId;
    private String taskId;
    private String ruleExpression;
    private String clickhouseUrl;
    private String clickhouseUser;
    private String clickhousePassword;
    private String mysqlUrl;
    private String mysqlUser;
    private String mysqlPassword;

    public FraudDetectionRequest() {
    }

    public FraudDetectionRequest(String ruleId, String taskId, String ruleExpression,
            String clickhouseUrl, String clickhouseUser, String clickhousePassword,
            String mysqlUrl, String mysqlUser, String mysqlPassword) {
        this.ruleId = ruleId;
        this.taskId = taskId;
        this.ruleExpression = ruleExpression;
        this.clickhouseUrl = clickhouseUrl;
        this.clickhouseUser = clickhouseUser;
        this.clickhousePassword = clickhousePassword;
        this.mysqlUrl = mysqlUrl;
        this.mysqlUser = mysqlUser;
        this.mysqlPassword = mysqlPassword;
    }

    // Getters and Setters
    public String getRuleId() {
        return ruleId;
    }

    public void setRuleId(String ruleId) {
        this.ruleId = ruleId;
    }

    public String getTaskId() {
        return taskId;
    }

    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }

    public String getRuleExpression() {
        return ruleExpression;
    }

    public void setRuleExpression(String ruleExpression) {
        this.ruleExpression = ruleExpression;
    }

    public String getClickhouseUrl() {
        return clickhouseUrl;
    }

    public void setClickhouseUrl(String clickhouseUrl) {
        this.clickhouseUrl = clickhouseUrl;
    }

    public String getClickhouseUser() {
        return clickhouseUser;
    }

    public void setClickhouseUser(String clickhouseUser) {
        this.clickhouseUser = clickhouseUser;
    }

    public String getClickhousePassword() {
        return clickhousePassword;
    }

    public void setClickhousePassword(String clickhousePassword) {
        this.clickhousePassword = clickhousePassword;
    }

    public String getMysqlUrl() {
        return mysqlUrl;
    }

    public void setMysqlUrl(String mysqlUrl) {
        this.mysqlUrl = mysqlUrl;
    }

    public String getMysqlUser() {
        return mysqlUser;
    }

    public void setMysqlUser(String mysqlUser) {
        this.mysqlUser = mysqlUser;
    }

    public String getMysqlPassword() {
        return mysqlPassword;
    }

    public void setMysqlPassword(String mysqlPassword) {
        this.mysqlPassword = mysqlPassword;
    }
}




