import { Component, input } from '@angular/core';

/** A short "Loading…" text, announced politely to screen readers. */
@Component({
  selector: 'app-loading',
  template: `<p class="muted" role="status">{{ text() }}</p>`,
})
export class LoadingComponent {
  readonly text = input('Loading…');
}
