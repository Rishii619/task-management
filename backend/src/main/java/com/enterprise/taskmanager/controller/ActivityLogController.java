package com.enterprise.taskmanager.controller;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.entity.ActivityLog;
import com.enterprise.taskmanager.service.ActivityLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/logs")
@PreAuthorize("hasRole('ADMIN')")
public class ActivityLogController {

    @Autowired
    private ActivityLogService activityLogService;

    @GetMapping
    public ResponseEntity<PaginatedResponse<ActivityLog>> getActivityLogs(
            @RequestParam(value = "page", required = false, defaultValue = "0") int page,
            @RequestParam(value = "size", required = false, defaultValue = "20") int size
    ) {
        PaginatedResponse<ActivityLog> logs = activityLogService.getActivityLogs(page, size);
        return ResponseEntity.ok(logs);
    }
}
