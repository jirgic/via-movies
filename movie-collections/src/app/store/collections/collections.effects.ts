import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, tap, withLatestFrom } from 'rxjs';
import { Collection } from '../../core/models/collection';
import { CollectionsActions } from './collections.actions';
import { selectCollections } from './collections.reducer';

export const COLLECTIONS_STORAGE_KEY = 'via-movies:collections';

@Injectable()
export class CollectionsEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);

  hydrate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CollectionsActions.hydrate),
      map(() => CollectionsActions.hydrateSuccess({ collections: readStored() })),
    ),
  );

  persist$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CollectionsActions.add,
          CollectionsActions.remove,
          CollectionsActions.addMovie,
          CollectionsActions.removeMovie,
        ),
        withLatestFrom(this.store.select(selectCollections)),
        tap(([, collections]) => {
          localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
        }),
      ),
    { dispatch: false },
  );
}

function readStored(): readonly Collection[] {
  const raw = localStorage.getItem(COLLECTIONS_STORAGE_KEY);
  if (raw === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.flatMap((c): Collection[] => {
      if (
        typeof c !== 'object' ||
        c === null
      ) {
        return [];
      }
      const movies = Array.isArray((c as { movies: unknown }).movies)
        ? ((c as { movies: readonly unknown[] }).movies.filter(
            (m) =>
              typeof m === 'object' &&
              m !== null &&
              typeof (m as { id: unknown }).id === 'number',
          ) as Collection['movies'])
        : [];
      return [
        {
          id: (c as Collection).id,
          name: (c as Collection).name,
          movies,
        },
      ];
    });
  } catch {
    return [];
  }
}
