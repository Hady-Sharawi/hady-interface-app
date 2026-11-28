import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { EnumLabelPipe } from '../../shared/lookups/enum-lookups';
import { Payslip } from './payslip.model';

/**
 * Shows a payslip as the backend calculated it (the frontend never recalculates pay):
 * gross = base + allowances; net = gross - income tax - social insurance - other deductions.
 */
@Component({
  selector: 'app-payslip-view',
  imports: [DecimalPipe, EnumLabelPipe],
  templateUrl: './payslip-view.component.html',
  styleUrl: './payslip-view.component.css',
})
export class PayslipViewComponent {
  readonly payslip = input.required<Payslip>();
}
