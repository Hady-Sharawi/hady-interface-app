import { Resource } from '@angular/core';

/**
 * The resource's value, or `fallback` while it loads or after it failed. Reading value() of a
 * resource in its error state throws, so computed values and templates read it through this.
 */
export function valueOr<T, F>(resource: Resource<T | undefined>, fallback: F): T | F {
  return resource.hasValue() ? (resource.value() as T) : fallback;
}
