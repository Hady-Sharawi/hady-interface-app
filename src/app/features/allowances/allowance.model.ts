import { AllowanceType } from '../../shared/lookups/enum-lookups';

/** Backend AllowanceResponse. Value is an amount (FixedAmount) or a percentage of the base salary. */
export interface Allowance {
  readonly id: number;
  readonly name: string;
  readonly type: AllowanceType;
  readonly value: number;
}

/** Backend CreateAllowanceRequest / UpdateAllowanceRequest. */
export interface AllowanceRequest {
  readonly name: string;
  readonly type: AllowanceType;
  readonly value: number;
}

/** Backend Allowance.NameMaxLength and the percentage limit. */
export const ALLOWANCE_NAME_MAX_LENGTH = 100;
export const PERCENTAGE_MAX = 100;
