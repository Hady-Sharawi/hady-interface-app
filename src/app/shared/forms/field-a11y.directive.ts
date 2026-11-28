import { computed, Directive, ElementRef, inject, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/**
 * Runs on every control bound with [formField]: when the field shows errors it marks the control
 * aria-invalid and points aria-describedby at the error list that FormFieldComponent renders
 * (id "<control id>-errors"), so screen readers read the message with the control.
 */
@Directive({
  selector: '[formField]',
  host: {
    '[attr.aria-invalid]': 'showErrors() ? "true" : null',
    '[attr.aria-describedby]': 'showErrors() ? errorsId : null',
  },
})
export class FieldA11yDirective {
  // The same input as Angular's FormField directive; both read it.
  readonly formField = input.required<FieldTree<unknown>>();

  protected readonly errorsId = `${inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.id}-errors`;

  protected readonly showErrors = computed(() => {
    const state = this.formField()();
    return state.touched() && state.invalid();
  });
}
