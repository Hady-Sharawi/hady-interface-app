import { FormField } from '@angular/forms/signals';
import { FieldA11yDirective } from './field-a11y.directive';
import { FormFieldComponent } from './form-field.component';

/** Everything a form template needs: [formField] binding, its accessibility attributes, the field wrapper. */
export const FORM_IMPORTS = [FormField, FieldA11yDirective, FormFieldComponent] as const;
