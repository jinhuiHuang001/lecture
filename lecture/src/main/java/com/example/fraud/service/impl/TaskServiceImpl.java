package com.example.fraud.service.impl;

import com.example.fraud.entity.Task;
import com.example.fraud.repository.TaskRepository;
import com.example.fraud.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Override
    public Task createTask(Task task) {
        return taskRepository.save(task);
    }

    @Override
    public Optional<Task> getTaskById(String id) {
        return taskRepository.findById(id);
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @Override
    public List<Task> getTasksByStatus(Task.TaskStatus status) {
        return taskRepository.findByStatus(status);
    }

    @Override
    public Task updateTask(String id, Task taskDetails) {
        Optional<Task> optionalTask = taskRepository.findById(id);
        if (optionalTask.isPresent()) {
            Task task = optionalTask.get();
            task.setName(taskDetails.getName());
            task.setCreator(taskDetails.getCreator());
            task.setCreateTime(taskDetails.getCreateTime());
            task.setStartTime(taskDetails.getStartTime());
            task.setEndTime(taskDetails.getEndTime());
            task.setStatus(taskDetails.getStatus());
            task.setPriority(taskDetails.getPriority());
            task.setProgress(taskDetails.getProgress());
            task.setResultCount(taskDetails.getResultCount());
            task.setTransferCount(taskDetails.getTransferCount());
            task.setTotalAmount(taskDetails.getTotalAmount());
            return taskRepository.save(task);
        }
        return null;
    }

    @Override
    public void deleteTask(String id) {
        taskRepository.deleteById(id);
    }

    @Override
    public Task startTask(String id) {
        Optional<Task> optionalTask = taskRepository.findById(id);
        if (optionalTask.isPresent()) {
            Task task = optionalTask.get();
            task.setStatus(Task.TaskStatus.RUNNING);
            task.setStartTime(java.time.LocalDateTime.now());
            return taskRepository.save(task);
        }
        return null;
    }

    @Override
    public Task stopTask(String id) {
        Optional<Task> optionalTask = taskRepository.findById(id);
        if (optionalTask.isPresent()) {
            Task task = optionalTask.get();
            task.setStatus(Task.TaskStatus.CANCELLED); // 停止任务时设置为取消状态
            task.setEndTime(java.time.LocalDateTime.now());
            return taskRepository.save(task);
        }
        return null;
    }
}
