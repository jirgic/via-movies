import { Movie } from '../../core/models/movie';
import { DiscoverActions } from './discover.actions';
import { discoverReducer, initialDiscoverState } from './discover.reducer';

const movie: Movie = {
  id: 1,
  title: 'Test',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7.5,
  genre_ids: [28],
};

describe('discoverReducer', () => {
  it('returns initial state for an unknown action', () => {
    const state = discoverReducer(undefined, { type: '@@unknown' } as never);
    expect(state).toEqual(initialDiscoverState);
  });

  describe('load', () => {
    it('sets loading=true and clears any prior error', () => {
      const state = discoverReducer(
        { ...initialDiscoverState, error: 'old error' },
        DiscoverActions.load({}),
      );

      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('does not mutate movies/page on load', () => {
      const prior = {
        ...initialDiscoverState,
        movies: [movie],
        page: 2,
        totalPages: 5,
      };

      const state = discoverReducer(prior, DiscoverActions.load({ page: 3 }));

      expect(state.movies).toEqual([movie]);
      expect(state.page).toBe(2);
      expect(state.totalPages).toBe(5);
    });
  });

  describe('search', () => {
    it('sets loading=true and clears any prior error', () => {
      const state = discoverReducer(
        { ...initialDiscoverState, error: 'old error' },
        DiscoverActions.search({ query: 'matrix' }),
      );

      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });
  });

  describe('loadSuccess', () => {
    it('replaces movies and updates paging, clears loading and error', () => {
      const state = discoverReducer(
        { ...initialDiscoverState, loading: true, error: 'err' },
        DiscoverActions.loadSuccess({
          movies: [movie],
          page: 1,
          totalPages: 10,
        }),
      );

      expect(state.movies).toEqual([movie]);
      expect(state.page).toBe(1);
      expect(state.totalPages).toBe(10);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('loadFailure', () => {
    it('records the error and clears loading', () => {
      const state = discoverReducer(
        { ...initialDiscoverState, loading: true },
        DiscoverActions.loadFailure({ error: 'boom' }),
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe('boom');
    });

    it('preserves previously-loaded movies on failure', () => {
      const prior = { ...initialDiscoverState, movies: [movie], page: 1 };

      const state = discoverReducer(
        prior,
        DiscoverActions.loadFailure({ error: 'boom' }),
      );

      expect(state.movies).toEqual([movie]);
      expect(state.page).toBe(1);
    });
  });
});
