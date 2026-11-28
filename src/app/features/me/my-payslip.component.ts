import { Component, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { PayslipApi } from '../payroll/payslip.api';
import { PayslipPanelComponent } from '../payroll/payslip-panel.component';
import { Payslip } from '../payroll/payslip.model';

/** The signed-in user's own payslip (GET /api/me/payslip): the same view HR sees. */
@Component({
  selector: 'app-my-payslip',
  imports: [PageHeaderComponent, PayslipPanelComponent],
  template: `
    <app-page-header title="My payslip" subtitle="Choose a month to see how your pay is calculated." />
    <section class="card" aria-label="Payslip">
      <app-payslip-panel [load]="loadMine" />
    </section>
  `,
})
export class MyPayslipComponent {
  private readonly payslipApi = inject(PayslipApi);

  protected readonly loadMine = (month: string): Observable<Payslip> => this.payslipApi.getMine(month);
}
