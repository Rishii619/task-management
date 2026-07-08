import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { Project, Task, User } from '../../models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="tasks-container">
      <div class="page-header">
        <div>
          <h2>Work Tasks Management</h2>
          <p class="text-secondary">Track, assign, and update task workflow states.</p>
        </div>
        <button *ngIf="isAdmin" class="btn btn-primary" (click)="openAddModal()">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>Create Task</span>
        </button>
      </div>

      <!-- Filters Panel -->
      <div class="glass-card filter-bar">
        <div class="filter-inputs">
          <div class="form-group search-box">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Search tasks..."
              [(ngModel)]="searchQuery" 
              (ngModelChange)="onFilterChange()"
            />
          </div>
          
          <div class="form-group select-box">
            <select class="form-control" [(ngModel)]="projectFilter" (ngModelChange)="onFilterChange()">
              <option [value]="0">All Projects</option>
              <option *ngFor="let proj of projectsList" [value]="proj.id">{{ proj.name }}</option>
            </select>
          </div>

          <div *ngIf="isAdmin" class="form-group select-box">
            <select class="form-control" [(ngModel)]="employeeFilter" (ngModelChange)="onFilterChange()">
              <option [value]="0">All Employees</option>
              <option *ngFor="let emp of employeesList" [value]="emp.id">{{ emp.fullName }}</option>
            </select>
          </div>

          <div class="form-group select-box-sm">
            <select class="form-control" [(ngModel)]="priorityFilter" (ngModelChange)="onFilterChange()">
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div class="form-group select-box-sm">
            <select class="form-control" [(ngModel)]="statusFilter" (ngModelChange)="onFilterChange()">
              <option value="ALL">All Statuses</option>
              <option value="TODO">Todo</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Tasks Grid/Table -->
      <div class="glass-card table-panel">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th (click)="sort('id')" class="sortable">ID <span class="sort-icon">{{ getSortIcon('id') }}</span></th>
                <th (click)="sort('name')" class="sortable">Task Name <span class="sort-icon">{{ getSortIcon('name') }}</span></th>
                <th>Project</th>
                <th>Assigned To</th>
                <th (click)="sort('priority')" class="sortable">Priority <span class="sort-icon">{{ getSortIcon('priority') }}</span></th>
                <th (click)="sort('status')" class="sortable">Status <span class="sort-icon">{{ getSortIcon('status') }}</span></th>
                <th (click)="sort('dueDate')" class="sortable">Due Date <span class="sort-icon">{{ getSortIcon('dueDate') }}</span></th>
                <th>Remarks</th>
                <th style="width: 140px;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of tasks">
                <td>#{{ t.id }}</td>
                <td class="font-semibold">{{ t.name }}</td>
                <td>{{ t.projectName }}</td>
                <td>{{ t.assignedEmployeeName || 'Unassigned' }}</td>
                <td>
                  <span class="badge" [class.badge-high]="t.priority === 'HIGH'" [class.badge-medium]="t.priority === 'MEDIUM'" [class.badge-low]="t.priority === 'LOW'">
                    {{ t.priority }}
                  </span>
                </td>
                <td>
                  <span class="badge" [class.badge-planned]="t.status === 'TODO'" [class.badge-progress]="t.status === 'IN_PROGRESS'" [class.badge-completed]="t.status === 'COMPLETED'">
                    {{ t.status }}
                  </span>
                </td>
                <td>{{ t.dueDate | date:'mediumDate' }}</td>
                <td class="remarks-cell" [title]="t.remarks || ''">{{ t.remarks || '-' }}</td>
                <td>
                  <div class="action-buttons">
                    <!-- Admin Full Actions -->
                    <ng-container *ngIf="isAdmin">
                      <button class="action-btn edit-btn" (click)="openEditModal(t)" title="Edit Task">
                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                        </svg>
                      </button>
                      <button class="action-btn delete-btn" (click)="onDelete(t)" title="Delete Task">
                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </ng-container>

                    <!-- Employee Actions -->
                    <ng-container *ngIf="!isAdmin">
                      <!-- Enabled if not COMPLETED -->
                      <button 
                        class="btn btn-secondary btn-sm" 
                        [disabled]="t.status === 'COMPLETED'"
                        (click)="openStatusUpdateModal(t)"
                        title="Update Task Status"
                      >
                        Update
                      </button>
                    </ng-container>
                  </div>
                </td>
              </tr>
              <tr *ngIf="tasks.length === 0">
                <td colspan="9" class="text-center py-8 text-secondary">
                  No tasks found matching the criteria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination-container" *ngIf="totalElements > 0">
          <span class="pagination-info">
            Showing {{ pageIndex * pageSize + 1 }} to {{ min( (pageIndex + 1) * pageSize, totalElements) }} of {{ totalElements }} tasks
          </span>
          <div class="pagination-controls">
            <button class="pagination-btn" [disabled]="pageIndex === 0" (click)="onPageChange(pageIndex - 1)">
              &laquo;
            </button>
            <button 
              *ngFor="let page of pageArray" 
              class="pagination-btn" 
              [class.active]="page === pageIndex" 
              (click)="onPageChange(page)"
            >
              {{ page + 1 }}
            </button>
            <button class="pagination-btn" [disabled]="pageIndex >= totalPages - 1" (click)="onPageChange(pageIndex + 1)">
              &raquo;
            </button>
          </div>
        </div>
      </div>

      <!-- Add/Edit Task Modal (Admin Only) -->
      <div class="modal-overlay" *ngIf="modalOpen">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ isEditMode ? 'Edit Task Details' : 'Create New Task' }}</h3>
            <button class="modal-close" (click)="closeModal()">&times;</button>
          </div>
          
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
            <div class="modal-body">
              <div *ngIf="modalError" class="alert alert-danger">
                <span>{{ modalError }}</span>
              </div>

              <div class="form-group">
                <label class="form-label" for="task-name">Task Name</label>
                <input 
                  id="task-name" 
                  type="text" 
                  formControlName="name" 
                  class="form-control"
                  placeholder="e.g. Design Login Schema"
                  [class.is-invalid]="submitted && f['name'].errors"
                />
                <div *ngIf="submitted && f['name'].errors" class="invalid-feedback">
                  <span *ngIf="f['name'].errors['required']">Task Name is required</span>
                  <span *ngIf="f['name'].errors['maxlength']">Task Name must not exceed 100 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="task-project">Project</label>
                <select 
                  id="task-project" 
                  formControlName="projectId" 
                  class="form-control"
                  [class.is-invalid]="submitted && f['projectId'].errors"
                >
                  <option value="" disabled>Select Project</option>
                  <option *ngFor="let p of projectsList" [value]="p.id">{{ p.name }}</option>
                </select>
                <div *ngIf="submitted && f['projectId'].errors" class="invalid-feedback">
                  <span *ngIf="f['projectId'].errors['required']">Project is required</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="task-assigned">Assigned Employee</label>
                <select 
                  id="task-assigned" 
                  formControlName="assignedEmployeeId" 
                  class="form-control"
                >
                  <option [value]="null">Unassigned</option>
                  <option *ngFor="let emp of employeesList" [value]="emp.id">{{ emp.fullName }}</option>
                </select>
              </div>

              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="task-priority">Priority</label>
                  <select 
                    id="task-priority" 
                    formControlName="priority" 
                    class="form-control"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label" for="task-status">Status</label>
                  <select 
                    id="task-status" 
                    formControlName="status" 
                    class="form-control"
                  >
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="task-due">Due Date</label>
                <input 
                  id="task-due" 
                  type="date" 
                  formControlName="dueDate" 
                  class="form-control"
                  [class.is-invalid]="submitted && f['dueDate'].errors"
                />
                <div *ngIf="submitted && f['dueDate'].errors" class="invalid-feedback">
                  <span *ngIf="f['dueDate'].errors['required']">Due Date is required</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="task-remarks">Remarks</label>
                <textarea 
                  id="task-remarks" 
                  formControlName="remarks" 
                  class="form-control" 
                  rows="3"
                  placeholder="Task context or logs..."
                ></textarea>
                <div *ngIf="submitted && f['remarks'].errors" class="invalid-feedback">
                  <span *ngIf="f['remarks'].errors['maxlength']">Remarks cannot exceed 500 characters</span>
                </div>
              </div>
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">{{ isEditMode ? 'Save Changes' : 'Create' }}</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Update Status Modal (Employee Action) -->
      <div class="modal-overlay" *ngIf="statusModalOpen">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">Update Status & Remarks</h3>
            <button class="modal-close" (click)="closeStatusModal()">&times;</button>
          </div>
          
          <form [formGroup]="statusForm" (ngSubmit)="onSubmitStatusUpdate()">
            <div class="modal-body">
              <div *ngIf="modalError" class="alert alert-danger">
                <span>{{ modalError }}</span>
              </div>

              <p class="mb-4">Task: <strong>{{ selectedTaskName }}</strong></p>

              <div class="form-group">
                <label class="form-label" for="status-update">Status</label>
                <select 
                  id="status-update" 
                  formControlName="status" 
                  class="form-control"
                >
                  <option value="TODO">Todo</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="status-remarks">Remarks / Daily Log</label>
                <textarea 
                  id="status-remarks" 
                  formControlName="remarks" 
                  class="form-control" 
                  rows="4"
                  placeholder="Describe your progress or write final notes..."
                  [class.is-invalid]="statusSubmitted && statusForm.controls['remarks'].errors"
                ></textarea>
                <div *ngIf="statusSubmitted && statusForm.controls['remarks'].errors" class="invalid-feedback">
                  <span *ngIf="statusForm.controls['remarks'].errors['maxlength']">Remarks cannot exceed 500 characters</span>
                </div>
              </div>
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeStatusModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Update Status</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .filter-bar {
      padding: 16px 20px;
    }

    .filter-inputs {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .search-box {
      flex: 1;
      min-width: 200px;
      margin-bottom: 0;
    }

    .select-box {
      width: 180px;
      margin-bottom: 0;
    }

    .select-box-sm {
      width: 140px;
      margin-bottom: 0;
    }

    .table-panel {
      padding: 0;
    }

    .sortable {
      cursor: pointer;
      user-select: none;
    }

    .sort-icon {
      font-size: 0.75rem;
      margin-left: 4px;
      display: inline-block;
      vertical-align: middle;
    }

    .remarks-cell {
      max-width: 200px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .action-btn {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      border: 1px solid var(--glass-border);
      background-color: transparent;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition-smooth);
    }

    .edit-btn:hover {
      background-color: rgba(99, 102, 241, 0.15);
      color: #818cf8;
      border-color: rgba(99, 102, 241, 0.3);
    }

    .delete-btn:hover {
      background-color: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border-color: rgba(239, 68, 68, 0.3);
    }

    .font-semibold {
      font-weight: 600;
      color: #ffffff;
    }

    .mb-4 {
      margin-bottom: 16px;
    }

    .py-8 {
      padding-top: 32px;
      padding-bottom: 32px;
    }

    .text-center {
      text-align: center;
    }

    .is-invalid {
      border-color: var(--color-danger) !important;
    }
  `]
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  projectsList: Project[] = [];
  employeesList: User[] = [];

  // Search & Filter state
  searchQuery = '';
  projectFilter = 0;
  employeeFilter = 0;
  priorityFilter = 'ALL';
  statusFilter = 'ALL';

  // Pagination & Sorting state
  pageIndex = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  sortBy = 'id';
  sortDir = 'desc';

  // Modals state
  modalOpen = false;
  isEditMode = false;
  selectedTaskId?: number;
  taskForm!: FormGroup;
  submitted = false;
  modalError = '';

  // Employee update modal state
  statusModalOpen = false;
  statusForm!: FormGroup;
  statusSubmitted = false;
  selectedTaskName = '';

  constructor(
    private taskService: TaskService,
    private projectService: ProjectService,
    private authService: AuthService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadFilterOptions();
    this.initForm();
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get f() { return this.taskForm.controls; }

  initForm(): void {
    this.taskForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      projectId: ['', Validators.required],
      assignedEmployeeId: [null],
      priority: ['MEDIUM', Validators.required],
      status: ['TODO', Validators.required],
      dueDate: ['', Validators.required],
      remarks: ['', [Validators.maxLength(500)]]
    });

    this.statusForm = this.formBuilder.group({
      status: ['TODO', Validators.required],
      remarks: ['', [Validators.maxLength(500)]]
    });
  }

  loadTasks(): void {
    this.taskService.getTasks(
      this.searchQuery,
      this.projectFilter > 0 ? this.projectFilter : undefined,
      this.employeeFilter > 0 ? this.employeeFilter : undefined,
      this.priorityFilter,
      this.statusFilter,
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortDir
    ).subscribe({
      next: res => {
        this.tasks = res.content;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
      }
    });
  }

  loadFilterOptions(): void {
    // Load all projects for dropdown (limit 1000 items)
    this.projectService.getProjects(undefined, 'ALL', 0, 1000).subscribe({
      next: res => this.projectsList = res.content
    });

    if (this.isAdmin) {
      this.authService.getEmployees().subscribe({
        next: data => this.employeesList = data
      });
    }
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadTasks();
  }

  sort(field: string): void {
    if (this.sortBy === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDir = 'asc';
    }
    this.loadTasks();
  }

  getSortIcon(field: string): string {
    if (this.sortBy !== field) return '↕';
    return this.sortDir === 'asc' ? '▲' : '▼';
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadTasks();
  }

  get pageArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.submitted = false;
    this.modalError = '';
    this.taskForm.reset({
      name: '',
      projectId: '',
      assignedEmployeeId: null,
      priority: 'MEDIUM',
      status: 'TODO',
      dueDate: '',
      remarks: ''
    });
    this.modalOpen = true;
  }

  openEditModal(task: Task): void {
    this.isEditMode = true;
    this.submitted = false;
    this.modalError = '';
    this.selectedTaskId = task.id;
    this.taskForm.patchValue({
      name: task.name,
      projectId: task.projectId,
      assignedEmployeeId: task.assignedEmployeeId,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      remarks: task.remarks || ''
    });
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
  }

  onSubmit(): void {
    this.submitted = true;
    this.modalError = '';

    if (this.taskForm.invalid) {
      return;
    }

    const payload = { ...this.taskForm.value };
    if (payload.assignedEmployeeId === 'null' || payload.assignedEmployeeId === '') {
      payload.assignedEmployeeId = null;
    }

    // Business Rule Check: Task due date cannot exceed project end date
    const project = this.projectsList.find(p => p.id === +payload.projectId);
    if (project) {
      const taskDue = new Date(payload.dueDate);
      const projStart = new Date(project.startDate);
      const projEnd = new Date(project.endDate);

      if (taskDue > projEnd) {
        this.modalError = `Task Due Date cannot exceed Project End Date (${project.endDate})`;
        return;
      }
      if (taskDue < projStart) {
        this.modalError = `Task Due Date cannot be before Project Start Date (${project.startDate})`;
        return;
      }
    }

    if (this.isEditMode && this.selectedTaskId) {
      this.taskService.updateTask(this.selectedTaskId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadTasks();
        },
        error: err => {
          this.modalError = err.error?.message || 'Failed to update task.';
        }
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadTasks();
        },
        error: err => {
          this.modalError = err.error?.message || 'Failed to create task.';
        }
      });
    }
  }

  onDelete(task: Task): void {
    if (confirm(`Are you sure you want to delete task: "${task.name}"?`)) {
      if (task.id) {
        this.taskService.deleteTask(task.id).subscribe({
          next: () => {
            this.loadTasks();
          },
          error: err => {
            alert(err.error?.message || 'Failed to delete task.');
          }
        });
      }
    }
  }

  // Employee actions
  openStatusUpdateModal(task: Task): void {
    this.statusSubmitted = false;
    this.modalError = '';
    this.selectedTaskId = task.id;
    this.selectedTaskName = task.name;
    this.statusForm.patchValue({
      status: task.status,
      remarks: task.remarks || ''
    });
    this.statusModalOpen = true;
  }

  closeStatusUpdateModal(): void {
    this.statusModalOpen = false;
  }

  closeStatusModal(): void {
    this.statusModalOpen = false;
  }

  onSubmitStatusUpdate(): void {
    this.statusSubmitted = true;
    this.modalError = '';

    if (this.statusForm.invalid) {
      return;
    }

    if (this.selectedTaskId) {
      this.taskService.updateTaskStatus(this.selectedTaskId, this.statusForm.value).subscribe({
        next: () => {
          this.closeStatusModal();
          this.loadTasks();
        },
        error: err => {
          this.modalError = err.error?.message || 'Failed to update status.';
        }
      });
    }
  }
}
