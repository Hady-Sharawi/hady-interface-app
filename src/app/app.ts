import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** The root component: every page renders inside the router outlet. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {}
