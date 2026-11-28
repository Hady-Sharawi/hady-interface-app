import { WritableSignal } from '@angular/core';
import { FieldTree, submit, ValidationError } from '@angular/forms/signals';
import { firstValueFrom, Observable } from 'rxjs';
import { ApiFailure, isHandledGlobally, toApiFailure } from '../../core/api/api-failure';

/**
 * Puts a failed request's errors where they belong:
 * - errors for a field of this form become a "server" error on that field (shown under it, and
 *   cleared by Signal Forms as soon as the user changes the value);
 * - every other message is returned, for the form alert.
 * A field like "allowanceIds[0]" belongs to the field "allowanceIds".
 */
export function mapFailureToForm<T>(
  form: FieldTree<T>,
  failure: ApiFailure,
): { fieldErrors: ValidationError.WithFieldTree[]; messages: string[] } {
  const fields = form as unknown as Record<string, FieldTree<unknown> | undefined>;
  const fieldErrors: ValidationError.WithFieldTree[] = [];
  const messages = [...failure.messages];

  for (const error of failure.fieldErrors) {
    const name = error.field.split(/[.[]/)[0];
    const fieldTree = fields[name];
    if (fieldTree) {
      fieldErrors.push({ kind: 'server', message: error.message, fieldTree });
    } else {
      messages.push(error.message);
    }
  }

  return { fieldErrors, messages };
}

/**
 * Submits a Signal Form to the API:
 * 1. submit() marks every field touched and stops when a client rule fails (focus moves to the
 *    first invalid field);
 * 2. the request runs; while it runs, form().submitting() is true (the button is disabled);
 * 3. on failure the errors are mapped onto the fields and into `alertMessages`.
 * Resolves true when the request succeeded.
 */
export async function submitToApi<T, TResult>(
  form: FieldTree<T>,
  request: () => Observable<TResult>,
  alertMessages: WritableSignal<readonly string[]>,
  onSuccess: (result: TResult) => void,
): Promise<boolean> {
  alertMessages.set([]);

  return submit(form, {
    action: async () => {
      try {
        onSuccess(await firstValueFrom(request()));
        return undefined;
      } catch (error) {
        const failure = toApiFailure(error);
        const { fieldErrors, messages } = mapFailureToForm(form, failure);
        alertMessages.set(isHandledGlobally(failure) ? [] : messages);
        return fieldErrors;
      }
    },
    onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
  });
}
