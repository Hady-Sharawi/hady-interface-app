import { HttpErrorResponse } from '@angular/common/http';
import { allMessages, FALLBACK_MESSAGES, toApiFailure } from './api-failure';

describe('toApiFailure', () => {
  it('splits field errors from general messages', () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: {
        success: false,
        data: null,
        traceId: 'trace-1',
        errors: [
          { code: 'Employee.EmailTaken', message: 'An employee with this email already exists.', field: 'email' },
          { code: 'Department.InUse', message: 'Department is in use.', field: null },
        ],
      },
    });

    const failure = toApiFailure(error);

    expect(failure.status).toBe(409);
    expect(failure.fieldErrors).toEqual([{ field: 'email', message: 'An employee with this email already exists.' }]);
    expect(failure.messages).toEqual(['Department is in use.']);
    expect(failure.traceId).toBe('trace-1');
  });

  it('explains a network failure', () => {
    const failure = toApiFailure(new HttpErrorResponse({ status: 0 }));

    expect(failure.messages).toEqual([FALLBACK_MESSAGES.network]);
  });

  it('falls back to a message by status when the body is not an ApiResponse', () => {
    expect(toApiFailure(new HttpErrorResponse({ status: 502, error: '<html>Bad gateway</html>' })).messages)
      .toEqual([FALLBACK_MESSAGES.server]);
    expect(toApiFailure(new HttpErrorResponse({ status: 403 })).messages).toEqual([FALLBACK_MESSAGES.forbidden]);
    expect(toApiFailure(new HttpErrorResponse({ status: 404 })).messages).toEqual([FALLBACK_MESSAGES.notFound]);
  });

  it('handles errors that are not HTTP errors', () => {
    expect(toApiFailure(new Error('boom')).messages).toEqual([FALLBACK_MESSAGES.unknown]);
  });

  it('lists every message for a toast', () => {
    const failure = {
      status: 400,
      messages: ['General'],
      fieldErrors: [{ field: 'name', message: 'Name is required.' }],
      traceId: null,
    };

    expect(allMessages(failure)).toEqual(['General', 'Name is required.']);
  });
});
