package com.enterprise.taskmanager.service.impl;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.entity.ActivityLog;
import com.enterprise.taskmanager.repository.ActivityLogRepository;
import com.enterprise.taskmanager.service.ActivityLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class ActivityLogServiceImpl implements ActivityLogService {

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @Override
    public void logActivity(String action, String details) {
        String username = "SYSTEM";
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getPrincipal())) {
            username = authentication.getName();
        }
        logActivity(action, username, details);
    }

    @Override
    public void logActivity(String action, String username, String details) {
        ActivityLog log = new ActivityLog(action, username, LocalDateTime.now(), details);
        activityLogRepository.save(log);
    }

    @Override
    public PaginatedResponse<ActivityLog> getActivityLogs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ActivityLog> logsPage = activityLogRepository.findAllByOrderByTimestampDesc(pageable);
        return new PaginatedResponse<>(
                logsPage.getContent(),
                logsPage.getNumber(),
                logsPage.getSize(),
                logsPage.getTotalElements(),
                logsPage.getTotalPages(),
                logsPage.isLast()
        );
    }
}
