import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { Task } from '../../../core/models/models';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge/priority-badge.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, CdkDragHandle, PriorityBadgeComponent],
  template: `
    <div class="task-card" cdkDragHandle>
      <div class="card-header">
        <span class="task-title">{{ task.title }}</span>
        <button mat-icon-button class="delete-btn" (click)="onDelete.emit(task)" [id]="'task-del-' + task.id">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      <p class="task-desc" *ngIf="task.description">{{ task.description }}</p>
      <div class="card-footer">
        <app-priority-badge [priority]="task.priority"></app-priority-badge>
        <div class="task-meta">
          <div class="assignee" *ngIf="task.assigneeName">
            <div class="assignee-avatar">{{ task.assigneeName.slice(0, 2).toUpperCase() }}</div>
          </div>
          <span class="due-date" *ngIf="task.dueDate">
            <mat-icon>event</mat-icon>
            {{ task.dueDate | date:'MMM d' }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-card {
      background: #1e293b;
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      padding: 14px;
      cursor: grab;
      transition: box-shadow 0.2s ease, transform 0.2s ease;
      margin-bottom: 8px;

      &:hover {
        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        border-color: rgba(99,102,241,0.3);
      }

      &:active { cursor: grabbing; }
    }

    .card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }

    .task-title {
      font-size: 13px;
      font-weight: 500;
      color: #f1f5f9;
      line-height: 1.4;
      flex: 1;
    }

    .delete-btn {
      width: 24px !important;
      height: 24px !important;
      line-height: 24px !important;
      color: #64748b !important;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s ease;

      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }

    .task-card:hover .delete-btn { opacity: 1; }
    .delete-btn:hover { color: #ef4444 !important; }

    .task-desc {
      font-size: 12px;
      color: #64748b;
      line-height: 1.5;
      margin-bottom: 10px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .task-meta {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .assignee-avatar {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      font-weight: 700;
      color: white;
    }

    .due-date {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 11px;
      color: #64748b;

      mat-icon { font-size: 11px; width: 11px; height: 11px; }
    }
  `]
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() onDelete = new EventEmitter<Task>();
}
