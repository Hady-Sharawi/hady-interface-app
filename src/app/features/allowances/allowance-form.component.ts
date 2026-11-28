import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, max, maxLength, required } from '@angular/forms/signals';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { greaterThanZero, twoDecimals } from '../../shared/forms/validators';
import { AllowanceType, EnumLabelPipe, EnumLookupsApi } from '../../shared/lookups/enum-lookups';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { Allowance, ALLOWANCE_NAME_MAX_LENGTH, PERCENTAGE_MAX } from './allowance.model';
import { AllowancesApi } from './allowances.api';

interface AllowanceFormModel {
  name: string;
  type: AllowanceType | '';
  value: number | null;
}

/** Creates an allowance, or edits the one given in `allowance`. */
@Component({
  selector: 'app-allowance-form',
  imports: [...FORM_IMPORTS, FormAlertComponent, LoadErrorComponent, EnumLabelPipe],
  templateUrl: './allowance-form.component.html',
})
export class AllowanceFormComponent {
  private readonly api = inject(AllowancesApi);
  private readonly enumLookups = inject(EnumLookupsApi);
  private readonly notifications = inject(NotificationService);

  /** The allowance to edit; null to create one. */
  readonly allowance = input<Allowance | null>(null);
  readonly saved = output<Allowance>();
  readonly cancelled = output<void>();

  protected readonly isEdit = computed(() => this.allowance() !== null);
  protected readonly enums = rxResource({ stream: () => this.enumLookups.get() });
  protected readonly allowanceTypes = computed(() => valueOr(this.enums, null)?.allowanceTypes ?? []);

  private readonly model = linkedSignal<AllowanceFormModel>(() => {
    const allowance = this.allowance();
    return { name: allowance?.name ?? '', type: allowance?.type ?? '', value: allowance?.value ?? null };
  });

  // The same rules as the backend's allowance validator.
  protected readonly allowanceForm = form(this.model, (path) => {
    required(path.name, { message: 'Allowance name is required.' });
    maxLength(path.name, ALLOWANCE_NAME_MAX_LENGTH, {
      message: `Allowance name must not exceed ${ALLOWANCE_NAME_MAX_LENGTH} characters.`,
    });
    required(path.type, { message: 'Type is required.' });
    required(path.value, { message: 'Value is required.' });
    greaterThanZero(path.value, 'Value must be greater than 0.');
    twoDecimals(path.value, 'Value can have at most 2 decimal places.');
    max(path.value, PERCENTAGE_MAX, {
      message: 'A percentage allowance cannot be more than 100.',
      when: ({ valueOf }) => valueOf(path.type) === 'Percentage',
    });
  });

  protected readonly valueHint = computed(() =>
    this.model().type === 'Percentage' ? 'A percentage of the base salary (0.01 to 100).' : 'A fixed monthly amount.',
  );

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const editing = this.allowance();
    const model = this.model();

    await submitToApi(
      this.allowanceForm,
      () => {
        // The form only submits when valid, so type and value are set here.
        const request = { name: model.name.trim(), type: model.type as AllowanceType, value: model.value as number };
        return editing ? this.api.update(editing.id, request) : this.api.create(request);
      },
      this.alertMessages,
      (allowance) => {
        this.notifications.success(editing ? 'Allowance updated.' : 'Allowance created.');
        this.saved.emit(allowance);
      },
    );
  }
}
