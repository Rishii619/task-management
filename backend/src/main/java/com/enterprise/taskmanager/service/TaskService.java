package com.enterprise.taskmanager.service;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.dto.TaskDto;
import com.enterprise.taskmanager.dto.TaskStatusUpdateDto;

import java.util.Map;

public interface TaskService {
    TaskDto createTask(TaskDto taskDto);
    TaskDto updateTask(Long id, TaskDto taskDto);
    TaskDto updateTaskStatus(Long id, TaskStatusUpdateDto taskStatusUpdateDto);
    void deleteTask(Long id);
    TaskDto getTaskById(Long id);
    PaginatedResponse<TaskDto> searchTasks(
            String search, Long projectId, Long employeeId,
            String priority, String status, int page, int size,
            String sortBy, String sortDir
    );
    Map<String, Object> getDashboardStats();
}
