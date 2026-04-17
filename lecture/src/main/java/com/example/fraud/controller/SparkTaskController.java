package com.example.fraud.controller;

import com.example.fraud.entity.Task;
import com.example.fraud.repository.TaskRepository;
import com.example.fraud.service.SparkTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/fraud/results")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class SparkTaskController {

    @Autowired
    private SparkTaskService sparkTaskService;

    @Autowired
    private TaskRepository taskRepository;

    /**
     * 启动Spark任务
     */
    @PostMapping("/{taskId}/start")
    public ResponseEntity<Map<String, Object>> startTask(
            @PathVariable String taskId,
            @RequestBody Map<String, String> request) {

        try {
            // 获取ruleID参数
            String ruleId = request.get("ruleID");
            if (ruleId == null || ruleId.trim().isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "ruleID不能为空");
                return ResponseEntity.badRequest().body(response);
            }

            // 从数据库获取任务信息
            Task task = taskRepository.findById(taskId).orElse(null);
            if (task == null) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "任务不存在");
                return ResponseEntity.notFound().build();
            }

            String ruleExpression = task.getRuleExpression();
            if (ruleExpression == null || ruleExpression.trim().isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "任务的规则表达式为空");
                return ResponseEntity.badRequest().body(response);
            }

            // 检查任务是否已经在运行
            if (sparkTaskService.isTaskRunning(taskId)) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "任务已经在运行中");
                return ResponseEntity.badRequest().body(response);
            }

            // 启动Spark任务
            sparkTaskService.startSparkTask(taskId, ruleId, ruleExpression);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "任务启动成功");
            response.put("taskId", taskId);
            response.put("ruleID", ruleId);
            response.put("ruleExpression", ruleExpression);
            response.put("status", "STARTING");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "启动任务失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * 停止Spark任务
     */
    @PostMapping("/{taskId}/stop")
    public ResponseEntity<Map<String, Object>> stopTask(@PathVariable String taskId) {
        try {
            boolean stopped = sparkTaskService.stopSparkTask(taskId);

            Map<String, Object> response = new HashMap<>();
            if (stopped) {
                response.put("success", true);
                response.put("message", "任务停止成功");
                response.put("taskId", taskId);
                response.put("status", "STOPPED");
            } else {
                response.put("success", false);
                response.put("message", "任务未在运行或停止失败");
                response.put("taskId", taskId);
                response.put("status", "NOT_RUNNING");
            }

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "停止任务失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    /**
     * 查询任务状态
     */
    @GetMapping("/{taskId}/status")
    public ResponseEntity<Map<String, Object>> getTaskStatus(@PathVariable String taskId) {
        try {
            boolean isRunning = sparkTaskService.isTaskRunning(taskId);

            Map<String, Object> response = new HashMap<>();
            response.put("taskId", taskId);
            response.put("isRunning", isRunning);
            response.put("status", isRunning ? "RUNNING" : "STOPPED");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "查询任务状态失败: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
}
