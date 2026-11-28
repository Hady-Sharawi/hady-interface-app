/** The signed-in user (backend CurrentUserResponse). */
export interface CurrentUser {
  readonly userId: string;
  readonly email: string;
  readonly fullName: string;
  readonly roles: readonly string[];
}

/** POST /api/auth/login body (backend LoginRequest). */
export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}
