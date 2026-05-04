import { GenresActions } from './genres.actions';
import { genresReducer, initialGenresState } from './genres.reducer';

describe('genresReducer', () => {
  it('returns initial state for an unknown action', () => {
    const state = genresReducer(undefined, { type: '@@unknown' } as never);
    expect(state).toEqual(initialGenresState);
  });

  describe('load', () => {
    it('sets loading=true and clears any prior error', () => {
      const state = genresReducer(
        { ...initialGenresState, error: 'old' },
        GenresActions.load(),
      );

      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('does not clear previously-loaded entities or the loaded flag on reload', () => {
      const prior = {
        ...initialGenresState,
        entities: { 28: 'Action' },
        loaded: true,
      };

      const state = genresReducer(prior, GenresActions.load());

      expect(state.entities).toEqual({ 28: 'Action' });
      expect(state.loaded).toBe(true);
    });
  });

  describe('loadSuccess', () => {
    it('replaces entities, sets loaded=true, clears loading and error', () => {
      const state = genresReducer(
        { ...initialGenresState, loading: true, error: 'err' },
        GenresActions.loadSuccess({
          entities: { 28: 'Action', 12: 'Adventure' },
        }),
      );

      expect(state.entities).toEqual({ 28: 'Action', 12: 'Adventure' });
      expect(state.loaded).toBe(true);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('loadFailure', () => {
    it('records the error and clears loading without setting loaded', () => {
      const state = genresReducer(
        { ...initialGenresState, loading: true },
        GenresActions.loadFailure({ error: 'boom' }),
      );

      expect(state.loading).toBe(false);
      expect(state.loaded).toBe(false);
      expect(state.error).toBe('boom');
    });
  });
});
