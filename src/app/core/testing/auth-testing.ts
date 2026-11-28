import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from '../auth/auth.service';
import { CurrentUser } from '../auth/auth.models';

export const HR_USER: CurrentUser = {
  userId: 'a4d7e3ea-cfd5-4224-9039-dcff4340f2e1',
  email: 'sara.mahmoud@example.com',
  fullName: 'Sara Mahmoud',
  roles: ['HR'],
};

export const EMPLOYEE_USER: CurrentUser = {
  userId: '02eade9c-5855-4282-8e5c-9cc6dab1c377',
  email: 'ahmed.hassan@example.com',
  fullName: 'Ahmed Hassan',
  roles: ['Employee'],
};

/** Signs a user in the way the app does at startup: GET /api/auth/me answered by the test. */
export async function signInAs(user: CurrentUser | null): Promise<void> {
  const auth = TestBed.inject(AuthService);
  const http = TestBed.inject(HttpTestingController);

  const loaded = auth.loadCurrentUser();
  const request = http.expectOne('/api/auth/me');
  if (user) {
    request.flush({ success: true, data: user, errors: [], traceId: 't' });
  } else {
    request.flush({ success: false, data: null, errors: [], traceId: 't' }, { status: 401, statusText: 'Unauthorized' });
  }

  await loaded;
}
