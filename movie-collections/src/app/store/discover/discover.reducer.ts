import { createFeature, createReducer, on } from '@ngrx/store';
import { Movie } from '../../core/models/movie';
import { DiscoverActions } from './discover.actions';

export interface DiscoverState {
  readonly movies: readonly Movie[];
  readonly page: number;
  readonly totalPages: number;
  readonly loading: boolean;
  readonly error: string | null;
}

export const initialDiscoverState: DiscoverState = {
  movies: [],
  page: 0,
  totalPages: 0,
  loading: false,
  error: null,
};

export const discoverFeature = createFeature({
  name: 'discover',
  reducer: createReducer(
    initialDiscoverState,
    on(DiscoverActions.load, DiscoverActions.search, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(DiscoverActions.loadSuccess, (state, { movies, page, totalPages }) => ({
      ...state,
      movies,
      page,
      totalPages,
      loading: false,
      error: null,
    })),
    on(DiscoverActions.loadFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
  ),
});

export const {
  name: discoverFeatureKey,
  reducer: discoverReducer,
  selectMovies,
  selectPage,
  selectTotalPages,
  selectLoading,
  selectError,
} = discoverFeature;
