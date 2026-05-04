import { Movie } from '../core/models/movie';
import { selectMoviesWithGenres } from './selectors';

const movieA: Movie = {
  id: 1,
  title: 'A',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7,
  genre_ids: [28, 12],
};

const movieB: Movie = {
  id: 2,
  title: 'B',
  release_date: '2026-02-02',
  poster_path: null,
  vote_average: 6,
  genre_ids: [99999],
};

describe('selectMoviesWithGenres', () => {
  it('joins each movie with its genre names', () => {
    const result = selectMoviesWithGenres.projector(
      [movieA],
      { 28: 'Action', 12: 'Adventure' },
    );

    expect(result).toEqual([
      { ...movieA, genres: ['Action', 'Adventure'] },
    ]);
  });

  it('drops unknown genre ids instead of leaving holes', () => {
    const result = selectMoviesWithGenres.projector([movieB], { 28: 'Action' });

    expect(result[0].genres).toEqual([]);
  });

  it('returns movies with empty genres when the entity map is empty', () => {
    const result = selectMoviesWithGenres.projector([movieA], {});

    expect(result).toEqual([{ ...movieA, genres: [] }]);
  });

  it('returns an empty array when there are no movies', () => {
    const result = selectMoviesWithGenres.projector([], { 28: 'Action' });

    expect(result).toEqual([]);
  });

  it('preserves all original movie fields', () => {
    const [enriched] = selectMoviesWithGenres.projector(
      [movieA],
      { 28: 'Action', 12: 'Adventure' },
    );

    expect(enriched.id).toBe(movieA.id);
    expect(enriched.title).toBe(movieA.title);
    expect(enriched.release_date).toBe(movieA.release_date);
    expect(enriched.poster_path).toBe(movieA.poster_path);
    expect(enriched.vote_average).toBe(movieA.vote_average);
    expect(enriched.genre_ids).toEqual(movieA.genre_ids);
  });
});
