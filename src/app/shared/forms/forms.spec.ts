import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import { of, throwError } from 'rxjs';
import { toApiFailure } from '../../core/api/api-failure';
import { mapFailureToForm, submitToApi } from './submit-to-api';
import { hasAtMostTwoDecimals, notInFuture, todayIsoDate, twoDecimals } from './validators';

interface TestModel {
  name: string;
  email: string;
  salary: number | null;
  hireDate: string;
}

function createForm(model: TestModel) {
  return TestBed.runInInjectionContext(() =>
    form(signal(model), (path) => {
      required(path.name, { message: 'Name is required.' });
      twoDecimals(path.salary, 'At most 2 decimal places.');
      notInFuture(path.hireDate, 'Hire date cannot be in the future.');
    }),
  );
}

const validModel = (): TestModel => ({ name: 'Ahmed', email: 'ahmed@example.com', salary: 1000, hireDate: '2024-01-01' });

describe('validators', () => {
  it('accepts at most two decimals', () => {
    expect(hasAtMostTwoDecimals(10)).toBe(true);
    expect(hasAtMostTwoDecimals(10.5)).toBe(true);
    expect(hasAtMostTwoDecimals(10.55)).toBe(true);
    expect(hasAtMostTwoDecimals(10.555)).toBe(false);
  });

  it('flags a salary with three decimals and a future hire date', () => {
    const tree = createForm({ ...validModel(), salary: 10.555, hireDate: '2999-01-01' });

    expect(tree.salary().errors().map((error) => error.message)).toEqual(['At most 2 decimal places.']);
    expect(tree.hireDate().errors().map((error) => error.message)).toEqual(['Hire date cannot be in the future.']);
  });

  it('accepts today as a hire date', () => {
    const tree = createForm({ ...validModel(), hireDate: todayIsoDate() });

    expect(tree.hireDate().valid()).toBe(true);
  });
});

describe('server errors', () => {
  const conflict = new HttpErrorResponse({
    status: 409,
    error: {
      success: false,
      data: null,
      traceId: 't',
      errors: [
        { code: 'Employee.EmailTaken', message: 'An employee with this email already exists.', field: 'email' },
        { code: 'Validation.AllowanceIds[0]', message: 'Allowance ids must be greater than 0.', field: 'allowanceIds[0]' },
        { code: 'Department.InUse', message: 'Department is in use.', field: null },
      ],
    },
  });

  it('puts known field errors on the field and the rest in the alert', () => {
    const tree = createForm(validModel());

    const { fieldErrors, messages } = mapFailureToForm(tree, toApiFailure(conflict));

    expect(fieldErrors.map((error) => error.message)).toEqual(['An employee with this email already exists.']);
    expect(messages).toEqual(['Department is in use.', 'Allowance ids must be greater than 0.']);
  });

  it('shows server errors under the field after a failed submit', async () => {
    const tree = createForm(validModel());
    const alert = signal<readonly string[]>([]);

    const succeeded = await submitToApi(tree, () => throwError(() => conflict), alert, () => undefined);

    expect(succeeded).toBe(false);
    expect(tree.email().errors().map((error) => error.message)).toEqual(['An employee with this email already exists.']);
    expect(alert()).toEqual(['Department is in use.', 'Allowance ids must be greater than 0.']);
  });

  it('does not call the API when a client rule fails', async () => {
    const tree = createForm({ ...validModel(), name: '' });
    const request = vi.fn(() => of('ok'));

    const succeeded = await submitToApi(tree, request, signal<readonly string[]>([]), () => undefined);

    expect(succeeded).toBe(false);
    expect(request).not.toHaveBeenCalled();
    expect(tree.name().touched()).toBe(true);
  });

  it('runs the success callback with the result', async () => {
    const tree = createForm(validModel());
    const onSuccess = vi.fn();

    const succeeded = await submitToApi(tree, () => of({ id: 7 }), signal<readonly string[]>([]), onSuccess);

    expect(succeeded).toBe(true);
    expect(onSuccess).toHaveBeenCalledWith({ id: 7 });
  });
});
