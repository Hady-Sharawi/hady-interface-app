import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, max, maxLength, min, required } from '@angular/forms/signals';
import { NotificationService } from '../../core/notifications/notification.service';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';
import { submitToApi } from '../../shared/forms/submit-to-api';
import { twoDecimals } from '../../shared/forms/validators';
import { BracketType, EnumLabelPipe, EnumLookupsApi } from '../../shared/lookups/enum-lookups';
import { FormAlertComponent } from '../../shared/ui/form-alert.component';
import { LoadErrorComponent } from '../../shared/ui/load-error.component';
import { valueOr } from '../../shared/ui/resource-value';
import { Bracket, BRACKET_NAME_MAX_LENGTH } from './bracket.model';
import { BracketsApi } from './brackets.api';

interface BracketFormModel {
  name: string;
  type: BracketType | '';
  salary: number | null;
  deductionPercentage: number | null;
}

/** Creates a tax band or social insurance cap, or edits the one given in `bracket`. */
@Component({
  selector: 'app-bracket-form',
  imports: [...FORM_IMPORTS, FormAlertComponent, LoadErrorComponent, EnumLabelPipe],
  templateUrl: './bracket-form.component.html',
})
export class BracketFormComponent {
  private readonly api = inject(BracketsApi);
  private readonly enumLookups = inject(EnumLookupsApi);
  private readonly notifications = inject(NotificationService);

  /** The bracket to edit; null to create one. */
  readonly bracket = input<Bracket | null>(null);
  readonly saved = output<Bracket>();
  readonly cancelled = output<void>();

  protected readonly isEdit = computed(() => this.bracket() !== null);
  protected readonly enums = rxResource({ stream: () => this.enumLookups.get() });
  protected readonly bracketTypes = computed(() => valueOr(this.enums, null)?.bracketTypes ?? []);

  private readonly model = linkedSignal<BracketFormModel>(() => {
    const bracket = this.bracket();
    return {
      name: bracket?.name ?? '',
      type: bracket?.type ?? '',
      salary: bracket?.salary ?? null,
      deductionPercentage: bracket?.deductionPercentage ?? null,
    };
  });

  // The same rules as the backend's bracket validator.
  protected readonly bracketForm = form(this.model, (path) => {
    required(path.name, { message: 'Bracket name is required.' });
    maxLength(path.name, BRACKET_NAME_MAX_LENGTH, { message: `Bracket name must not exceed ${BRACKET_NAME_MAX_LENGTH} characters.` });
    required(path.type, { message: 'Type is required.' });
    required(path.salary, { message: 'Salary is required.' });
    min(path.salary, 0, { message: 'Salary must be 0 or greater.' });
    twoDecimals(path.salary, 'Salary can have at most 2 decimal places.');
    required(path.deductionPercentage, { message: 'Deduction percentage is required.' });
    min(path.deductionPercentage, 0, { message: 'Deduction percentage must be between 0 and 100.' });
    max(path.deductionPercentage, 100, { message: 'Deduction percentage must be between 0 and 100.' });
    twoDecimals(path.deductionPercentage, 'Deduction percentage can have at most 2 decimal places.');
  });

  /** What "salary" means depends on the type. */
  protected readonly salaryHint = computed(() => {
    switch (this.model().type) {
      case 'TaxBracket':
        return 'The lower bound of the band: income from this salary up to the next band is taxed at the percentage.';
      case 'SocialInsuranceCap':
        return 'The maximum insured salary; the percentage is used when an employee has none of their own.';
      default:
        return '';
    }
  });

  protected readonly alertMessages = signal<readonly string[]>([]);

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    const editing = this.bracket();
    const model = this.model();

    await submitToApi(
      this.bracketForm,
      () => {
        // The form only submits when valid, so every value is set here.
        const request = {
          name: model.name.trim(),
          salary: model.salary as number,
          deductionPercentage: model.deductionPercentage as number,
          type: model.type as BracketType,
        };
        return editing ? this.api.update(editing.id, request) : this.api.create(request);
      },
      this.alertMessages,
      (bracket) => {
        this.notifications.success(editing ? 'Bracket updated.' : 'Bracket created.');
        this.saved.emit(bracket);
      },
    );
  }
}
