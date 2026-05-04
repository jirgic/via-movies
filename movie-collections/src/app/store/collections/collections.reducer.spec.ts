import { Collection } from '../../core/models/collection';
import { Movie } from '../../core/models/movie';
import { CollectionsActions } from './collections.actions';
import { collectionsReducer, initialCollectionsState } from './collections.reducer';

const movie1: Movie = {
  id: 1,
  title: 'One',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7,
  genre_ids: [],
};
const movie2: Movie = {
  id: 2,
  title: 'Two',
  release_date: '2026-02-02',
  poster_path: null,
  vote_average: 8,
  genre_ids: [],
};

const a: Collection = { id: 'a', name: 'Favorites', movies: [] };
const b: Collection = { id: 'b', name: 'Watch Later', movies: [] };

describe('collectionsReducer', () => {
  it('returns initial state for an unknown action', () => {
    const state = collectionsReducer(undefined, { type: '@@unknown' } as never);
    expect(state).toEqual(initialCollectionsState);
  });

  describe('hydrateSuccess', () => {
    it('replaces collections and flips hydrated to true', () => {
      const state = collectionsReducer(
        initialCollectionsState,
        CollectionsActions.hydrateSuccess({ collections: [a, b] }),
      );

      expect(state.collections).toEqual([a, b]);
      expect(state.hydrated).toBe(true);
    });
  });

  describe('add', () => {
    it('appends the new collection', () => {
      const prior = { collections: [a], hydrated: true };

      const state = collectionsReducer(
        prior,
        CollectionsActions.add({ collection: b }),
      );

      expect(state.collections).toEqual([a, b]);
    });
  });

  describe('remove', () => {
    it('removes the collection with the matching id', () => {
      const prior = { collections: [a, b], hydrated: true };

      const state = collectionsReducer(
        prior,
        CollectionsActions.remove({ id: 'a' }),
      );

      expect(state.collections).toEqual([b]);
    });

    it('is a no-op when the id is not present', () => {
      const prior = { collections: [a], hydrated: true };

      const state = collectionsReducer(
        prior,
        CollectionsActions.remove({ id: 'missing' }),
      );

      expect(state.collections).toEqual([a]);
    });
  });

  describe('addMovie', () => {
    it('appends the movie to the matching collection', () => {
      const prior = { collections: [a, b], hydrated: true };

      const state = collectionsReducer(
        prior,
        CollectionsActions.addMovie({ collectionId: 'a', movie: movie1 }),
      );

      expect(state.collections[0].movies).toEqual([movie1]);
      expect(state.collections[1].movies).toEqual([]);
    });

    it('does not duplicate a movie that is already in the collection', () => {
      const prior = {
        collections: [{ ...a, movies: [movie1] }],
        hydrated: true,
      };

      const state = collectionsReducer(
        prior,
        CollectionsActions.addMovie({ collectionId: 'a', movie: movie1 }),
      );

      expect(state.collections[0].movies).toEqual([movie1]);
    });

    it('is a no-op when the collection id is missing', () => {
      const prior = { collections: [a], hydrated: true };

      const state = collectionsReducer(
        prior,
        CollectionsActions.addMovie({ collectionId: 'missing', movie: movie1 }),
      );

      expect(state.collections).toEqual([a]);
    });
  });

  describe('removeMovie', () => {
    it('removes the movie from the matching collection', () => {
      const prior = {
        collections: [{ ...a, movies: [movie1, movie2] }],
        hydrated: true,
      };

      const state = collectionsReducer(
        prior,
        CollectionsActions.removeMovie({ collectionId: 'a', movieId: 1 }),
      );

      expect(state.collections[0].movies).toEqual([movie2]);
    });
  });
});
