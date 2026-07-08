package com.enterprise.taskmanager.service;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.entity.ActivityLog;

public interface ActivityLogService {
    void logActivity(String action, String details);
    void logActivity(String action, String username, String details);
    PaginatedResponse<ActivityLog> getActivityLogs(int page, int size);
}
