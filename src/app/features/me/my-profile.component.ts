import { DecimalPipe } from '@angular/common';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, maxLength, required } from '@angular/forms/signals';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';
import { MeApi } from './me.api';

/** Backend Employee.FullNameMaxLength. */
const FULL_NAME_MAX_LENGTH = 100;

/**
 * The signed-in user's own record. Everything is read-only except the full name: salary,
 * department and the rest are HR's to change.
 */
@Component({
  selector: 'app-my-profile',
  imports: [...FORM_IMPORTS, DecimalPipe, FormAlertComponent, LoadErrorComponent, LoadingComponent, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './my-profile.component.html',
})
export class MyProfileComponent {
  private readonly api = inject(MeApi);
  private readonly notifications = inject(NotificationService);

  // 404 "No employee record is linked to your account." when the login has no employee.
  protected readonly profile = rxResource({ stream: () => this.api.getProfile() });

  private readonly model = linkedSignal(() => ({ fullName: valueOr(this.profile, null)?.fullName ?? '' }));

  protected readonly renameForm = form(this.model, (path) => {
    required(path.fullName, { message: 'Full name is required.' });
    maxLength(path.fullName, FULL_NAME_MAX_LENGTH, { message: `Full name must not exceed ${FULL_NAME_MAX_LENGTH} characters.` });
  });

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async rename(event: Event): Promise<void> {
    event.preventDefault();

    await submitToApi(
      this.renameForm,
      () => this.api.rename(this.model().fullName.trim()),
      this.alertMessages,
      () => {
        this.notifications.success('Your name was updated.');
        this.profile.reload();
      },
    );
  }
}
