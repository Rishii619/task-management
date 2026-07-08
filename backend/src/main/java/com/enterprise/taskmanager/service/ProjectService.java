package com.enterprise.taskmanager.service;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.dto.ProjectDto;

public interface ProjectService {
    ProjectDto createProject(ProjectDto projectDto);
    ProjectDto updateProject(Long id, ProjectDto projectDto);
    void deleteProject(Long id);
    ProjectDto getProjectById(Long id);
    PaginatedResponse<ProjectDto> searchProjects(String search, String status, int page, int size, String sortBy, String sortDir);
}
