import { createFeature, createReducer, on } from '@ngrx/store';
import { GenresActions } from './genres.actions';

export interface GenresState {
  readonly entities: Record<number, string>;
  readonly loading: boolean;
  readonly loaded: boolean;
  readonly error: string | null;
}

export const initialGenresState: GenresState = {
  entities: {},
  loading: false,
  loaded: false,
  error: null,
};

export const genresFeature = createFeature({
  name: 'genres',
  reducer: createReducer(
    initialGenresState,
    on(GenresActions.load, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(GenresActions.loadSuccess, (state, { entities }) => ({
      ...state,
      entities,
      loading: false,
      loaded: true,
      error: null,
    })),
    on(GenresActions.loadFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
  ),
});

export const {
  name: genresFeatureKey,
  reducer: genresReducer,
  selectEntities: selectGenreEntities,
  selectLoading: selectGenresLoading,
  selectLoaded: selectGenresLoaded,
  selectError: selectGenresError,
} = genresFeature;
