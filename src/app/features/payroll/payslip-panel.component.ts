import { Component, computed, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { allMessages, isHandledGlobally, toApiFailure } from '../../core/api/api-failure';
import { LoadingComponent } from '../../shared/ui/loading.component';
import { currentMonth, MonthPickerComponent } from './month-picker.component';
import { Payslip } from './payslip.model';
import { PayslipViewComponent } from './payslip-view.component';

/**
 * A month picker and the payslip of that month. `load` decides whose payslip it is (an
 * employee's for HR, or the signed-in user's own), so both pages share this component.
 */
@Component({
  selector: 'app-payslip-panel',
  imports: [MonthPickerComponent, PayslipViewComponent, LoadingComponent],
  template: `
    <app-month-picker [month]="month()" (monthChange)="month.set($event)" />

    @if (payslip.isLoading()) {
      <app-loading text="Calculating the payslip…" />
    } @else if (messages().length > 0) {
      <!-- For example 422 "A payslip cannot be generated for an inactive employee." -->
      <div class="alert error" role="alert">{{ messages().join(' ') }}</div>
    } @else if (payslip.hasValue()) {
      <app-payslip-view [payslip]="payslip.value()" />
    }
  `,
})
export class PayslipPanelComponent {
  readonly load = input.required<(month: string) => Observable<Payslip>>();

  protected readonly month = signal(currentMonth());

  protected readonly payslip = rxResource({
    params: () => ({ month: this.month(), load: this.load() }),
    stream: ({ params }) => params.load(params.month),
  });

  protected readonly messages = computed(() => {
    const error = this.payslip.error();
    if (!error) {
      return [];
    }

    const failure = toApiFailure(error);
    return isHandledGlobally(failure) ? [] : allMessages(failure);
  });
}
