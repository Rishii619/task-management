package com.enterprise.taskmanager.config;

import com.enterprise.taskmanager.entity.Project;
import com.enterprise.taskmanager.entity.Task;
import com.enterprise.taskmanager.entity.User;
import com.enterprise.taskmanager.repository.ProjectRepository;
import com.enterprise.taskmanager.repository.TaskRepository;
import com.enterprise.taskmanager.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Initialise Users if none exist
        if (userRepository.count() == 0) {
            // Admin
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setEmail("admin@enterprise.com");
            admin.setFullName("System Admin");
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);

            // Employee 1
            User emp1 = new User();
            emp1.setUsername("john_doe");
            emp1.setPassword(passwordEncoder.encode("password123"));
            emp1.setEmail("john.doe@enterprise.com");
            emp1.setFullName("John Doe");
            emp1.setRole(User.Role.EMPLOYEE);
            userRepository.save(emp1);

            // Employee 2
            User emp2 = new User();
            emp2.setUsername("jane_smith");
            emp2.setPassword(passwordEncoder.encode("password123"));
            emp2.setEmail("jane.smith@enterprise.com");
            emp2.setFullName("Jane Smith");
            emp2.setRole(User.Role.EMPLOYEE);
            userRepository.save(emp2);

            // Employee 3
            User emp3 = new User();
            emp3.setUsername("robert_lee");
            emp3.setPassword(passwordEncoder.encode("password123"));
            emp3.setEmail("robert.lee@enterprise.com");
            emp3.setFullName("Robert Lee");
            emp3.setRole(User.Role.EMPLOYEE);
            userRepository.save(emp3);

            // 2. Initialise Projects
            Project proj1 = new Project();
            proj1.setName("Corporate Website Redesign");
            proj1.setClientName("Google Inc.");
            proj1.setStartDate(LocalDate.of(2026, 7, 1));
            proj1.setEndDate(LocalDate.of(2026, 9, 30));
            proj1.setStatus(Project.ProjectStatus.IN_PROGRESS);
            projectRepository.save(proj1);

            Project proj2 = new Project();
            proj2.setName("NextGen Mobile App");
            proj2.setClientName("SpaceX Corp");
            proj2.setStartDate(LocalDate.of(2026, 8, 1));
            proj2.setEndDate(LocalDate.of(2026, 12, 31));
            proj2.setStatus(Project.ProjectStatus.PLANNED);
            projectRepository.save(proj2);

            Project proj3 = new Project();
            proj3.setName("Secure Cloud Migration");
            proj3.setClientName("NASA");
            proj3.setStartDate(LocalDate.of(2026, 5, 1));
            proj3.setEndDate(LocalDate.of(2026, 7, 31));
            proj3.setStatus(Project.ProjectStatus.COMPLETED);
            projectRepository.save(proj3);

            // 3. Initialise Tasks
            Task task1 = new Task();
            task1.setName("Create UI/UX Figma Prototypes");
            task1.setProject(proj1);
            task1.setAssignedEmployee(emp1);
            task1.setPriority(Task.TaskPriority.HIGH);
            task1.setStatus(Task.TaskStatus.IN_PROGRESS);
            task1.setDueDate(LocalDate.of(2026, 7, 25));
            task1.setRemarks("Draft mockups are being reviewed by the Google design lead.");
            taskRepository.save(task1);

            Task task2 = new Task();
            task2.setName("Setup Spring Boot Skeleton & DB");
            task2.setProject(proj1);
            task2.setAssignedEmployee(emp2);
            task2.setPriority(Task.TaskPriority.MEDIUM);
            task2.setStatus(Task.TaskStatus.TODO);
            task2.setDueDate(LocalDate.of(2026, 8, 15));
            taskRepository.save(task2);

            Task task3 = new Task();
            task3.setName("API Penetration Testing");
            task3.setProject(proj3);
            task3.setAssignedEmployee(emp1);
            task3.setPriority(Task.TaskPriority.HIGH);
            task3.setStatus(Task.TaskStatus.COMPLETED);
            task3.setDueDate(LocalDate.of(2026, 7, 10));
            task3.setRemarks("Performed vulnerability assessment. Closed 2 SQL injection endpoints. Secured with JWT.");
            taskRepository.save(task3);

            Task task4 = new Task();
            task4.setName("Audit Security Protocols");
            task4.setProject(proj3);
            task4.setAssignedEmployee(emp3);
            task4.setPriority(Task.TaskPriority.MEDIUM);
            task4.setStatus(Task.TaskStatus.COMPLETED);
            task4.setDueDate(LocalDate.of(2026, 7, 20));
            task4.setRemarks("Final check-off on OAuth2 flows complete.");
            taskRepository.save(task4);

            Task task5 = new Task();
            task5.setName("Draft Database Architecture");
            task5.setProject(proj2);
            task5.setAssignedEmployee(emp3);
            task5.setPriority(Task.TaskPriority.HIGH);
            task5.setStatus(Task.TaskStatus.TODO);
            task5.setDueDate(LocalDate.of(2026, 8, 30));
            taskRepository.save(task5);
        }
    }
}
