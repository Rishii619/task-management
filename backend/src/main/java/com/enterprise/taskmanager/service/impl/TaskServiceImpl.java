package com.enterprise.taskmanager.service.impl;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.dto.TaskDto;
import com.enterprise.taskmanager.dto.TaskStatusUpdateDto;
import com.enterprise.taskmanager.entity.Project;
import com.enterprise.taskmanager.entity.Task;
import com.enterprise.taskmanager.entity.User;
import com.enterprise.taskmanager.exception.BadRequestException;
import com.enterprise.taskmanager.exception.ResourceNotFoundException;
import com.enterprise.taskmanager.exception.UnauthorizedException;
import com.enterprise.taskmanager.repository.ProjectRepository;
import com.enterprise.taskmanager.repository.TaskRepository;
import com.enterprise.taskmanager.repository.UserRepository;
import com.enterprise.taskmanager.service.ActivityLogService;
import com.enterprise.taskmanager.service.AuthService;
import com.enterprise.taskmanager.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthService authService;

    @Autowired
    private ActivityLogService activityLogService;

    @Override
    @Transactional
    public TaskDto createTask(TaskDto taskDto) {
        Project project = projectRepository.findById(taskDto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + taskDto.getProjectId()));

        // Business Rule: Task due date cannot exceed project end date (or be before project start date)
        validateTaskDueDate(taskDto, project);

        Task task = new Task();
        task.setName(taskDto.getName());
        task.setProject(project);
        task.setPriority(taskDto.getPriority());
        task.setStatus(taskDto.getStatus());
        task.setDueDate(taskDto.getDueDate());
        task.setRemarks(taskDto.getRemarks());

        if (taskDto.getAssignedEmployeeId() != null) {
            User employee = userRepository.findById(taskDto.getAssignedEmployeeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + taskDto.getAssignedEmployeeId()));
            if (employee.getRole() != User.Role.EMPLOYEE) {
                throw new BadRequestException("Tasks can only be assigned to users with EMPLOYEE role");
            }
            task.setAssignedEmployee(employee);
        }

        Task savedTask = taskRepository.save(task);

        String employeeName = savedTask.getAssignedEmployee() != null ? savedTask.getAssignedEmployee().getFullName() : "Unassigned";
        activityLogService.logActivity("CREATE_TASK",
                "Created task: '" + savedTask.getName() + "' for project '" + project.getName() + "', assigned to: " + employeeName);

        return mapEntityToDto(savedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTask(Long id, TaskDto taskDto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        Project project = projectRepository.findById(taskDto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + taskDto.getProjectId()));

        validateTaskDueDate(taskDto, project);

        // Business Rule: Completed tasks are read-only except admin (already guarded if user is employee)
        User currentUser = authService.getCurrentUser();
        if (currentUser.getRole() == User.Role.EMPLOYEE && task.getStatus() == Task.TaskStatus.COMPLETED) {
            throw new BadRequestException("Completed tasks are read-only and cannot be updated by employees.");
        }

        task.setName(taskDto.getName());
        task.setProject(project);
        task.setPriority(taskDto.getPriority());
        task.setStatus(taskDto.getStatus());
        task.setDueDate(taskDto.getDueDate());
        task.setRemarks(taskDto.getRemarks());

        if (taskDto.getAssignedEmployeeId() != null) {
            User employee = userRepository.findById(taskDto.getAssignedEmployeeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + taskDto.getAssignedEmployeeId()));
            if (employee.getRole() != User.Role.EMPLOYEE) {
                throw new BadRequestException("Tasks can only be assigned to users with EMPLOYEE role");
            }
            task.setAssignedEmployee(employee);
        } else {
            task.setAssignedEmployee(null);
        }

        Task updatedTask = taskRepository.save(task);

        activityLogService.logActivity("UPDATE_TASK",
                "Updated task id: " + id + ", status: " + updatedTask.getStatus());

        return mapEntityToDto(updatedTask);
    }

    @Override
    @Transactional
    public TaskDto updateTaskStatus(Long id, TaskStatusUpdateDto updateDto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        User currentUser = authService.getCurrentUser();

        // Rule Check: If employee, verify the task is assigned to them
        if (currentUser.getRole() == User.Role.EMPLOYEE) {
            if (task.getAssignedEmployee() == null || !task.getAssignedEmployee().getId().equals(currentUser.getId())) {
                throw new UnauthorizedException("You are not authorized to update this task as it is not assigned to you.");
            }

            // Rule Check: Completed tasks are read-only except admin
            if (task.getStatus() == Task.TaskStatus.COMPLETED) {
                throw new BadRequestException("Completed tasks are read-only and cannot be changed by employees.");
            }
        }

        // Apply status and remarks
        task.setStatus(updateDto.getStatus());
        task.setRemarks(updateDto.getRemarks());

        Task updatedTask = taskRepository.save(task);

        activityLogService.logActivity("UPDATE_TASK_STATUS",
                "Updated task '" + task.getName() + "' status to: " + updatedTask.getStatus() + " (Remarks: " + updatedTask.getRemarks() + ")");

        return mapEntityToDto(updatedTask);
    }

    @Override
    @Transactional
    public void deleteTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        taskRepository.delete(task);

        activityLogService.logActivity("DELETE_TASK", "Deleted task: '" + task.getName() + "'");
    }

    @Override
    public TaskDto getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        // Check employee access
        User currentUser = authService.getCurrentUser();
        if (currentUser.getRole() == User.Role.EMPLOYEE) {
            if (task.getAssignedEmployee() == null || !task.getAssignedEmployee().getId().equals(currentUser.getId())) {
                throw new UnauthorizedException("You are not authorized to view this task.");
            }
        }

        return mapEntityToDto(task);
    }

    @Override
    public PaginatedResponse<TaskDto> searchTasks(
            String search, Long projectId, Long employeeId,
            String priority, String status, int page, int size,
            String sortBy, String sortDir
    ) {
        User currentUser = authService.getCurrentUser();

        // Rule: Employees can only view tasks assigned to them
        if (currentUser.getRole() == User.Role.EMPLOYEE) {
            employeeId = currentUser.getId();
        }

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Task.TaskPriority taskPriority = null;
        if (priority != null && !priority.trim().isEmpty() && !priority.equalsIgnoreCase("ALL")) {
            try {
                taskPriority = Task.TaskPriority.valueOf(priority.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid priority filter: " + priority);
            }
        }

        Task.TaskStatus taskStatus = null;
        if (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) {
            try {
                taskStatus = Task.TaskStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid status filter: " + status);
            }
        }

        Page<Task> tasksPage = taskRepository.searchTasks(
                search != null && !search.trim().isEmpty() ? search : null,
                projectId,
                employeeId,
                taskPriority,
                taskStatus,
                pageable
        );

        List<TaskDto> content = tasksPage.getContent().stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());

        return new PaginatedResponse<>(
                content,
                tasksPage.getNumber(),
                tasksPage.getSize(),
                tasksPage.getTotalElements(),
                tasksPage.getTotalPages(),
                tasksPage.isLast()
        );
    }

    @Override
    public Map<String, Object> getDashboardStats() {
        User currentUser = authService.getCurrentUser();
        Map<String, Object> stats = new HashMap<>();

        long totalProjects = projectRepository.count();
        stats.put("totalProjects", totalProjects);

        if (currentUser.getRole() == User.Role.ADMIN) {
            long totalTasks = taskRepository.count();
            long completedTasks = taskRepository.countByStatus(Task.TaskStatus.COMPLETED);
            long todoTasks = taskRepository.countByStatus(Task.TaskStatus.TODO);
            long inProgressTasks = taskRepository.countByStatus(Task.TaskStatus.IN_PROGRESS);

            stats.put("totalTasks", totalTasks);
            stats.put("completedTasks", completedTasks);
            stats.put("pendingTasks", todoTasks + inProgressTasks);
            stats.put("todoTasks", todoTasks);
            stats.put("inProgressTasks", inProgressTasks);
        } else {
            // Stats for current employee only
            Page<Task> employeeTasks = taskRepository.searchTasks(
                    null, null, currentUser.getId(), null, null,
                    PageRequest.of(0, Integer.MAX_VALUE)
            );

            long totalTasks = employeeTasks.getTotalElements();
            long completedTasks = employeeTasks.getContent().stream().filter(t -> t.getStatus() == Task.TaskStatus.COMPLETED).count();
            long todoTasks = employeeTasks.getContent().stream().filter(t -> t.getStatus() == Task.TaskStatus.TODO).count();
            long inProgressTasks = employeeTasks.getContent().stream().filter(t -> t.getStatus() == Task.TaskStatus.IN_PROGRESS).count();

            stats.put("totalTasks", totalTasks);
            stats.put("completedTasks", completedTasks);
            stats.put("pendingTasks", todoTasks + inProgressTasks);
            stats.put("todoTasks", todoTasks);
            stats.put("inProgressTasks", inProgressTasks);
        }

        return stats;
    }

    private void validateTaskDueDate(TaskDto taskDto, Project project) {
        if (taskDto.getDueDate().isAfter(project.getEndDate())) {
            throw new BadRequestException("Task Due Date (" + taskDto.getDueDate() +
                    ") cannot exceed Project End Date (" + project.getEndDate() + ")");
        }
        if (taskDto.getDueDate().isBefore(project.getStartDate())) {
            throw new BadRequestException("Task Due Date (" + taskDto.getDueDate() +
                    ") cannot be before Project Start Date (" + project.getStartDate() + ")");
        }
    }

    private TaskDto mapEntityToDto(Task entity) {
        return new TaskDto(
                entity.getId(),
                entity.getName(),
                entity.getProject().getId(),
                entity.getProject().getName(),
                entity.getAssignedEmployee() != null ? entity.getAssignedEmployee().getId() : null,
                entity.getAssignedEmployee() != null ? entity.getAssignedEmployee().getFullName() : null,
                entity.getPriority(),
                entity.getStatus(),
                entity.getDueDate(),
                entity.getRemarks()
        );
    }
}
