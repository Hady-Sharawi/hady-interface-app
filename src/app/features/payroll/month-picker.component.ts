import { Component, input, linkedSignal, output } from '@angular/core';
import { form, pattern, required, submit } from '@angular/forms/signals';
import { FORM_IMPORTS } from '../../shared/forms/form-imports';

/** yyyy-MM, the month format of the backend's PayrollPeriod and of <input type="month">. */
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The current month as yyyy-MM (local time). */
export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/** Chooses the payslip month and emits it on "Show payslip". */
@Component({
  selector: 'app-month-picker',
  imports: [...FORM_IMPORTS],
  template: `
    <form class="toolbar" (submit)="show($event)" novalidate>
      <app-form-field label="Month" controlId="payslip-month" [field]="monthForm.month" [required]="true" hint="Year and month, for example 2026-03.">
        <input id="payslip-month" type="month" [formField]="monthForm.month" />
      </app-form-field>
      <button type="submit" class="button">Show payslip</button>
    </form>
  `,
})
export class MonthPickerComponent {
  readonly month = input(currentMonth());
  readonly monthChange = output<string>();

  private readonly model = linkedSignal(() => ({ month: this.month() }));

  // The same rule as the backend: "Month must be in the format yyyy-MM, for example 2026-03."
  protected readonly monthForm = form(this.model, (path) => {
    required(path.month, { message: 'Month is required, for example 2026-03.' });
    pattern(path.month, MONTH_PATTERN, { message: 'Month must be in the format yyyy-MM, for example 2026-03.' });
  });

  protected async show(event: Event): Promise<void> {
    event.preventDefault();
    // No request here, so submit() only checks the rules and marks the field touched.
    await submit(this.monthForm, async () => {
      this.monthChange.emit(this.model().month);
      return undefined;
    });
  }
}
