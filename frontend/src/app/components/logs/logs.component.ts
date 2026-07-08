import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivityLogService } from '../../services/activity-log.service';
import { ActivityLog } from '../../models';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="logs-container">
      <div class="page-header">
        <div>
          <h2>System Activity Logs</h2>
          <p class="text-secondary">Audit trail and logs of all actions performed in the system.</p>
        </div>
      </div>

      <!-- Logs list -->
      <div class="glass-card table-panel">
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th style="width: 80px;">Log ID</th>
                <th style="width: 150px;">Action Type</th>
                <th style="width: 150px;">User</th>
                <th>Details</th>
                <th style="width: 200px;">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let log of logs">
                <td>#{{ log.id }}</td>
                <td>
                  <span class="badge" [class.badge-action]="log.action !== 'USER_LOGIN'" [class.badge-login]="log.action === 'USER_LOGIN'">
                    {{ log.action }}
                  </span>
                </td>
                <td class="font-semibold">{{ log.username }}</td>
                <td>{{ log.details }}</td>
                <td class="text-muted">{{ log.timestamp | date:'medium' }}</td>
              </tr>
              <tr *ngIf="logs.length === 0">
                <td colspan="5" class="text-center py-8 text-secondary">
                  No activity logs found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination-container" *ngIf="totalElements > 0">
          <span class="pagination-info">
            Showing {{ pageIndex * pageSize + 1 }} to {{ min( (pageIndex + 1) * pageSize, totalElements) }} of {{ totalElements }} log entries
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
    </div>
  `,
  styles: [`
    .logs-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .page-header {
      margin-bottom: 8px;
    }

    .table-panel {
      padding: 0;
    }

    .font-semibold {
      font-weight: 600;
      color: #ffffff;
    }

    .badge-action {
      background-color: rgba(99, 102, 241, 0.15);
      color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.3);
    }

    .badge-login {
      background-color: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .py-8 {
      padding-top: 32px;
      padding-bottom: 32px;
    }

    .text-center {
      text-align: center;
    }

    .text-muted {
      color: var(--text-muted);
    }
  `]
})
export class LogsComponent implements OnInit {
  logs: ActivityLog[] = [];
  pageIndex = 0;
  pageSize = 20;
  totalPages = 0;
  totalElements = 0;

  constructor(private logService: ActivityLogService) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.logService.getActivityLogs(this.pageIndex, this.pageSize).subscribe({
      next: res => {
        this.logs = res.content;
        this.totalPages = res.totalPages;
        this.totalElements = res.totalElements;
      }
    });
  }

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.loadLogs();
  }

  get pageArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}
