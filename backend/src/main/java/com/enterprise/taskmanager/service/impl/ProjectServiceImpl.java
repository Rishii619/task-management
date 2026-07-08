package com.enterprise.taskmanager.service.impl;

import com.enterprise.taskmanager.dto.PaginatedResponse;
import com.enterprise.taskmanager.dto.ProjectDto;
import com.enterprise.taskmanager.entity.Project;
import com.enterprise.taskmanager.entity.Task;
import com.enterprise.taskmanager.exception.BadRequestException;
import com.enterprise.taskmanager.exception.ResourceNotFoundException;
import com.enterprise.taskmanager.repository.ProjectRepository;
import com.enterprise.taskmanager.repository.TaskRepository;
import com.enterprise.taskmanager.service.ActivityLogService;
import com.enterprise.taskmanager.service.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectServiceImpl implements ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ActivityLogService activityLogService;

    @Override
    @Transactional
    public ProjectDto createProject(ProjectDto projectDto) {
        validateDates(projectDto);

        Project project = new Project();
        mapDtoToEntity(projectDto, project);

        Project savedProject = projectRepository.save(project);

        activityLogService.logActivity("CREATE_PROJECT",
                "Created project: " + savedProject.getName() + " (Client: " + savedProject.getClientName() + ")");

        return mapEntityToDto(savedProject);
    }

    @Override
    @Transactional
    public ProjectDto updateProject(Long id, ProjectDto projectDto) {
        validateDates(projectDto);

        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        mapDtoToEntity(projectDto, project);
        Project updatedProject = projectRepository.save(project);

        activityLogService.logActivity("UPDATE_PROJECT",
                "Updated project id: " + id + " to Name: " + updatedProject.getName());

        return mapEntityToDto(updatedProject);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));

        // Delete associated tasks first to prevent foreign key constraint violations
        List<Task> tasks = taskRepository.findByProjectId(id);
        taskRepository.deleteAll(tasks);

        projectRepository.delete(project);

        activityLogService.logActivity("DELETE_PROJECT",
                "Deleted project: " + project.getName() + " and its " + tasks.size() + " tasks");
    }

    @Override
    public ProjectDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        return mapEntityToDto(project);
    }

    @Override
    public PaginatedResponse<ProjectDto> searchProjects(String search, String status, int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Project.ProjectStatus projectStatus = null;
        if (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) {
            try {
                projectStatus = Project.ProjectStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid status filter value: " + status);
            }
        }

        Page<Project> projectsPage = projectRepository.searchProjects(
                search != null && !search.trim().isEmpty() ? search : null,
                projectStatus,
                pageable
        );

        List<ProjectDto> content = projectsPage.getContent().stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());

        return new PaginatedResponse<>(
                content,
                projectsPage.getNumber(),
                projectsPage.getSize(),
                projectsPage.getTotalElements(),
                projectsPage.getTotalPages(),
                projectsPage.isLast()
        );
    }

    private void validateDates(ProjectDto dto) {
        if (dto.getStartDate().isAfter(dto.getEndDate())) {
            throw new BadRequestException("Project Start Date cannot be after End Date");
        }
    }

    private void mapDtoToEntity(ProjectDto dto, Project entity) {
        entity.setName(dto.getName());
        entity.setClientName(dto.getClientName());
        entity.setStartDate(dto.getStartDate());
        entity.setEndDate(dto.getEndDate());
        entity.setStatus(dto.getStatus());
    }

    private ProjectDto mapEntityToDto(Project entity) {
        return new ProjectDto(
                entity.getId(),
                entity.getName(),
                entity.getClientName(),
                entity.getStartDate(),
                entity.getEndDate(),
                entity.getStatus()
        );
    }
}
