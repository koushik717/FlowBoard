import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProjectService } from '../../core/services/project.service';
import { Project } from '../../core/models/models';
import { ProjectFormDialogComponent } from './project-form-dialog/project-form-dialog.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { SpinnerComponent } from '../../shared/components/spinner/spinner.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    PriorityBadgeComponent,
    SpinnerComponent
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit {
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  isLoading = signal(true);
  projects = signal<Project[]>([]);
  filtered = signal<Project[]>([]);

  searchControl = this.fb.control('');

  constructor() {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed()
    ).subscribe(query => this.filterProjects(query || ''));
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);
    this.projectService.getAll().subscribe({
      next: (data) => {
        this.projects.set(data);
        this.filtered.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.snackBar.open('Failed to load projects', 'Dismiss', { duration: 4000 });
        this.isLoading.set(false);
      }
    });
  }

  filterProjects(query: string): void {
    const q = query.toLowerCase();
    this.filtered.set(
      this.projects().filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      )
    );
  }

  openCreateDialog(): void {
    const ref = this.dialog.open(ProjectFormDialogComponent, {
      data: {},
      width: '520px',
      panelClass: 'dark-dialog'
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.projectService.create(result).subscribe({
          next: () => {
            this.snackBar.open('Project created! 🚀', '', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Failed to create project', 'Dismiss', { duration: 4000 })
        });
      }
    });
  }

  openEditDialog(project: Project): void {
    const ref = this.dialog.open(ProjectFormDialogComponent, {
      data: { project },
      width: '520px',
      panelClass: 'dark-dialog'
    });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.projectService.update(project.id, result).subscribe({
          next: () => {
            this.snackBar.open('Project updated! ✅', '', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Failed to update project', 'Dismiss', { duration: 4000 })
        });
      }
    });
  }

  confirmDelete(project: Project): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Project',
        message: `Are you sure you want to delete "${project.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel'
      },
      width: '400px'
    });
    ref.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.projectService.delete(project.id).subscribe({
          next: () => {
            this.snackBar.open('Project deleted', '', { duration: 3000 });
            this.loadData();
          },
          error: () => this.snackBar.open('Failed to delete project', 'Dismiss', { duration: 4000 })
        });
      }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'badge-active',
      ON_HOLD: 'badge-on-hold',
      COMPLETED: 'badge-completed'
    };
    return map[status] || 'badge-active';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'Active',
      ON_HOLD: 'On Hold',
      COMPLETED: 'Completed'
    };
    return map[status] || status;
  }
}
