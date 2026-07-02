import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  BarController,
  DoughnutController
} from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardStats, Task } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';

Chart.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, BarController, DoughnutController);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    BaseChartDirective,
    StatCardComponent,
    PriorityBadgeComponent,
    SpinnerComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private snackBar = inject(MatSnackBar);

  isLoading = signal(true);
  stats = signal<DashboardStats | null>(null);

  displayedColumns = ['title', 'project', 'status', 'priority', 'dueDate'];

  barChartData = signal<ChartData<'bar'>>({
    labels: ['TODO', 'In Progress', 'Review', 'Done'],
    datasets: [{
      label: 'Tasks',
      data: [0, 0, 0, 0],
      backgroundColor: [
        'rgba(148, 163, 184, 0.6)',
        'rgba(6, 182, 212, 0.6)',
        'rgba(168, 85, 247, 0.6)',
        'rgba(16, 185, 129, 0.6)',
      ],
      borderColor: [
        '#94a3b8',
        '#06b6d4',
        '#a855f7',
        '#10b981',
      ],
      borderWidth: 1,
      borderRadius: 8,
    }]
  });

  doughnutChartData = signal<ChartData<'doughnut'>>({
    labels: ['Low', 'Medium', 'High'],
    datasets: [{
      data: [0, 0, 0],
      backgroundColor: ['rgba(16,185,129,0.7)', 'rgba(245,158,11,0.7)', 'rgba(239,68,68,0.7)'],
      borderColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderWidth: 2,
      hoverOffset: 8,
    }]
  });

  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', stepSize: 1 } }
    }
  };

  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: { color: '#94a3b8', padding: 16, font: { size: 12 } }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      }
    },
    cutout: '70%'
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.barChartData.set({
          ...this.barChartData(),
          datasets: [{
            ...this.barChartData().datasets[0],
            data: [data.todoTasks, data.inProgressTasks, data.reviewTasks, data.completedTasks]
          }]
        });
        this.doughnutChartData.set({
          ...this.doughnutChartData(),
          datasets: [{
            ...this.doughnutChartData().datasets[0],
            data: [data.tasksByPriority.low, data.tasksByPriority.medium, data.tasksByPriority.high]
          }]
        });
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load dashboard data', 'Dismiss', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  getStatusClass(status: string): string {
    return `badge-${status.toLowerCase().replace('_', '-')}`;
  }
}
