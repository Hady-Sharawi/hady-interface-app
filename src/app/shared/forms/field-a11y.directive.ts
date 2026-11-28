import { computed, Directive, ElementRef, inject } from '@angular/core';
import { FormField } from '@angular/forms/signals';

/**
 * Runs on every control bound with [formField]: when the field shows errors it marks the control
 * aria-invalid and points aria-describedby at the error list that FormFieldComponent renders
 * (id "<control id>-errors"), so screen readers read the message with the control.
 *
 * It reads the field from Angular's FormField directive on the same element instead of declaring
 * its own [formField] input (a second input with that name would take over the control binding).
 */
@Directive({
  selector: '[formField]',
  host: {
    '[attr.aria-invalid]': 'showErrors() ? "true" : null',
    '[attr.aria-describedby]': 'showErrors() ? errorsId : null',
  },
})
export class FieldA11yDirective {
  private readonly formField = inject(FormField);

  protected readonly errorsId = `${inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.id}-errors`;

  protected readonly showErrors = computed(() => {
    const state = this.formField.state();
    return state.touched() && state.invalid();
  });
}
