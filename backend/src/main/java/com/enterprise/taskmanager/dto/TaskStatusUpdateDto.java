package com.enterprise.taskmanager.dto;

import com.enterprise.taskmanager.entity.Task.TaskStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class TaskStatusUpdateDto {

    @NotNull(message = "Task status is required")
    private TaskStatus status;

    @Size(max = 500, message = "Remarks must not exceed 500 characters")
    private String remarks;

    public TaskStatusUpdateDto() {}

    public TaskStatusUpdateDto(TaskStatus status, String remarks) {
        this.status = status;
        this.remarks = remarks;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
