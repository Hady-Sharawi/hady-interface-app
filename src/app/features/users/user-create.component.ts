import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { email, form, maxLength, minLength, required, SchemaPathTree, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Roles } from '../../core/auth/roles';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { EmployeesApi } from '../employees/employees.api';
import { USER_LIMITS } from './user.model';
import { UsersApi } from './users.api';

interface CreateUserFormModel {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: string;
  employeeId: string;
}

/** The backend's CreateUserValidator rules and messages. */
function createUserSchema(path: SchemaPathTree<CreateUserFormModel>): void {
  required(path.email, { message: 'Email is required.' });
  email(path.email, { message: 'Email is not a valid email address.' });
  required(path.firstName, { message: 'First name is required.' });
  maxLength(path.firstName, USER_LIMITS.nameMaxLength, { message: `First name must not exceed ${USER_LIMITS.nameMaxLength} characters.` });
  required(path.lastName, { message: 'Last name is required.' });
  maxLength(path.lastName, USER_LIMITS.nameMaxLength, { message: `Last name must not exceed ${USER_LIMITS.nameMaxLength} characters.` });

  const passwordLength = `Password must be between ${USER_LIMITS.passwordMinLength} and ${USER_LIMITS.passwordMaxLength} characters.`;
  required(path.password, { message: 'Password is required.' });
  minLength(path.password, USER_LIMITS.passwordMinLength, { message: passwordLength });
  maxLength(path.password, USER_LIMITS.passwordMaxLength, { message: passwordLength });

  required(path.role, { message: 'Role is required.' });

  // An Employee login is how an employee reaches their own data, so it must point to one.
  validate(path.employeeId, ({ value, valueOf }) =>
    valueOf(path.role) === Roles.Employee && value() === ''
      ? { kind: 'employeeRequired', message: 'An Employee login must be linked to an employee.' }
      : null,
  );
}

/** Creates a login account with a role, linked to an employee that has no login yet. */
@Component({
  selector: 'app-user-create',
  imports: [...FORM_IMPORTS, RouterLink, FormAlertComponent, LoadErrorComponent, LoadingComponent, PageHeaderComponent],
  templateUrl: './user-create.component.html',
})
export class UserCreateComponent {
  private readonly usersApi = inject(UsersApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly roles = rxResource({ stream: () => this.usersApi.getRoles() });
  protected readonly employees = rxResource({ stream: () => this.employeesApi.getLookup(true) });
  protected readonly ready = computed(() => this.roles.hasValue() && this.employees.hasValue());
  protected readonly lookupError = computed(() => this.roles.error() ?? this.employees.error());

  private readonly model = signal<CreateUserFormModel>({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    role: '',
    employeeId: '',
  });

  protected readonly userForm = form(this.model, createUserSchema);
  protected readonly employeeRequired = computed(() => this.model().role === Roles.Employee);
  protected readonly alertMessages = signal<readonly string[]>([]);

  protected reload(): void {
    this.roles.reload();
    this.employees.reload();
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const model = this.model();

    await submitToApi(
      this.userForm,
      () =>
        this.usersApi.create({
          email: model.email.trim(),
          firstName: model.firstName.trim(),
          lastName: model.lastName.trim(),
          password: model.password,
          role: model.role,
          employeeId: model.employeeId === '' ? null : Number(model.employeeId),
        }),
      this.alertMessages,
      () => {
        this.notifications.success('User created.');
        this.router.navigate(['/users']);
      },
    );
  }
}
