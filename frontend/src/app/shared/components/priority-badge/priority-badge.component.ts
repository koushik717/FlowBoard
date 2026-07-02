import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="getBadgeClass()">
      {{ priority }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
    }
    .badge-high   { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
    .badge-medium { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .badge-low    { background: rgba(16, 185, 129, 0.15); color: #10b981; }
  `]
})
export class PriorityBadgeComponent {
  @Input() priority: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';

  getBadgeClass(): string {
    return `badge-${this.priority.toLowerCase()}`;
  }
}
