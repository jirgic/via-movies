import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';
import { MovieApi } from '../../core/services/movie-api';
import { GenresActions } from './genres.actions';

@Injectable()
export class GenresEffects {
  private readonly actions$ = inject(Actions);
  private readonly movieApi = inject(MovieApi);

  loadGenres$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GenresActions.load),
      exhaustMap(() =>
        this.movieApi.genres().pipe(
          map((entities) => GenresActions.loadSuccess({ entities })),
          catchError((err: HttpErrorResponse) =>
            of(GenresActions.loadFailure({ error: err.message })),
          ),
        ),
      ),
    ),
  );
}
