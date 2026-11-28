import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/**
 * A labelled form control with its errors. The control itself is projected, so any input or
 * select works:
 *
 *   <app-form-field label="Name" controlId="name" [field]="form.name">
 *     <input id="name" [formField]="form.name" />
 *   </app-form-field>
 *
 * Errors (client rules and server errors alike) appear once the field is touched, which submit()
 * does for every field.
 */
@Component({
  selector: 'app-form-field',
  template: `
    <div class="field">
      <label [for]="controlId()">
        {{ label() }}
        @if (required()) {
          <span aria-hidden="true">*</span>
        }
      </label>
      <ng-content />
      @if (hint()) {
        <span class="hint">{{ hint() }}</span>
      }
      @if (showErrors()) {
        <div [id]="controlId() + '-errors'">
          @for (message of messages(); track message) {
            <p class="error">{{ message }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class FormFieldComponent {
  readonly label = input.required<string>();
  readonly controlId = input.required<string>();
  readonly field = input.required<FieldTree<unknown>>();
  readonly hint = input<string>('');
  /** Shows the required marker (the rule itself lives in the form schema). */
  readonly required = input<boolean>(false);

  protected readonly showErrors = computed(() => {
    const state = this.field()();
    return state.touched() && state.invalid();
  });

  protected readonly messages = computed(() =>
    this.field()()
      .errors()
      .map((error) => error.message ?? 'This value is not valid.'),
  );
}
