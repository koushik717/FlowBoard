import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { forkJoin } from 'rxjs';
import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { UserService } from '../../core/services/user.service';
import { Task, Project, User } from '../../core/models/models';
import { TaskCardComponent } from './task-card/task-card.component';
import { TaskFormDialogComponent } from './task-form-dialog/task-form-dialog.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';

interface Column {
  id: string;
  label: string;
  status: Task['status'];
  gradient: string;
  icon: string;
  tasks: Task[];
}

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    DragDropModule,
    TaskCardComponent,
    SpinnerComponent
  ],
  templateUrl: './board.component.html',
  styleUrl: './board.component.scss'
})
export class BoardComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  isLoading = signal(true);
  projects = signal<Project[]>([]);
  users = signal<User[]>([]);

  columns = signal<Column[]>([
    { id: 'todo',        label: 'TODO',        status: 'TODO',        gradient: 'linear-gradient(135deg,#475569,#334155)', icon: 'radio_button_unchecked', tasks: [] },
    { id: 'in_progress', label: 'IN PROGRESS', status: 'IN_PROGRESS', gradient: 'linear-gradient(135deg,#0891b2,#06b6d4)', icon: 'play_circle',             tasks: [] },
    { id: 'review',      label: 'REVIEW',      status: 'REVIEW',      gradient: 'linear-gradient(135deg,#7c3aed,#a855f7)', icon: 'rate_review',             tasks: [] },
    { id: 'done',        label: 'DONE',        status: 'DONE',        gradient: 'linear-gradient(135deg,#059669,#10b981)', icon: 'check_circle',            tasks: [] },
  ]);

  get columnIds(): string[] {
    return this.columns().map(c => c.id);
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    forkJoin({
      tasks: this.taskService.getAll(),
      projects: this.projectService.getAll(),
      users: this.userService.getAll()
    }).subscribe({
      next: ({ tasks, projects, users }) => {
        this.projects.set(projects);
        this.users.set(users);
        this.distributeTasksToColumns(tasks);
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load board data', 'Dismiss', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  distributeTasksToColumns(tasks: Task[]): void {
    this.columns.update(cols => cols.map(col => ({
      ...col,
      tasks: tasks.filter(t => t.status === col.status)
    })));
  }

  onDrop(event: CdkDragDrop<Task[]>, targetColumn: Column): void {
    if (event.previousContainer === event.container) {
      // Reorder within same column
      const tasks = [...targetColumn.tasks];
      moveItemInArray(tasks, event.previousIndex, event.currentIndex);
      this.columns.update(cols => cols.map(c =>
        c.id === targetColumn.id ? { ...c, tasks } : c
      ));
    } else {
      // Move between columns
      const sourceCol = this.columns().find(c => c.tasks === event.previousContainer.data);
      if (!sourceCol) return;

      const sourceTasks = [...sourceCol.tasks];
      const targetTasks = [...targetColumn.tasks];
      transferArrayItem(sourceTasks, targetTasks, event.previousIndex, event.currentIndex);

      const movedTask = targetTasks[event.currentIndex];
      this.columns.update(cols => cols.map(c => {
        if (c.id === sourceCol.id) return { ...c, tasks: sourceTasks };
        if (c.id === targetColumn.id) return { ...c, tasks: targetTasks };
        return c;
      }));

      // Update via API
      this.taskService.updateStatus(movedTask.id, targetColumn.status).subscribe({
        error: () => {
          this.snackBar.open('Failed to update task status', 'Dismiss', { duration: 3000 });
          this.loadData(); // revert on error
        }
      });
    }
  }

  openAddTaskDialog(): void {
    const ref = this.dialog.open(TaskFormDialogComponent, {
      data: { projects: this.projects(), users: this.users() },
      width: '520px',
      panelClass: 'dark-dialog'
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.taskService.create(result).subscribe({
          next: () => {
            this.snackBar.open('Task created! ✅', '', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Failed to create task', 'Dismiss', { duration: 4000 })
        });
      }
    });
  }

  confirmDeleteTask(task: Task): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Task',
        message: `Delete "${task.title}"?`,
        confirmText: 'Delete'
      },
      width: '380px'
    });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.taskService.delete(task.id).subscribe({
          next: () => {
            this.snackBar.open('Task deleted', '', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Failed to delete task', 'Dismiss', { duration: 4000 })
        });
      }
    });
  }
}
