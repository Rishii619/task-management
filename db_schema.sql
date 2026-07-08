-- Enterprise Project & Task Management System
-- Database Schema Script (H2 / MySQL compatible DDL)

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL
);

-- 2. Create Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL
);

-- 3. Create Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    project_id BIGINT NOT NULL,
    assigned_employee_id BIGINT,
    priority VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    due_date DATE NOT NULL,
    remarks VARCHAR(500),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_employee_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. Create Activity Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    details VARCHAR(1000) NOT NULL
);

-- 5. Seed Users (Initial Passwords: admin123, password123)
-- Admin
INSERT INTO users (username, password, email, full_name, role) 
VALUES ('admin', '$2a$10$tM9sJc/21K/m8L4fC5rX6uZ1xP.jGfM7iV2ZkEqpQJz/F1sJkU4b.', 'admin@enterprise.com', 'System Admin', 'ADMIN');

-- Employees
INSERT INTO users (username, password, email, full_name, role) 
VALUES ('john_doe', '$2a$10$vK3N6V5gX/Z0c6t4mJ8Ue.a5F1bJzGfM7iV2ZkEqpQJz/F1sJkU4b.', 'john.doe@enterprise.com', 'John Doe', 'EMPLOYEE');

INSERT INTO users (username, password, email, full_name, role) 
VALUES ('jane_smith', '$2a$10$vK3N6V5gX/Z0c6t4mJ8Ue.a5F1bJzGfM7iV2ZkEqpQJz/F1sJkU4b.', 'jane.smith@enterprise.com', 'Jane Smith', 'EMPLOYEE');

INSERT INTO users (username, password, email, full_name, role) 
VALUES ('robert_lee', '$2a$10$vK3N6V5gX/Z0c6t4mJ8Ue.a5F1bJzGfM7iV2ZkEqpQJz/F1sJkU4b.', 'robert.lee@enterprise.com', 'Robert Lee', 'EMPLOYEE');
