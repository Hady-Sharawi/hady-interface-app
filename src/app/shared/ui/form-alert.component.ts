import { Component, input } from '@angular/core';

/** The server messages that belong to no single field (409 in use, 422 business rule, 503...). */
@Component({
  selector: 'app-form-alert',
  template: `
    @if (messages().length > 0) {
      <div class="alert error" role="alert">
        @if (messages().length === 1) {
          {{ messages()[0] }}
        } @else {
          <ul>
            @for (message of messages(); track message) {
              <li>{{ message }}</li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class FormAlertComponent {
  readonly messages = input.required<readonly string[]>();
}
