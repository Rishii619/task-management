package com.enterprise.taskmanager.repository;

import com.enterprise.taskmanager.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE " +
           "(:search IS NULL OR LOWER(t.name) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:projectId IS NULL OR t.project.id = :projectId) " +
           "AND (:employeeId IS NULL OR t.assignedEmployee.id = :employeeId) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:status IS NULL OR t.status = :status)")
    Page<Task> searchTasks(
            @Param("search") String search,
            @Param("projectId") Long projectId,
            @Param("employeeId") Long employeeId,
            @Param("priority") Task.TaskPriority priority,
            @Param("status") Task.TaskStatus status,
            Pageable pageable
    );

    long countByStatus(Task.TaskStatus status);

    long countByProjectId(Long projectId);

    List<Task> findByProjectId(Long projectId);
}
