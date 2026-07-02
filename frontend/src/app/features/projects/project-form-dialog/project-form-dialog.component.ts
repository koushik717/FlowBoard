import { Component, Inject } from '@angular/core';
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
import { Project } from '../../../core/models/models';

export interface ProjectDialogData {
  project?: Project;
}

@Component({
  selector: 'app-project-form-dialog',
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
        <mat-icon class="header-icon">{{ data.project ? 'edit' : 'add_circle' }}</mat-icon>
        <h2 mat-dialog-title>{{ data.project ? 'Edit Project' : 'New Project' }}</h2>
      </div>

      <mat-dialog-content>
        <form [formGroup]="form" class="project-form">
          <mat-form-field appearance="fill">
            <mat-label>Project Name</mat-label>
            <input matInput formControlName="name" placeholder="Enter project name" id="project-name" />
            <mat-error *ngIf="form.get('name')?.hasError('required')">Name is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="fill">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="3" placeholder="Describe the project..." id="project-desc"></textarea>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="fill">
              <mat-label>Priority</mat-label>
              <mat-select formControlName="priority" id="project-priority">
                <mat-option value="LOW">🟢 Low</mat-option>
                <mat-option value="MEDIUM">🟡 Medium</mat-option>
                <mat-option value="HIGH">🔴 High</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="fill">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status" id="project-status">
                <mat-option value="ACTIVE">Active</mat-option>
                <mat-option value="ON_HOLD">On Hold</mat-option>
                <mat-option value="COMPLETED">Completed</mat-option>
              </mat-select>
            </mat-form-field>
          </div>

          <mat-form-field appearance="fill">
            <mat-label>Due Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="dueDate" id="project-due" />
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Cancel</button>
        <button mat-raised-button color="primary" (click)="onSave()" [disabled]="form.invalid" id="project-save">
          {{ data.project ? 'Update' : 'Create' }} Project
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container { padding: 8px; }
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .header-icon { color: #6366f1; }
    h2 { font-size: 18px; font-weight: 700; margin: 0; }
    .project-form { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; min-width: 440px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    mat-dialog-actions { gap: 8px; padding-top: 8px; }
    @media (max-width: 500px) {
      .project-form { min-width: unset; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class ProjectFormDialogComponent {
  form = this.fb.group({
    name:        [this.data.project?.name || '',        Validators.required],
    description: [this.data.project?.description || '', []],
    priority:    [this.data.project?.priority || 'MEDIUM', Validators.required],
    status:      [this.data.project?.status || 'ACTIVE', Validators.required],
    dueDate:     [this.data.project?.dueDate ? new Date(this.data.project.dueDate) : null, Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ProjectFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProjectDialogData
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
