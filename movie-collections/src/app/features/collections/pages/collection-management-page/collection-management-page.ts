import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Store } from '@ngrx/store';
import { RouterLink } from '@angular/router';
import { Collection } from '../../../../core/models/collection';
import {
  CollectionsActions,
  selectCollections,
  selectHydrated,
} from '../../../../store/collections';

@Component({
  selector: 'app-collection-management-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './collection-management-page.html',
  styleUrl: './collection-management-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionManagementPage implements OnInit {
  private readonly store = inject(Store);

  readonly collections = toSignal(this.store.select(selectCollections), {
    initialValue: [] as readonly Collection[],
  });
  readonly hydrated = toSignal(this.store.select(selectHydrated), {
    initialValue: false,
  });

  readonly formOpen = signal(false);
  readonly nameControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, nonBlankValidator],
  });
  readonly form = new FormGroup({ name: this.nameControl });

  ngOnInit(): void {
    this.store.dispatch(CollectionsActions.hydrate());
  }

  toggleForm(): void {
    this.formOpen.update((open) => !open);
    if (!this.formOpen()) {
      this.nameControl.reset();
    }
  }

  submit(): void {
    if (this.nameControl.invalid) {
      return;
    }
    const name = this.nameControl.value.trim();
    this.store.dispatch(
      CollectionsActions.add({
        collection: { id: crypto.randomUUID(), name, movies: [] },
      }),
    );
    this.nameControl.reset();
    this.formOpen.set(false);
  }

  remove(id: string, name: string): void {
    if (!confirm(`Delete collection "${name}"?`)) {
      return;
    }
    this.store.dispatch(CollectionsActions.remove({ id }));
  }
}

function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return typeof value === 'string' && value.trim().length === 0 ? { blank: true } : null;
}
