import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { GenreResponse, MovieResponse, PagedMovies } from '../models/movie';

@Injectable({
  providedIn: 'root',
})
export class MovieApi {
  private readonly API_BASE_URL = 'https://api.themoviedb.org/3';
  private readonly httpClient = inject(HttpClient);

  searchMovies(query: string, page = 1): Observable<PagedMovies> {
    return this.httpClient
      .get<MovieResponse>(`${this.API_BASE_URL}/search/movie`, {
        params: {
          query,
          include_adult: false,
          language: 'en-US',
          page,
        },
      })
      .pipe(
        map((response) => ({
          page: response.page,
          totalPages: response.total_pages,
          results: response.results,
        })),
      );
  }

  popularMovies(page = 1): Observable<PagedMovies> {
    return this.httpClient
      .get<MovieResponse>(`${this.API_BASE_URL}/discover/movie`, {
        params: {
          include_adult: false,
          include_video: false,
          language: 'en-US',
          page,
          sort_by: 'popularity.desc',
        },
      })
      .pipe(
        map((response) => ({
          page: response.page,
          totalPages: response.total_pages,
          results: response.results,
        })),
      );
  }

  genres(): Observable<Record<number, string>> {
    return this.httpClient
      .get<GenreResponse>(`${this.API_BASE_URL}/genre/movie/list`, {
        params: { language: 'en-US' },
      })
      .pipe(
        map((response) =>
          response.genres.reduce<Record<number, string>>((acc, { id, name }) => {
            acc[id] = name;
            return acc;
          }, {}),
        ),
      );
  }
}
