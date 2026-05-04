import { createFeature, createReducer, on } from '@ngrx/store';
import { Collection } from '../../core/models/collection';
import { CollectionsActions } from './collections.actions';

export interface CollectionsState {
  readonly collections: readonly Collection[];
  readonly hydrated: boolean;
}

export const initialCollectionsState: CollectionsState = {
  collections: [],
  hydrated: false,
};

export const collectionsFeature = createFeature({
  name: 'collections',
  reducer: createReducer(
    initialCollectionsState,
    on(CollectionsActions.hydrateSuccess, (state, { collections }) => ({
      ...state,
      collections,
      hydrated: true,
    })),
    on(CollectionsActions.add, (state, { collection }) => ({
      ...state,
      collections: [...state.collections, collection],
    })),
    on(CollectionsActions.remove, (state, { id }) => ({
      ...state,
      collections: state.collections.filter((c) => c.id !== id),
    })),
    on(CollectionsActions.addMovie, (state, { collectionId, movie }) => ({
      ...state,
      collections: state.collections.map((c) =>
        c.id === collectionId && !c.movies.some((m) => m.id === movie.id)
          ? { ...c, movies: [...c.movies, movie] }
          : c,
      ),
    })),
    on(CollectionsActions.removeMovie, (state, { collectionId, movieId }) => ({
      ...state,
      collections: state.collections.map((c) =>
        c.id === collectionId
          ? { ...c, movies: c.movies.filter((m) => m.id !== movieId) }
          : c,
      ),
    })),
  ),
});

export const {
  name: collectionsFeatureKey,
  reducer: collectionsReducer,
  selectCollections,
  selectHydrated,
} = collectionsFeature;
