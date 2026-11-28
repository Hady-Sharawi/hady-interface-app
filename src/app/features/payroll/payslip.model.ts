import { AllowanceType } from '../../shared/lookups/enum-lookups';

/**
 * Backend PayslipResponse. Every amount has at most 2 decimals (the backend truncates, it does
 * not round), and every total is the sum of the amounts shown.
 */
export interface Payslip {
  readonly employeeId: number;
  readonly employeeName: string;
  /** yyyy-MM */
  readonly month: string;
  readonly baseSalary: number;
  readonly allowances: readonly PayslipAllowance[];
  readonly totalAllowances: number;
  readonly grossSalary: number;
  readonly taxBands: readonly PayslipTaxBand[];
  readonly incomeTax: number;
  readonly socialInsurance: PayslipSocialInsurance;
  readonly otherDeductions: number;
  readonly totalDeductions: number;
  readonly netSalary: number;
}

export interface PayslipAllowance {
  readonly allowanceId: number;
  readonly name: string;
  readonly type: AllowanceType;
  /** The configured value: an amount, or a percentage of the base salary. */
  readonly value: number;
  readonly amount: number;
}

export interface PayslipTaxBand {
  readonly from: number;
  /** The next band's lower bound; null for the top band. */
  readonly to: number | null;
  readonly rate: number;
  readonly taxableAmount: number;
  readonly tax: number;
}

export interface PayslipSocialInsurance {
  readonly insuredSalary: number;
  readonly rate: number;
  readonly capApplied: boolean;
  readonly amount: number;
}
