package com.example.fraud.controller;

import com.example.fraud.dto.TaskRequest;
import com.example.fraud.entity.Task;
import com.example.fraud.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/fraud/tasks")
@CrossOrigin(originPatterns = "*", allowCredentials = "true", maxAge = 3600)
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping
    public ResponseEntity<Task> createTask(@RequestBody TaskRequest request) {
        Task task = new Task();
        task.setId(request.getId());
        task.setName(request.getName());
        task.setCreator(request.getCreator());
        task.setCreateTime(request.getCreateTime());
        task.setStartTime(request.getStartTime());
        task.setEndTime(request.getEndTime());
        task.setStatus(request.getStatus());
        task.setPriority(request.getPriority());
        task.setProgress(request.getProgress());
        task.setResultCount(request.getResultCount());
        task.setTransferCount(request.getTransferCount());
        task.setTotalAmount(request.getTotalAmount());
        task.setRuleExpression(request.getRuleExpression());
        Task createdTask = taskService.createTask(task);
        return ResponseEntity.ok(createdTask);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getTaskById(@PathVariable String id) {
        Optional<Task> task = taskService.getTaskById(id);
        if (task.isPresent()) {
            return ResponseEntity.ok(task.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Task>> getAllTasks() {
        List<Task> tasks = taskService.getAllTasks();
        return ResponseEntity.ok(tasks);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable String id, @RequestBody TaskRequest request) {
        Task taskDetails = new Task();
        taskDetails.setName(request.getName());
        taskDetails.setCreator(request.getCreator());
        taskDetails.setCreateTime(request.getCreateTime());
        taskDetails.setStartTime(request.getStartTime());
        taskDetails.setEndTime(request.getEndTime());
        taskDetails.setStatus(request.getStatus());
        taskDetails.setPriority(request.getPriority());
        taskDetails.setProgress(request.getProgress());
        taskDetails.setResultCount(request.getResultCount());
        taskDetails.setTransferCount(request.getTransferCount());
        taskDetails.setTotalAmount(request.getTotalAmount());
        taskDetails.setRuleExpression(request.getRuleExpression());
        Task updatedTask = taskService.updateTask(id, taskDetails);
        if (updatedTask != null) {
            return ResponseEntity.ok(updatedTask);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable String id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/start")
    public ResponseEntity<Task> startTask(@PathVariable String id) {
        Task startedTask = taskService.startTask(id);
        if (startedTask != null) {
            return ResponseEntity.ok(startedTask);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/stop")
    public ResponseEntity<Task> stopTask(@PathVariable String id) {
        Task stoppedTask = taskService.stopTask(id);
        if (stoppedTask != null) {
            return ResponseEntity.ok(stoppedTask);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

}
