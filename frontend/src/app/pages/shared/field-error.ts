import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** First error of a field, once the user has left it or tried to submit. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (message(); as text) {
      <span role="alert">{{ text }}</span>
    }
  `
})
export class FieldError {
  readonly field = input.required<FieldTree<string>>();

  protected readonly message = computed(() => {
    const state = this.field()();
    return state.touched() ? state.errors()[0]?.message : undefined;
  });
}
