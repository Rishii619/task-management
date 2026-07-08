import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { Project } from '../../models';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="projects-container">
      <div class="page-header">
        <div>
          <h2>Projects Catalog</h2>
          <p class="text-secondary">Manage and track your corporate projects lifecycle.</p>
        </div>
        <button *ngIf="isAdmin" class="btn btn-primary" (click)="openAddModal()">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>Add Project</span>
        </button>
      </div>

      <!-- Filters Panel -->
      <div class="glass-card filter-bar">
        <div class="filter-inputs">
          <div class="form-group search-box">
            <input 
              type="text" 
              class="form-control" 
              placeholder="Search by project name or client..."
              [(ngModel)]="searchQuery" 
              (ngModelChange)="onSearchChange()"
            />
          </div>
          <div class="form-group select-box">
            <select class="form-control" [(ngModel)]="statusFilter" (ngModelChange)="loadProjects()">
              <option value="ALL">All Statuses</option>
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Projects Grid/Table -->
      <div class="glass-card table-panel">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th (click)="sort('id')" class="sortable">ID <span class="sort-icon">{{ getSortIcon('id') }}</span></th>
                <th (click)="sort('name')" class="sortable">Project Name <span class="sort-icon">{{ getSortIcon('name') }}</span></th>
                <th (click)="sort('clientName')" class="sortable">Client <span class="sort-icon">{{ getSortIcon('clientName') }}</span></th>
                <th (click)="sort('startDate')" class="sortable">Start Date <span class="sort-icon">{{ getSortIcon('startDate') }}</span></th>
                <th (click)="sort('endDate')" class="sortable">End Date <span class="sort-icon">{{ getSortIcon('endDate') }}</span></th>
                <th (click)="sort('status')" class="sortable">Status <span class="sort-icon">{{ getSortIcon('status') }}</span></th>
                <th *ngIf="isAdmin" style="width: 120px;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of projects">
                <td>#{{ p.id }}</td>
                <td class="font-semibold">{{ p.name }}</td>
                <td>{{ p.clientName }}</td>
                <td>{{ p.startDate | date:'mediumDate' }}</td>
                <td>{{ p.endDate | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [class.badge-planned]="p.status === 'PLANNED'" [class.badge-progress]="p.status === 'IN_PROGRESS'" [class.badge-completed]="p.status === 'COMPLETED'" [class.badge-hold]="p.status === 'ON_HOLD'">
                    {{ p.status }}
                  </span>
                </td>
                <td *ngIf="isAdmin">
                  <div class="action-buttons">
                    <button class="action-btn edit-btn" (click)="openEditModal(p)" title="Edit Project">
                      <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                      </svg>
                    </button>
                    <button class="action-btn delete-btn" (click)="onDelete(p)" title="Delete Project">
                      <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="projects.length === 0">
                <td [attr.colspan]="isAdmin ? 7 : 6" class="text-center py-8 text-secondary">
                  No projects found matching the criteria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination-container" *ngIf="totalElements > 0">
          <span class="pagination-info">
            Showing {{ pageIndex * pageSize + 1 }} to {{ min( (pageIndex + 1) * pageSize, totalElements) }} of {{ totalElements }} projects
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

      <!-- Add/Edit Modal -->
      <div class="modal-overlay" *ngIf="modalOpen">
        <div class="modal-content">
          <div class="modal-header">
            <h3 class="modal-title">{{ isEditMode ? 'Edit Project' : 'Create Project' }}</h3>
            <button class="modal-close" (click)="closeModal()">&times;</button>
          </div>
          
          <form [formGroup]="projectForm" (ngSubmit)="onSubmit()">
            <div class="modal-body">
              <div *ngIf="modalError" class="alert alert-danger">
                <span>{{ modalError }}</span>
              </div>

              <div class="form-group">
                <label class="form-label" for="proj-name">Project Name</label>
                <input 
                  id="proj-name" 
                  type="text" 
                  formControlName="name" 
                  class="form-control"
                  placeholder="e.g. Website Overhaul"
                  [class.is-invalid]="submitted && f['name'].errors"
                />
                <div *ngIf="submitted && f['name'].errors" class="invalid-feedback">
                  <span *ngIf="f['name'].errors['required']">Project Name is required</span>
                  <span *ngIf="f['name'].errors['maxlength']">Project Name cannot exceed 100 characters</span>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="proj-client">Client Name</label>
                <input 
                  id="proj-client" 
                  type="text" 
                  formControlName="clientName" 
                  class="form-control"
                  placeholder="e.g. Apple Inc."
                  [class.is-invalid]="submitted && f['clientName'].errors"
                />
                <div *ngIf="submitted && f['clientName'].errors" class="invalid-feedback">
                  <span *ngIf="f['clientName'].errors['required']">Client Name is required</span>
                  <span *ngIf="f['clientName'].errors['maxlength']">Client Name cannot exceed 100 characters</span>
                </div>
              </div>

              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label" for="proj-start">Start Date</label>
                  <input 
                    id="proj-start" 
                    type="date" 
                    formControlName="startDate" 
                    class="form-control"
                    [class.is-invalid]="submitted && f['startDate'].errors"
                  />
                  <div *ngIf="submitted && f['startDate'].errors" class="invalid-feedback">
                    <span *ngIf="f['startDate'].errors['required']">Start Date is required</span>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="proj-end">End Date</label>
                  <input 
                    id="proj-end" 
                    type="date" 
                    formControlName="endDate" 
                    class="form-control"
                    [class.is-invalid]="submitted && f['endDate'].errors"
                  />
                  <div *ngIf="submitted && f['endDate'].errors" class="invalid-feedback">
                    <span *ngIf="f['endDate'].errors['required']">End Date is required</span>
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="proj-status">Status</label>
                <select 
                  id="proj-status" 
                  formControlName="status" 
                  class="form-control"
                  [class.is-invalid]="submitted && f['status'].errors"
                >
                  <option value="PLANNED">Planned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ON_HOLD">On Hold</option>
                </select>
                <div *ngIf="submitted && f['status'].errors" class="invalid-feedback">
                  <span *ngIf="f['status'].errors['required']">Status is required</span>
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
    </div>
  `,
  styles: [`
    .projects-container {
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
      min-width: 250px;
      margin-bottom: 0;
    }

    .select-box {
      width: 200px;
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
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  
  // Search, Sort & Paginate variables
  searchQuery = '';
  statusFilter = 'ALL';
  pageIndex = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;
  sortBy = 'id';
  sortDir = 'desc';

  // Modal variables
  modalOpen = false;
  isEditMode = false;
  selectedProjectId?: number;
  projectForm!: FormGroup;
  submitted = false;
  modalError = '';

  constructor(
    private projectService: ProjectService,
    private authService: AuthService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.initForm();
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  get f() { return this.projectForm.controls; }

  initForm(): void {
    this.projectForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      clientName: ['', [Validators.required, Validators.maxLength(100)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      status: ['PLANNED', Validators.required]
    });
  }

  loadProjects(): void {
    this.projectService.getProjects(
      this.searchQuery,
      this.statusFilter,
      this.pageIndex,
      this.pageSize,
      this.sortBy,
      this.sortDir
    ).subscribe({
      next: res => {
        this.projects = res.content;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
      }
    });
  }

  onSearchChange(): void {
    this.pageIndex = 0;
    this.loadProjects();
  }

  sort(field: string): void {
    if (this.sortBy === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDir = 'asc';
    }
    this.loadProjects();
  }

  getSortIcon(field: string): string {
    if (this.sortBy !== field) return '↕';
    return this.sortDir === 'asc' ? '▲' : '▼';
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadProjects();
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
    this.projectForm.reset({
      name: '',
      clientName: '',
      startDate: '',
      endDate: '',
      status: 'PLANNED'
    });
    this.modalOpen = true;
  }

  openEditModal(project: Project): void {
    this.isEditMode = true;
    this.submitted = false;
    this.modalError = '';
    this.selectedProjectId = project.id;
    this.projectForm.patchValue({
      name: project.name,
      clientName: project.clientName,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status
    });
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
  }

  onSubmit(): void {
    this.submitted = true;
    this.modalError = '';

    if (this.projectForm.invalid) {
      return;
    }

    // Validate date logic
    const start = new Date(this.projectForm.value.startDate);
    const end = new Date(this.projectForm.value.endDate);
    if (start > end) {
      this.modalError = 'Start Date cannot be after End Date';
      return;
    }

    const payload = this.projectForm.value;

    if (this.isEditMode && this.selectedProjectId) {
      this.projectService.updateProject(this.selectedProjectId, payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadProjects();
        },
        error: err => {
          this.modalError = err.error?.message || 'Failed to update project.';
        }
      });
    } else {
      this.projectService.createProject(payload).subscribe({
        next: () => {
          this.closeModal();
          this.loadProjects();
        },
        error: err => {
          this.modalError = err.error?.message || 'Failed to create project.';
        }
      });
    }
  }

  onDelete(project: Project): void {
    if (confirm(`Are you sure you want to delete project: "${project.name}"?\nThis will also delete ALL associated tasks!`)) {
      if (project.id) {
        this.projectService.deleteProject(project.id).subscribe({
          next: () => {
            this.loadProjects();
          },
          error: err => {
            alert(err.error?.message || 'Failed to delete project.');
          }
        });
      }
    }
  }
}
