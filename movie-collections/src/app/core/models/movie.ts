export interface Movie {
  readonly id: number;
  readonly title: string;
  readonly release_date: string;
  readonly poster_path: string | null;
  readonly vote_average: number;
  readonly genre_ids: readonly number[];
}

export interface MovieResponse{
  readonly page: number;
  readonly results: readonly any[];
  readonly total_pages: number;
  readonly total_results: number;
}

export interface PagedMovies {
  readonly page: number;
  readonly totalPages: number;
  readonly results: readonly Movie[];
}

export interface Genre {
  readonly id: number;
  readonly name: string;
}

export interface GenreResponse {
  readonly genres: readonly Genre[];
}

export interface MovieWithGenres extends Movie {
  readonly genres: readonly string[];
}