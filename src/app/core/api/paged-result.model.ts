/** One page of a list, as the backend's PagedResult returns it. */
export interface PagedResult<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalCount: number;
  readonly totalPages: number;
}

/** The paging values every list request accepts. */
export interface PageQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
}
