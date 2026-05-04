import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, ReplaySubject } from 'rxjs';
import { Collection } from '../../core/models/collection';
import { CollectionsActions } from './collections.actions';
import { COLLECTIONS_STORAGE_KEY, CollectionsEffects } from './collections.effects';
import { collectionsFeature, initialCollectionsState } from './collections.reducer';

const a: Collection = { id: 'a', name: 'Favorites', movies: [] };
const b: Collection = { id: 'b', name: 'Watch Later', movies: [] };

describe('CollectionsEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: CollectionsEffects;

  function configure(initial = initialCollectionsState) {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        CollectionsEffects,
        provideMockActions(() => actions$ as unknown as Observable<unknown>),
        provideMockStore({
          initialState: { [collectionsFeature.name]: initial },
        }),
      ],
    });
    effects = TestBed.inject(CollectionsEffects);
  }

  beforeEach(() => {
    localStorage.clear();
  });

  describe('hydrate$', () => {
    it('reads stored collections and emits hydrateSuccess', (done) => {
      localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify([a, b]));
      configure();

      effects.hydrate$.subscribe((action) => {
        expect(action).toEqual(
          CollectionsActions.hydrateSuccess({ collections: [a, b] }),
        );
        done();
      });

      actions$.next(CollectionsActions.hydrate());
    });

    it('emits an empty list when nothing is stored', (done) => {
      configure();

      effects.hydrate$.subscribe((action) => {
        expect(action).toEqual(
          CollectionsActions.hydrateSuccess({ collections: [] }),
        );
        done();
      });

      actions$.next(CollectionsActions.hydrate());
    });

    it('falls back to an empty list when stored JSON is corrupt', (done) => {
      localStorage.setItem(COLLECTIONS_STORAGE_KEY, '{not json');
      configure();

      effects.hydrate$.subscribe((action) => {
        expect(action).toEqual(
          CollectionsActions.hydrateSuccess({ collections: [] }),
        );
        done();
      });

      actions$.next(CollectionsActions.hydrate());
    });

    it('backfills movies as an empty array when the stored entry omits it', (done) => {
      localStorage.setItem(
        COLLECTIONS_STORAGE_KEY,
        JSON.stringify([{ id: 'a', name: 'Favorites' }]),
      );
      configure();

      effects.hydrate$.subscribe((action) => {
        expect(action).toEqual(
          CollectionsActions.hydrateSuccess({
            collections: [{ id: 'a', name: 'Favorites', movies: [] }],
          }),
        );
        done();
      });

      actions$.next(CollectionsActions.hydrate());
    });
  });

  describe('persist$', () => {
    it('writes the current collections to localStorage on add', (done) => {
      configure({ collections: [a, b], hydrated: true });

      effects.persist$.subscribe(() => {
        expect(localStorage.getItem(COLLECTIONS_STORAGE_KEY)).toBe(
          JSON.stringify([a, b]),
        );
        done();
      });

      actions$.next(CollectionsActions.add({ collection: b }));
    });

    it('writes the current collections to localStorage on remove', (done) => {
      configure({ collections: [b], hydrated: true });

      effects.persist$.subscribe(() => {
        expect(localStorage.getItem(COLLECTIONS_STORAGE_KEY)).toBe(
          JSON.stringify([b]),
        );
        done();
      });

      actions$.next(CollectionsActions.remove({ id: 'a' }));
    });

    it('writes to localStorage on addMovie', (done) => {
      const withMovie: Collection = {
        ...a,
        movies: [
          {
            id: 1,
            title: 'One',
            release_date: '2026-01-01',
            poster_path: null,
            vote_average: 7,
            genre_ids: [],
          },
        ],
      };
      configure({ collections: [withMovie], hydrated: true });

      effects.persist$.subscribe(() => {
        expect(localStorage.getItem(COLLECTIONS_STORAGE_KEY)).toBe(
          JSON.stringify([withMovie]),
        );
        done();
      });

      actions$.next(
        CollectionsActions.addMovie({
          collectionId: 'a',
          movie: withMovie.movies[0],
        }),
      );
    });

    it('writes to localStorage on removeMovie', (done) => {
      configure({ collections: [a], hydrated: true });

      effects.persist$.subscribe(() => {
        expect(localStorage.getItem(COLLECTIONS_STORAGE_KEY)).toBe(
          JSON.stringify([a]),
        );
        done();
      });

      actions$.next(
        CollectionsActions.removeMovie({ collectionId: 'a', movieId: 1 }),
      );
    });
  });
});
