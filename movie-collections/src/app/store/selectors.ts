import { createSelector } from '@ngrx/store';
import { Collection } from '../core/models/collection';
import { Movie, MovieWithGenres } from '../core/models/movie';
import { collectionsFeature } from './collections';
import { discoverFeature } from './discover';
import { genresFeature } from './genres';

export const selectMoviesWithGenres = createSelector(
  discoverFeature.selectMovies,
  genresFeature.selectEntities,
  (movies, entities): readonly MovieWithGenres[] =>
    movies.map((movie) => withGenres(movie, entities)),
);

export const selectCollectionById = (id: string) =>
  createSelector(
    collectionsFeature.selectCollections,
    (collections): Collection | undefined => collections.find((c) => c.id === id),
  );

export const selectCollectionMoviesWithGenres = (id: string) =>
  createSelector(
    selectCollectionById(id),
    genresFeature.selectEntities,
    (collection, entities): readonly MovieWithGenres[] =>
      collection?.movies.map((movie) => withGenres(movie, entities)) ?? [],
  );

function withGenres(movie: Movie, entities: Record<number, string>): MovieWithGenres {
  return {
    ...movie,
    genres: movie.genre_ids.flatMap((id) => entities[id] ?? []),
  };
}
