import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { email, form, maxLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { User, USER_LIMITS } from './user.model';
import { UsersApi } from './users.api';

interface EditUserFormModel {
  email: string;
  firstName: string;
  lastName: string;
  enabled: boolean;
}

/** Edits a login's email, name and enabled flag. The role and the employee link stay as created. */
@Component({
  selector: 'app-user-edit',
  imports: [...FORM_IMPORTS, RouterLink, FormAlertComponent, LoadErrorComponent, LoadingComponent, PageHeaderComponent],
  templateUrl: './user-edit.component.html',
})
export class UserEditComponent {
  private readonly api = inject(UsersApi);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** The :id route parameter (the identity provider's user id). */
  readonly id = input.required<string>();

  protected readonly user = rxResource({
    params: () => this.id(),
    stream: ({ params }) => this.api.getById(params),
  });

  private readonly model = linkedSignal<EditUserFormModel>(() => toModel(valueOr(this.user, undefined)));

  // The backend's UpdateUserValidator rules and messages.
  protected readonly userForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required.' });
    email(path.email, { message: 'Email is not a valid email address.' });
    required(path.firstName, { message: 'First name is required.' });
    maxLength(path.firstName, USER_LIMITS.nameMaxLength, { message: `First name must not exceed ${USER_LIMITS.nameMaxLength} characters.` });
    required(path.lastName, { message: 'Last name is required.' });
    maxLength(path.lastName, USER_LIMITS.nameMaxLength, { message: `Last name must not exceed ${USER_LIMITS.nameMaxLength} characters.` });
  });

  protected readonly role = computed(() => valueOr(this.user, null)?.role ?? 'None');
  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const model = this.model();

    await submitToApi(
      this.userForm,
      () =>
        this.api.update(this.id(), {
          email: model.email.trim(),
          firstName: model.firstName.trim(),
          lastName: model.lastName.trim(),
          enabled: model.enabled,
        }),
      this.alertMessages,
      () => {
        this.notifications.success('User updated.');
        this.router.navigate(['/users']);
      },
    );
  }
}

function toModel(user: User | undefined): EditUserFormModel {
  return {
    email: user?.email ?? '',
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    enabled: user?.enabled ?? true,
  };
}
