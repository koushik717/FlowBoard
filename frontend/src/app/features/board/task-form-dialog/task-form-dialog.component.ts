import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { Project, User } from '../../../core/models/models';

export interface TaskDialogData {
  projects: Project[];
  users: User[];
  defaultProjectId?: number;
}

@Component({
  selector: 'app-task-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <mat-icon class="header-icon">add_task</mat-icon>
        <h2 mat-dialog-title>New Task</h2>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="task-form">
          <mat-form-field appearance="fill">
            <mat-label>Task Title</mat-label>
            <input matInput formControlName="title" placeholder="What needs to be done?" id="task-title" />
            <mat-error *ngIf="form.get('title')?.hasError('required')">Title is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Additional details..." id="task-desc"></textarea>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="fill">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority" id="task-priority">
                <mat-option value="LOW">🟢 Low</mat-option>
                <mat-option value="MEDIUM">🟡 Medium</mat-option>
                <mat-option value="HIGH">🔴 High</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status" id="task-status">
                <mat-option value="TODO">Todo</mat-option>
                <mat-option value="IN_PROGRESS">In Progress</mat-option>
                <mat-option value="REVIEW">Review</mat-option>
                <mat-option value="DONE">Done</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <mat-form-field appearance="fill">
            <mat-label>Project</mat-label>
            <mat-select formControlName="projectId" id="task-project">
              <mat-option *ngFor="let p of data.projects" [value]="p.id">{{ p.name }}</mat-option>
            </mat-select>
            <mat-error *ngIf="form.get('projectId')?.hasError('required')">Project is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill" *ngIf="data.users.length > 0">
            <mat-label>Assignee</mat-label>
            <mat-select formControlName="assigneeId" id="task-assignee">
              <mat-option [value]="null">Unassigned</mat-option>
              <mat-option *ngFor="let u of data.users" [value]="u.id">{{ u.username }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Due Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="dueDate" id="task-due" />
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
        <button mat-raised-button color="primary" (click)="onSave()" [disabled]="form.invalid" id="task-save">
          Create Task
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: 8px; }
    .dialog-header {
      display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
      padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .header-icon { color: #6366f1; }
    h2 { font-size: 18px; font-weight: 700; margin: 0; }
    .task-form { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; min-width: 440px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    mat-dialog-actions { gap: 8px; padding-top: 8px; }
    @media (max-width: 500px) {
      .task-form { min-width: unset; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class TaskFormDialogComponent {
  private fb = inject(FormBuilder);

  form = this.fb.group({
    title:       ['', Validators.required],
    description: [''],
    priority:    ['MEDIUM', Validators.required],
    status:      ['TODO', Validators.required],
    projectId:   [this.data.defaultProjectId || null, Validators.required],
    assigneeId:  [null as number | null],
    dueDate:     [null as Date | null, Validators.required],
  });

  constructor(
    public dialogRef: MatDialogRef<TaskFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskDialogData
  ) {}

  onSave(): void {
    if (this.form.invalid) return;
    const val = this.form.value;
    const dueDate = val.dueDate instanceof Date
      ? val.dueDate.toISOString().split('T')[0]
      : val.dueDate;
    this.dialogRef.close({ ...val, dueDate });
  }
}
