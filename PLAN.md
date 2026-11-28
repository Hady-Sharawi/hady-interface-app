# Hady Interface App – Angular Frontend (Implementation Plan)

> Approved plan for the Angular frontend. The backend plan is in `Backend/PLAN.md`; PLAN.md is committed with step 1.

## 1. Context

The backend (`Backend/`, .NET 10) is finished. The frontend is a **simple, functional and secure dashboard** that uses every backend endpoint, so a reviewer can run the whole workflow on the seeded data:
- HR manages lookups, employees, payslips and logins.
- An Employee sees and edits (full name only) their own record and payslip.

Nothing fancy: plain semantic HTML and CSS, no UI library. The same rules as the backend apply: small focused pieces, one feature per folder and component, no library without a reason, comments where syntax is new, and meaningful commits.

**Found in the project**
- `Frontend/hady-interface-app`: a fresh Angular **22.3** app (standalone, signals, Vitest via `ng test`, Prettier). It is its own git repo on `main` with `origin` set to `github.com/Hady-Sharawi/hady-interface-app`. Node 26, npm 11.
- The project's `CLAUDE.md` is followed throughout:
  - signals, `computed()`, and `input()`/`output()`;
  - native control flow (`@if`, `@for`);
  - `inject()` and `@Service`;
  - no `CommonModule`, `ngClass` or `ngStyle`;
  - lazy routes;
  - AXE / WCAG AA.
