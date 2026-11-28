import { Component, input } from '@angular/core';

/** Active / Inactive, shown with colour and text (never colour alone). */
@Component({
  selector: 'app-status-badge',
  template: `
    <span class="badge" [class.active]="status() === 'Active'" [class.inactive]="status() !== 'Active'">{{ status() }}</span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
}
