package com.example.fraud.service;

import com.example.fraud.entity.Task;
import java.util.List;
import java.util.Optional;

public interface TaskService {
    Task createTask(Task task);
    Optional<Task> getTaskById(String id);
    List<Task> getAllTasks();
    List<Task> getTasksByStatus(Task.TaskStatus status);
    Task updateTask(String id, Task taskDetails);
    void deleteTask(String id);
    Task startTask(String id);
    Task stopTask(String id);
}
