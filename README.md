# TaskSphere - Enterprise Project & Task Management System

TaskSphere is an enterprise-grade Project and Task Management System built with a **Spring Boot 3 (Java 17)** REST API backend and a **modern Angular 19** standalone frontend. It integrates role-based security, stateful session auditing (Activity Logs), custom dashboards, and rich styling.

---

## 🛠️ Technology Stack

### Backend
- **Java 17** & **Maven**
- **Spring Boot 3.3.0**
- **Spring MVC** (REST Controllers)
- **Spring Security 6** (Stateless JWT Authentication & Method Security)
- **Spring Data JPA** & **Hibernate**
- **H2 In-Memory Database** (Runs on startup, automatically seeded with demo data)
- **Bean Validation** (JSR-380 / `@Valid` annotations)

### Frontend
- **Angular 19** (Standalone Components, RxJS, functional Route Guards, and Interceptors)
- **Node.js 24**
- **Reactive Forms & FormBuilder**
- **CSS3 / Glassmorphic Theme** (Sleek dark layout, custom animations, and responsive grids)

---

## 🏗️ Architecture and Design Decisions

```
project-task-manager/
├── backend/                  # Spring Boot Maven Project
│   ├── src/main/java/com/enterprise/taskmanager/
│   │   ├── config/           # JWT & Security Configuration, CORS, Data Seed Init
│   │   ├── controller/       # REST Endpoints (Auth, Project, Task, ActivityLogs)
│   │   ├── dto/              # Request/Response Data Structures (JSR validations)
│   │   ├── entity/           # JPA DB Entity Models (User, Project, Task, Log)
│   │   ├── exception/        # Custom Exceptions & Global Exception Handler (@ControllerAdvice)
│   │   ├── repository/       # Spring Data JPA Repositories (search & pagination queries)
│   │   └── service/          # Business Layer & Operations Core Interface/Implementation
│   └── src/main/resources/   # Application configurations (H2 db credentials, logs)
│
├── frontend/                 # Angular 19 Standalone Workspace
│   ├── src/app/
│   │   ├── components/       # Pages (Login, Layout, Dashboard, Projects, Tasks, Logs)
│   │   ├── guards/           # Router Access Guards (AuthGuard, AdminGuard)
│   │   ├── interceptors/     # JWT Authorization Header Interceptor
│   │   ├── models/           # Typescript Interfaces matching Backend DTOs
│   │   └── services/         # API HTTP Services (Auth, Projects, Tasks, Logs)
│   └── src/styles.css        # Core custom layout & design system variables
│
├── db_schema.sql             # SQL DB Creation Script
└── taskmanager.postman_collection.json # API endpoints tests
```

---

## 🔐 Authentication, Roles, & Business Rules

### Role Privileges
1. **Admin** (`ADMIN`):
   - Access to full CRUD capabilities on Projects and Tasks.
   - Assignment of Tasks to Employees.
   - Access to the System Activity Logs auditing stream.
   - Visibility of all tasks across the company.
2. **Employee** (`EMPLOYEE`):
   - Access to view only tasks explicitly assigned to them.
   - Updating status and entering remarks/daily progress notes.
   - Cannot create, edit, or delete projects or tasks.

### Core Business Rules
- **Task Dates Constraints:** A Task's Due Date must be within its associated Project's Start Date and End Date.
- **Read-Only Completed Tasks:** Once a Task's status is set to `COMPLETED`, it becomes read-only for employees. Only admins can re-open or edit completed tasks.
- **Role Visibility Filter:** Employees only get their own assigned tasks returned on querying endpoints. Admins query all details.

### Validations & Exception Handling
- **Frontend Validations:** Implemented using Angular **Reactive Forms** (Validators: `required`, `maxlength`). Projects and tasks forms calculate date bounds dynamically and raise instant alerts.
- **Backend Validations:** Enforced using Spring Boot `jakarta.validation` annotations (e.g. `@NotBlank`, `@Size`, `@NotNull`). Service layer verifies date constraints and status changes.
- **Global Exception Handling:** `@RestControllerAdvice` traps exceptions (`ResourceNotFoundException`, `BadRequestException`, `UnauthorizedException`) and parses them into a standard JSON payload format containing exact field validation descriptions.

---

## 👥 Seeded Demo Accounts

On startup, H2 is automatically seeded with these demo credentials:

| Username | Password | Role | Description |
| :--- | :--- | :--- | :--- |
| **admin** | `admin123` | `ADMIN` | System administrator with full privileges |
| **john_doe** | `password123` | `EMPLOYEE` | Employee developer |
| **jane_smith** | `password123` | `EMPLOYEE` | Employee designer |
| **robert_lee** | `password123` | `EMPLOYEE` | Employee QA engineer |

---

## 🚀 How to Run the Application

### 1. Run the Spring Boot Backend
Ensure you have Java 17 and Maven installed:
```bash
cd backend
mvn spring-boot:run
```
- The server will run on `http://localhost:8080`.
- **H2 In-Memory Console:** Accessible at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:taskdb`, User: `sa`, Pass: `password`).

### 2. Run the Angular Frontend
Ensure you have Node.js (v24 or similar) installed:
```bash
cd frontend
npm install
npm run start
```
- The frontend will run on `http://localhost:4200`.

---

## 🧪 Testing REST APIs
We have provided a Postman collection at the root folder: `taskmanager.postman_collection.json`.
1. Open Postman, click **Import** and select the collection file.
2. Log in using `Login - Admin` or `Login - Employee` to receive a JWT.
3. Configure the `jwt_token` collection variable with the token value to authenticate all other requests.
