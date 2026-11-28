import { PageQuery } from '../../core/api/paged-result.model';
import { BracketType } from '../../shared/lookups/enum-lookups';

/**
 * Backend BracketResponse.
 * - TaxBracket: one band of the progressive tax; salary is the band's lower bound.
 * - SocialInsuranceCap: salary is the maximum insured salary; the percentage is the rate used
 *   when an employee has no own social insurance percentage.
 */
export interface Bracket {
  readonly id: number;
  readonly name: string;
  readonly salary: number;
  readonly deductionPercentage: number;
  readonly type: BracketType;
}

/** Backend CreateBracketRequest / UpdateBracketRequest. */
export interface BracketRequest {
  readonly name: string;
  readonly salary: number;
  readonly deductionPercentage: number;
  readonly type: BracketType;
}

/** Backend GetBracketsRequest. */
export interface BracketQuery extends PageQuery {
  readonly type?: BracketType | '';
}

/** Backend Bracket.NameMaxLength. */
export const BRACKET_NAME_MAX_LENGTH = 100;