- `tsconfig.json` has no `"strict": true`, so step 1 turns strict mode on.
- **Forms (owner's choice):** Signal Forms (`@angular/forms/signals`). Before writing the first form, check the exact v22 API in the Angular CLI MCP docs or the package's `.d.ts`.

**Backend facts the frontend relies on**
- **Address:** the API runs at `https://localhost:7180`, all routes start with `/api`, and Keycloak is on port 4000 (after the owner's last backend commit).
- **One response shape:** `{ success, data, errors: [{ code, message, field }], traceId }`. `field` is camelCase, the same as the request fields.
- **Status codes:** 400 validation, 401 not signed in, 403 wrong role, 404, 409 conflict, 422 business rule, 503 identity provider down.
- **Auth:** an HTTP-only, `Secure`, `SameSite=Lax` cookie set by `POST /api/auth/login`. The frontend can never read it. `GET /api/auth/me` returns `{ userId, email, fullName, roles }`.
- **Roles:** `HR` and `Employee`.
- **Enums** travel as strings: `FixedAmount`/`Percentage`, `TaxBracket`/`SocialInsuranceCap`, `Active`/`Inactive`.
- **Unknown body fields** get 400.

## 2. Security approach

| Concern | Solution |
|---|---|
| Token storage | **None in the browser.** No localStorage or sessionStorage; the HTTP-only cookie is the session. The signed-in user lives only in a signal and is reloaded from `GET /api/auth/me` on start. |
| Same-site cookie | Dev-server **proxy** (`proxy.conf.json`: `/api` → `https://localhost:7180`, `secure: false` for the dev certificate). The browser sees one origin (`http://localhost:4200`), so the Lax cookie is always sent. Chrome and Firefox accept `Secure` cookies on `http://localhost`. |
| Credentials | `credentialsInterceptor` sets `withCredentials: true` on calls to the API base URL only. |
| Session expiry | `authErrorInterceptor`: a 401 on any call except `auth/login` and `auth/me` clears the user and redirects to `/login?returnUrl=…`. A 403 shows "You do not have permission". |
| Role access | `authGuard`, `roleGuard(...roles)` and `guestGuard` on the lazy routes (`canMatch`, so another role's feature code is never even loaded). The navigation shows only the links the role may use. **The backend is still the real enforcer**; the guards are for user experience only. |
| XSS | Only Angular interpolation; no `innerHTML` or `bypassSecurityTrust*`. |
| Open redirect | `returnUrl` is used only when it is an app-relative path (starts with `/`, not `//`). |
| Secrets | None in the frontend. `environment.ts` holds only `apiBaseUrl: '/api'`. |

## 3. Folder layout (feature-sliced, like the backend's vertical slices)

```
src/
  environments/environment.ts, environment.development.ts   # apiBaseUrl (no secrets)
  styles.css                                                 # small design system: layout, table, form, buttons, alerts, focus styles
  app/
    app.config.ts      # provideRouter(withComponentInputBinding), provideHttpClient(withInterceptors([...])), provideAppInitializer(auth.loadCurrentUser)
    app.routes.ts      # lazy routes + guards
    core/
      api/            api-response.model.ts, api-error.ts (HttpErrorResponse → ApiFailure: field errors + general messages),
                      paged-result.model.ts, lookup.model.ts, query-params.ts (builds HttpParams, skips empty values)
      auth/           auth.service.ts (signals: currentUser, isHr, isEmployee), auth.guards.ts, roles.ts, current-user.model.ts
      http/           credentials.interceptor.ts, auth-error.interceptor.ts
      notifications/  notification.service.ts (signal list of success/error toasts) + toast-outlet.component.ts (aria-live)
    shared/
      forms/          form-field.component.ts (label + control slot + client and server errors, aria-describedby),
                      server-errors.ts (applies ApiFailure field errors to the Signal Form, returns the general messages),
                      validators.ts (twoDecimals, notInFuture, percentage range: the same rules as the backend)
      ui/             form-alert.component.ts (general server messages), pagination.component.ts, confirm-dialog.component.ts (native <dialog>),
                      page-header.component.ts, loading.component.ts, status-badge.component.ts
    layout/           shell.component.ts (header, role-based nav, signed-in user, logout, <router-outlet>)
    features/
      auth/login/                 login.component.ts
      dashboard/                  dashboard.component.ts          (HR: totals from the list endpoints + quick links)
      departments/                departments.api.ts, department.model.ts, department-list.component.ts, department-form.component.ts, departments.routes.ts
      allowances/                 (same shape)
      brackets/                   (same shape, with a type filter)
      employees/                  employees.api.ts, employee.model.ts, employee-list.component.ts, employee-form.component.ts,
                                  employee-detail.component.ts (data, activate/deactivate, delete, payslip), employees.routes.ts
      payroll/                    payslip.api.ts, payslip.model.ts, payslip-view.component.ts (presentational, reused), month-picker.component.ts
      users/                      users.api.ts, user.model.ts, user-list.component.ts, user-form.component.ts, users.routes.ts
      me/                         me.api.ts, my-profile.component.ts (view + rename), my-payslip.component.ts, me.routes.ts
      errors/                     forbidden.component.ts, not-found.component.ts
```

- **Services:** each feature has one small `*.api.ts` service (`@Service`, `inject(HttpClient)`). It returns `Observable<T>`, unwrapping `ApiResponse<T>.data`, and errors pass through as `HttpErrorResponse`.
- **Components:** components turn errors into `ApiFailure` with `toApiFailure()`. Models are TypeScript interfaces that mirror the backend records (`readonly` fields).
- **Templates and styles:** inline templates for small components, separate `.html` files for forms and tables. Component styles stay under the 4 kB budget.

## 4. Routes and role visibility

| Path | Guard | Who | Page |
|---|---|---|---|
| `/login` | guestGuard | anonymous | Login; then go to `returnUrl` or the home page for the role |
| `/` | authGuard | everyone | Redirects to `/dashboard` for HR and `/me/profile` for an Employee |
| `/dashboard` | roleGuard(HR) | HR | Totals (employees, active employees, departments, allowances, brackets) and quick links |
| `/departments`, `/allowances`, `/brackets` | roleGuard(HR) | HR | Paged and searchable table, create, edit and delete |
| `/employees`, `/employees/new`, `/employees/:id`, `/employees/:id/edit` | roleGuard(HR) | HR | List with search, department and status filters; form; details with payslip |
| `/users`, `/users/new`, `/users/:id/edit` | roleGuard(HR) | HR | Login accounts with role and linked employee |
| `/me/profile`, `/me/payslip` | roleGuard(HR, Employee) | everyone | Own record (rename only) and own payslip |
| `/forbidden`, `**` | – | – | 403 page and 404 page |

**Navigation:** the shell builds the links from a `computed()` over the roles. HR sees everything; an Employee sees only "My profile" and "My payslip".

## 5. Forms and validation (client and server)

- **Client rules (Signal Forms schema)** mirror the backend validators, so most mistakes never reach the API:
  - required fields;
  - name lengths up to 100;
  - email format;
  - salary > 0 with 2 decimals;
  - percentages 0–100 with 2 decimals;
  - an allowance `Percentage` value up to 100;
  - hire date not in the future;
  - a social insurance percentage of 0 needs a cap;
  - password 8–128;
  - an `Employee` login needs an employee;
  - month in `yyyy-MM` (from `<input type="month">`).
- **Shown where it belongs:** errors appear under the field after it is touched or after a submit. Each control gets `aria-invalid` and `aria-describedby`, and focus moves to the first invalid field.
- **Server errors:** submitting calls the API.
  - On failure, `server-errors.ts` maps each `{ field, message }` onto the matching form field, so it shows like a client error (for example "An employee with this email already exists." under Email).
  - Errors without a known field (409 in-use, 422, 503, 500) appear in the `form-alert` at the top of the form.
  - The submit button is disabled while the request runs.
- **Dropdowns:**
  - Employee form: departments, caps (`?type=SocialInsuranceCap`) and allowances (multi-select checkboxes).
  - User form: roles and `employees/lookup?withoutLogin=true`.
  - Enum selects come from `GET /api/lookups/enums`.
- **Lists:**
  - Query state (page, pageSize, search, filters) lives in signals; search is debounced.
  - Each table has a loading state, an empty state and an error state.
  - Delete asks for confirmation in a native `<dialog>`, and a 409 "in use" answer is shown as an error toast.

## 6. Git commits (repo `Frontend/hady-interface-app`, branch `main`; each commit builds and its tests pass; **no push** unless the owner asks)

1. `chore: enable strict TypeScript, add environments, dev proxy and plan`
2. `feat(core): add API response models, error mapping and query helpers` (+ tests)
3. `feat(core): add notifications and the base design styles`
4. `feat(auth): add auth service, credentials and auth-error interceptors, and route guards` (+ tests)
5. `feat(auth): add login page`
6. `feat(layout): add shell with role-based navigation, logout, forbidden and not-found pages`
7. `feat(shared): add form field, server error mapping, validators, pagination and confirm dialog` (+ tests)
8. `feat(departments): add department list and form`
9. `feat(allowances): add allowance list and form`
10. `feat(brackets): add bracket list and form with type filter`
11. `feat(payroll): add payslip view and month picker`
12. `feat(employees): add employee list, form, details, status actions and payslip` (+ tests for the form rules)
13. `feat(users): add user management with role and employee linking`
14. `feat(me): add own profile and payslip pages`
15. `feat(dashboard): add HR dashboard with totals and quick links`
16. `docs: rewrite README for reviewers`

Every commit ends with the `Co-Authored-By` line. A large feature may be split into "list" and "form" commits.

## 7. Tests (Vitest via `ng test`, no backend needed)

Focused on the logic that matters:
- `toApiFailure` with an ApiResponse error, a status of 0 (network) and a non-JSON body.
- The query-params helper.
- The interceptors: `withCredentials` only for API calls; a 401 clears the user and redirects, except for login and me; a 403 shows a notification.
- The guards: anonymous → login with `returnUrl`; wrong role → `/forbidden`; guest → home.
- The validators (2 decimals, not in future).
- The server-error mapping onto a Signal Form.
- The employee form's social insurance rule.
- Two smoke tests: the shell shows only Employee links for an Employee, and the login page shows a server error.

The tests use `provideHttpClientTesting` and `HttpTestingController`; they make no real HTTP calls.

## 8. README (frontend repo; the reviewer's entry point)

The README covers:
- what the app is;
- screenshots-free feature list per role;
- prerequisites;
- how to start the backend (link to the backend repo/README) and the dev server (`npm start` with the proxy);
- the seeded logins (`sara.mahmoud@example.com` as HR, `ahmed.hassan@example.com` as Employee, `mona.adel@example.com` as an inactive Employee) and a demo walkthrough;
- the security notes from §2;
- the folder structure;
- validation (client and server);
- tests (`npm test`);
- what was verified: build, unit tests, and a contract and logic review against the backend source. The live walkthrough has not been run yet (see §9).

The backend README gets one extra line linking to the frontend repo. That is a separate commit in the backend repo: `docs: link the Angular frontend`.

## 9. Verification

**During implementation: build, tests and a contract check only.** The owner's laptop cannot run Docker (Keycloak), the backend and the frontend at the same time, so nothing is run end to end while implementing. Do not start the backend, Docker or `ng serve` for checking.
1. `npm run build` has no errors and stays within budget, and `npm test` passes. Both run after every commit.
2. **Contract check against the backend source** (read-only, no running services). Every model, request body, query parameter, route and enum string in the `*.api.ts` services must match the backend's controllers and request/response records (`Backend/src/Hady_Interface_Task.Api/Controllers`, `Backend/src/Hady_Interface_Task.Application/Features`). Examples:
   - `PUT /api/me/profile` sends only `fullName`;
   - the employee form sends `allowanceIds`, `bracketId` and `socialInsurancePercentage`;
   - `GET /api/brackets/lookup?type=SocialInsuranceCap` is the cap dropdown;
   - paging uses `page`, `pageSize` and `search`;
   - the role names are `HR` and `Employee`.
3. **Logic check against the backend rules.** The client validators and messages must say the same as the backend validators and domain errors: lengths, ranges, 2 decimals, hire date, the social insurance rule, password length, and the Employee login needing an employee. Every status code the backend can return for an endpoint (400, 401, 403, 404, 409, 422, 503) must have a handled place in the UI (a field error, the form alert, a toast, or a redirect).

**Later, by the owner, when the machine allows it (the manual walkthrough for the README):**
1. `npm start` plus the backend on `https://localhost:7180` and Keycloak on `:4000`:
   - Log in as sara (HR). Every menu appears.
   - Create an employee with the dropdowns. A duplicate email shows its message under Email.
   - Employee 1's payslip for 2026-03 shows net 20460.
   - Deactivate and activate an employee.
   - Deleting department 1 shows the 409 message.
   - Create a login for employee 3.
2. Log in as ahmed (Employee):
   - Only My profile and My payslip appear.
   - Typing `/employees` in the address bar goes to `/forbidden`.
   - A rename works; the payslip is 20460.
3. Log in as mona (inactive): her own payslip shows the 422 message.
4. Log out, or delete the cookie in DevTools, then click anything: the app redirects to login. The cookie is HttpOnly in DevTools, and nothing is in localStorage.
5. Without Keycloak running, login shows "The authentication service is unavailable…".
6. A quick AXE check (Lighthouse accessibility) on the login, list and form pages.

The README states plainly which parts were checked (build, unit tests, contract and logic review against the backend source) and that the live walkthrough above has not been run yet.
