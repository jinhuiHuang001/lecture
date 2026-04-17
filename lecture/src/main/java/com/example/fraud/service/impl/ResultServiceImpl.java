package com.example.fraud.service.impl;

import com.example.fraud.dto.ResultDto;
import com.example.fraud.service.ResultService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ResultServiceImpl implements ResultService {

    @Value("${clickhouse.url}")
    private String clickhouseUrl;

    @Value("${clickhouse.username}")
    private String clickhouseUsername;

    @Value("${clickhouse.password}")
    private String clickhousePassword;

    @Value("${clickhouse.driver-class-name}")
    private String clickhouseDriverClassName;

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private JdbcTemplate getClickHouseJdbcTemplate() {
        try {
            Class.forName(clickhouseDriverClassName);
            DataSource dataSource = new DriverManagerDataSource(clickhouseUrl, clickhouseUsername, clickhousePassword);
            return new JdbcTemplate(dataSource);
        } catch (ClassNotFoundException e) {
            throw new RuntimeException("ClickHouse driver not found", e);
        }
    }

    @Override
    public ResultDto createResult(ResultDto result) {
        try {
            System.out.println("开始创建结果...");
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "INSERT INTO fraud_results (id, task_id, account_id, create_time, risk_score, risk_level, rule_id, account_role, time_window, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            LocalDateTime now = LocalDateTime.now();
            if (result.getCreateTime() == null) {
                result.setCreateTime(now);
            }

            jdbcTemplate.update(sql,
                    result.getId(),
                    result.getTaskId(),
                    result.getAccountId(),
                    result.getCreateTime().format(DATE_TIME_FORMATTER),
                    result.getRiskScore(),
                    result.getRiskLevel(),
                    result.getRuleId(),
                    result.getAccountRole(),
                    result.getTimeWindow(),
                    result.getDetails());

            System.out.println("成功创建结果: " + result.getId());
            return result;
        } catch (Exception e) {
            System.err.println("创建结果时出错: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public ResultDto getResultById(String id) {
        try {
            System.out.println("开始获取结果，ID: " + id);
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "SELECT id, task_id, account_id, create_time, risk_score, risk_level, rule_id, account_role, time_window, details FROM fraud_results WHERE id = ?";

            ResultDto result = jdbcTemplate.queryForObject(sql, new ResultRowMapper(), id);
            System.out.println("成功获取结果: " + (result != null ? result.getId() : "null"));
            return result;
        } catch (Exception e) {
            System.err.println("获取结果时出错，ID: " + id + ", 错误: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public List<ResultDto> getAllResults() {
        try {
            System.out.println("开始获取所有结果...");
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "SELECT id, task_id, account_id, create_time, risk_score, risk_level, rule_id, account_role, time_window, details FROM fraud_results ORDER BY create_time DESC";
            List<ResultDto> results = jdbcTemplate.query(sql, new ResultRowMapper());
            System.out.println("成功获取 " + results.size() + " 条结果");
            return results;
        } catch (Exception e) {
            System.err.println("获取结果时出错: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public List<ResultDto> getResultsByTaskId(String taskId) {
        try {
            System.out.println("开始获取任务结果，TaskID: " + taskId);
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "SELECT id, task_id, account_id, create_time, risk_score, risk_level, rule_id, account_role, time_window, details FROM fraud_results WHERE task_id = ? ORDER BY create_time DESC";
            List<ResultDto> results = jdbcTemplate.query(sql, new ResultRowMapper(), taskId);
            System.out.println("成功获取 " + results.size() + " 条任务结果");
            return results;
        } catch (Exception e) {
            System.err.println("获取任务结果时出错: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public ResultDto updateResult(String id, ResultDto resultDetails) {
        try {
            System.out.println("开始更新结果，ID: " + id);
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "ALTER TABLE fraud_results UPDATE account_id = ?, risk_score = ?, risk_level = ?, rule_id = ?, account_role = ?, time_window = ?, details = ? WHERE id = ?";

            jdbcTemplate.update(sql,
                    resultDetails.getAccountId(),
                    resultDetails.getRiskScore(),
                    resultDetails.getRiskLevel(),
                    resultDetails.getRuleId(),
                    resultDetails.getAccountRole(),
                    resultDetails.getTimeWindow(),
                    resultDetails.getDetails(),
                    id);

            System.out.println("成功更新结果: " + id);
            return getResultById(id);
        } catch (Exception e) {
            System.err.println("更新结果时出错: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Override
    public void deleteResult(String id) {
        try {
            System.out.println("开始删除结果，ID: " + id);
            JdbcTemplate jdbcTemplate = getClickHouseJdbcTemplate();
            String sql = "ALTER TABLE fraud_results DELETE WHERE id = ?";
            jdbcTemplate.update(sql, id);
            System.out.println("成功删除结果: " + id);
        } catch (Exception e) {
            System.err.println("删除结果时出错: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    private static class ResultRowMapper implements RowMapper<ResultDto> {
        @Override
        public ResultDto mapRow(ResultSet rs, int rowNum) throws SQLException {
            ResultDto result = new ResultDto();
            result.setId(rs.getString("id"));
            result.setTaskId(rs.getString("task_id"));
            result.setAccountId(rs.getString("account_id"));

            String createTimeStr = rs.getString("create_time");
            if (createTimeStr != null) {
                result.setCreateTime(LocalDateTime.parse(createTimeStr, DATE_TIME_FORMATTER));
            }

            result.setRiskScore(rs.getDouble("risk_score"));
            result.setRiskLevel(rs.getString("risk_level"));
            result.setRuleId(rs.getString("rule_id"));
            result.setAccountRole(rs.getString("account_role"));
            result.setTimeWindow(rs.getString("time_window"));
            result.setDetails(rs.getString("details"));

            return result;
        }
    }
}