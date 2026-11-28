import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { form, maxLength, required } from '@angular/forms/signals';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { Department, DEPARTMENT_NAME_MAX_LENGTH } from './department.model';
import { DepartmentsApi } from './departments.api';

/** Creates a department, or renames the one given in `department`. */
@Component({
  selector: 'app-department-form',
  imports: [...FORM_IMPORTS, FormAlertComponent],
  template: `
    <section class="card" aria-labelledby="department-form-title">
      <h2 id="department-form-title">{{ isEdit() ? 'Edit department' : 'New department' }}</h2>
      <app-form-alert [messages]="alertMessages()" />
      <form (submit)="save($event)" novalidate>
        <div class="form-grid">
          <app-form-field label="Name" controlId="department-name" [field]="departmentForm.name" [required]="true">
            <input id="department-name" type="text" [formField]="departmentForm.name" />
          </app-form-field>
        </div>
        <div class="actions">
          <button type="submit" class="button" [disabled]="departmentForm().submitting()">Save</button>
          <button type="button" class="button secondary" (click)="cancelled.emit()">Cancel</button>
        </div>
      </form>
    </section>
  `,
})
export class DepartmentFormComponent {
  private readonly api = inject(DepartmentsApi);
  private readonly notifications = inject(NotificationService);

  /** The department to edit; null to create one. */
  readonly department = input<Department | null>(null);
  readonly saved = output<Department>();
  readonly cancelled = output<void>();

  protected readonly isEdit = computed(() => this.department() !== null);

  // linkedSignal: the form starts again from the department whenever another one is chosen.
  private readonly model = linkedSignal(() => ({ name: this.department()?.name ?? '' }));

  protected readonly departmentForm = form(this.model, (path) => {
    required(path.name, { message: 'Department name is required.' });
    maxLength(path.name, DEPARTMENT_NAME_MAX_LENGTH, {
      message: `Department name must not exceed ${DEPARTMENT_NAME_MAX_LENGTH} characters.`,
    });
  });

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const editing = this.department();
    const request = { name: this.model().name.trim() };

    await submitToApi(
      this.departmentForm,
      () => (editing ? this.api.update(editing.id, request) : this.api.create(request)),
      this.alertMessages,
      (department) => {
        this.notifications.success(editing ? 'Department updated.' : 'Department created.');
        this.saved.emit(department);
      },
    );
  }
}
