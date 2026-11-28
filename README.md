# Hady Interface App – Employees & Payroll (Angular)

A small, functional and secure dashboard for the
[Hady Interface Task backend](https://github.com/Hady-Sharawi/Interface-Task) (.NET 10). It covers
every backend feature on the seeded data:
- **HR** manages departments, allowances, tax brackets, employees and login users, and sees any payslip.
- **Employee** sees their own record and payslip, and can change only their own name.

Angular 22 (standalone components, signals, Signal Forms, `rxResource`), plain CSS and no UI library.
The full design is in [PLAN.md](PLAN.md).

## What was verified

- `npm run build` passes (strict TypeScript and strict templates), and `npm test` passes (75 unit tests, no backend needed).
- Every service, request body, query parameter, enum string and role name was checked against the
  backend source (its controllers and request/response records).
- Every client validation rule and message was checked against the backend validators.
- **The live walkthrough below has not been run yet**: the development machine cannot run Docker
  (Keycloak), the API and the dev server at the same time.

## Run it

**Needs:** Node 22+ (developed with Node 26 and npm 11), plus the backend running on `https://localhost:7180` and Keycloak on `:4000` (see the backend README).

```bash
npm install
npm start          # http://localhost:4200
npm test           # unit tests (Vitest)
npm run build      # production build in dist/
```

The dev server proxies `/api` to the backend (`proxy.conf.json`). The app and the API therefore
share one origin, and the backend's `SameSite=Lax` cookie is always sent. Chrome and Firefox accept
the `Secure` cookie on `http://localhost`.

## Demo walkthrough (seeded data)

| Login | Role | What to try |
|---|---|---|
| `sara.mahmoud@example.com` | HR | Every menu. Open **Employees → Ahmed Hassan**, payslip for 2026-03: net **20,460.00**. Create an employee from the dropdowns; a duplicate email shows its message. Deactivate and activate an employee. Delete department "Engineering" to see the 409 "in use" message. Create a login for Omar Khaled (Employee role). |
| `ahmed.hassan@example.com` | Employee | Only **My profile** and **My payslip** appear. Rename yourself. Typing `/employees` in the address bar goes to the "no access" page. |
| `mona.adel@example.com` | Employee (inactive) | **My payslip** shows "A payslip cannot be generated for an inactive employee." (422). |

The passwords are the `SEED_HR_PASSWORD` and `SEED_EMPLOYEE_PASSWORD` values from the backend's `docker/.env`.

## Security

| Concern | How |
|---|---|
| Session | The backend's **HTTP-only** cookie is the only session. The browser stores nothing (no localStorage or sessionStorage, no tokens). The signed-in user lives in a signal and is restored from `GET /api/auth/me` on start. |
| Credentials | `credentialsInterceptor` sends the cookie with API calls only. |
| Expired session | `authErrorInterceptor`: a **401** forgets the user and goes to `/login?returnUrl=…`; a **403** shows "You do not have permission". |
| Role access | `authGuard` protects the signed-in layout. `roleGuard` uses `canMatch`, so another role's feature code is never even downloaded, and the menu shows only the links of the role. **The backend checks every request again**; the guards only shape the screens. |
| Open redirect | `returnUrl` is used only when it is a path inside the app. |
| XSS | Only Angular interpolation; no `innerHTML`, no `bypassSecurityTrust`. |
| Mass assignment | Request bodies carry only the documented fields. The backend rejects unknown fields too (for example a salary in `PUT /api/me/profile`). |

## Validation

- **Client rules** in Signal Forms schemas mirror the backend validators, with the same messages:
  - required fields and name lengths;
  - email format;
  - salary greater than 0 with 2 decimals;
  - percentages 0–100;
  - a percentage allowance up to 100;
  - hire date not in the future;
  - a social insurance percentage of 0 needs a cap;
  - password 8–128;
  - an Employee login needs an employee;
  - payslip month `yyyy-MM`.
- **When errors show:** under the field once it is touched or after a submit. The control gets `aria-invalid` and `aria-describedby`, and the focus moves to the first invalid field.
- **Server errors:** `{ field, message }` errors appear under the matching field. Errors without a field (409, 422, 503) appear in the alert at the top of the form, or as a toast for deletes.

## Structure

```
src/app/
  core/       api (response shape, error mapping, query params), auth (service, guards, roles),
              http (interceptors), notifications (toasts)
  shared/     forms (form field, aria directive, submitToApi, validators), lookups (enums), ui
              (pagination, confirm dialog, alerts, loading, page header, status badge, valueOr)
  layout/     shell (header, role-based navigation, sign-out)
  features/   auth/login, dashboard, departments, allowances, brackets, employees, payroll, users, me, errors
```

Each feature is one folder: a small `*.api.ts` service (one method per backend endpoint), its
models (which mirror the backend records), and its components. Every route is lazy loaded.

**Differences from PLAN.md:**
- The shared form pieces were committed before the login page, because the login form uses them.
- There is one `environment.ts`; a second file would have been identical.
- Users have a separate create and edit component, because the backend takes different fields for each.
