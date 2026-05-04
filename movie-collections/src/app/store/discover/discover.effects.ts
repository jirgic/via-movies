import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { MovieApi } from '../../core/services/movie-api';
import { DiscoverActions } from './discover.actions';

@Injectable()
export class DiscoverEffects {
  private readonly actions$ = inject(Actions);
  private readonly movieApi = inject(MovieApi);

  loadPopularMovies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DiscoverActions.load),
      switchMap(({ page }) =>
        this.movieApi.popularMovies(page ?? 1).pipe(
          map(({ results, page, totalPages }) =>
            DiscoverActions.loadSuccess({
              movies: results,
              page,
              totalPages,
            }),
          ),
          catchError((err: HttpErrorResponse) =>
            of(DiscoverActions.loadFailure({ error: err.message })),
          ),
        ),
      ),
    ),
  );

  searchMovies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DiscoverActions.search),
      switchMap(({ query, page }) =>
        this.movieApi.searchMovies(query, page ?? 1).pipe(
          map(({ results, page, totalPages }) =>
            DiscoverActions.loadSuccess({
              movies: results,
              page,
              totalPages,
            }),
          ),
          catchError((err: HttpErrorResponse) =>
            of(DiscoverActions.loadFailure({ error: err.message })),
          ),
        ),
      ),
    ),
  );
}
