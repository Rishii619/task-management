import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { ActivityLogService } from '../../services/activity-log.service';
import { AuthService } from '../../services/auth.service';
import { ActivityLog, Task } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div>
          <h2>Welcome back, <span class="gradient-text">{{ currentUser?.fullName }}</span></h2>
          <p class="text-secondary">Here's an overview of your organization's projects and tasks.</p>
        </div>
      </div>

      <!-- Stat Cards -->
      <div class="stats-grid">
        <div class="glass-card stat-card border-indigo">
          <div class="stat-icon icon-indigo">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Total Projects</span>
            <span class="stat-value">{{ stats.totalProjects || 0 }}</span>
          </div>
        </div>

        <div class="glass-card stat-card border-blue">
          <div class="stat-icon icon-blue">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Assigned Tasks</span>
            <span class="stat-value">{{ stats.totalTasks || 0 }}</span>
          </div>
        </div>

        <div class="glass-card stat-card border-violet">
          <div class="stat-icon icon-violet">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Pending Tasks</span>
            <span class="stat-value">{{ stats.pendingTasks || 0 }}</span>
          </div>
        </div>

        <div class="glass-card stat-card border-emerald">
          <div class="stat-icon icon-emerald">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-label">Completed Tasks</span>
            <span class="stat-value">{{ stats.completedTasks || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- Detail Panels -->
      <div class="details-grid">
        <!-- Status Analytics Chart -->
        <div class="glass-card chart-panel">
          <h3>Task Completion Rate</h3>
          <div class="chart-container">
            <svg viewBox="0 0 120 120" class="circular-chart">
              <path class="circle-bg"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path class="circle"
                [attr.stroke-dasharray]="completionPercentage + ', 100'"
                d="M18 2.0845
                  a 15.9155 15.9155 0 0 1 0 31.831
                  a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.35" class="percentage">{{ completionPercentage }}%</text>
            </svg>
          </div>
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-color bullet-todo"></span> TODO: {{ stats.todoTasks || 0 }}</div>
            <div class="legend-item"><span class="legend-color bullet-progress"></span> IN PROGRESS: {{ stats.inProgressTasks || 0 }}</div>
            <div class="legend-item"><span class="legend-color bullet-completed"></span> COMPLETED: {{ stats.completedTasks || 0 }}</div>
          </div>
        </div>

        <!-- Recent Activities (Admin) / Tasks Due Soon (Employee) -->
        <div class="glass-card list-panel">
          <h3 *ngIf="isAdmin">Recent System Activity</h3>
          <h3 *ngIf="!isAdmin">Tasks Due Soon</h3>
          
          <!-- Admin logs list -->
          <div *ngIf="isAdmin" class="activity-list">
            <div *ngFor="let log of logs" class="activity-item">
              <div class="activity-marker"></div>
              <div class="activity-content">
                <span class="activity-title">{{ log.details }}</span>
                <span class="activity-meta">by {{ log.username }} • {{ log.timestamp | date:'short' }}</span>
              </div>
            </div>
            <div *ngIf="logs.length === 0" class="empty-state">No recent activities.</div>
          </div>

          <!-- Employee upcoming tasks -->
          <div *ngIf="!isAdmin" class="task-due-list">
            <div *ngFor="let t of dueSoonTasks" class="due-task-item">
              <div class="due-task-details">
                <span class="due-task-name">{{ t.name }}</span>
                <span class="due-task-project">{{ t.projectName }}</span>
              </div>
              <span class="badge" [class.badge-high]="t.priority === 'HIGH'" [class.badge-medium]="t.priority === 'MEDIUM'" [class.badge-low]="t.priority === 'LOW'">
                {{ t.priority }}
              </span>
              <span class="due-task-date">Due: {{ t.dueDate | date:'mediumDate' }}</span>
            </div>
            <div *ngIf="dueSoonTasks.length === 0" class="empty-state">No urgent upcoming tasks!</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .dashboard-header {
      margin-bottom: 8px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
    }

    @media (max-width: 1200px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px;
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .icon-indigo { background-color: rgba(99, 102, 241, 0.12); color: #818cf8; }
    .icon-blue { background-color: rgba(59, 130, 246, 0.12); color: #60a5fa; }
    .icon-violet { background-color: rgba(139, 92, 246, 0.12); color: #a78bfa; }
    .icon-emerald { background-color: rgba(16, 185, 129, 0.12); color: #34d399; }

    .border-indigo { border-left: 4px solid #6366f1; }
    .border-blue { border-left: 4px solid #3b82f6; }
    .border-violet { border-left: 4px solid #8b5cf6; }
    .border-emerald { border-left: 4px solid #10b981; }

    .stat-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-label {
      font-size: 0.85rem;
      color: var(--text-secondary);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #ffffff;
      line-height: 1;
    }

    .details-grid {
      display: grid;
      grid-template-columns: 350px 1fr;
      gap: 24px;
    }

    @media (max-width: 1024px) {
      .details-grid {
        grid-template-columns: 1fr;
      }
    }

    .chart-panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      min-height: 380px;
    }

    .chart-container {
      width: 180px;
      height: 180px;
      position: relative;
      margin: 20px 0;
    }

    .circular-chart {
      display: block;
      max-width: 100%;
      max-height: 100%;
    }

    .circle-bg {
      fill: none;
      stroke: var(--bg-tertiary);
      stroke-width: 2.8;
    }

    .circle {
      fill: none;
      stroke: var(--color-success);
      stroke-width: 2.8;
      stroke-linecap: round;
      transition: stroke-dasharray 0.3s ease;
    }

    .percentage {
      fill: #ffffff;
      font-family: var(--font-family);
      font-size: 7px;
      font-weight: 700;
      text-anchor: middle;
    }

    .chart-legend {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      font-size: 0.85rem;
      color: var(--text-secondary);
      gap: 10px;
    }

    .legend-color {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .bullet-todo { background-color: var(--color-info); }
    .bullet-progress { background-color: var(--color-primary); }
    .bullet-completed { background-color: var(--color-success); }

    .list-panel {
      min-height: 380px;
      display: flex;
      flex-direction: column;
    }

    .list-panel h3 {
      margin-bottom: 20px;
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
    }

    .activity-item {
      display: flex;
      gap: 16px;
      position: relative;
      padding-bottom: 8px;
    }

    .activity-item::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 14px;
      bottom: -14px;
      width: 1px;
      background-color: var(--glass-border);
    }

    .activity-item:last-child::before {
      display: none;
    }

    .activity-marker {
      width: 15px;
      height: 15px;
      border-radius: 50%;
      border: 3px solid var(--color-primary);
      background-color: var(--bg-primary);
      z-index: 10;
      margin-top: 4px;
    }

    .activity-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .activity-title {
      font-size: 0.95rem;
      font-weight: 500;
      color: #ffffff;
    }

    .activity-meta {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .task-due-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
    }

    .due-task-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-radius: var(--border-radius-sm);
      background-color: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--glass-border);
      gap: 12px;
      flex-wrap: wrap;
    }

    .due-task-details {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 150px;
    }

    .due-task-name {
      font-size: 0.95rem;
      font-weight: 600;
      color: #ffffff;
    }

    .due-task-project {
      font-size: 0.75rem;
      color: var(--text-secondary);
    }

    .due-task-date {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .empty-state {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;
      font-size: 0.9rem;
      color: var(--text-muted);
      border: 1px dashed var(--glass-border);
      border-radius: var(--border-radius-sm);
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: any = {};
  logs: ActivityLog[] = [];
  dueSoonTasks: Task[] = [];
  completionPercentage = 0;

  constructor(
    private taskService: TaskService,
    private logService: ActivityLogService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    if (this.isAdmin) {
      this.loadLogs();
    } else {
      this.loadDueSoonTasks();
    }
  }

  get currentUser() {
    return this.authService.currentUserValue;
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  loadStats(): void {
    this.taskService.getDashboardStats().subscribe({
      next: data => {
        this.stats = data;
        const total = data.totalTasks || 0;
        const completed = data.completedTasks || 0;
        this.completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      }
    });
  }

  loadLogs(): void {
    this.logService.getActivityLogs(0, 5).subscribe({
      next: res => {
        this.logs = res.content;
      }
    });
  }

  loadDueSoonTasks(): void {
    // Fetch upcoming tasks for the logged in employee, sort by due date
    this.taskService.getTasks(undefined, undefined, undefined, 'ALL', 'ALL', 0, 5, 'dueDate', 'asc').subscribe({
      next: res => {
        // filter out completed tasks
        this.dueSoonTasks = res.content.filter(t => t.status !== 'COMPLETED');
      }
    });
  }
}
