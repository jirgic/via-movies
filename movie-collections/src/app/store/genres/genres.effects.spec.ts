import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, ReplaySubject, Subject, throwError } from 'rxjs';
import { MovieApi } from '../../core/services/movie-api';
import { GenresActions } from './genres.actions';
import { GenresEffects } from './genres.effects';

describe('GenresEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: GenresEffects;
  let movieApi: { genres: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    movieApi = { genres: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        GenresEffects,
        provideMockActions(() => actions$ as unknown as Observable<unknown>),
        { provide: MovieApi, useValue: movieApi },
      ],
    });

    effects = TestBed.inject(GenresEffects);
  });

  describe('loadGenres$', () => {
    it('maps a successful response to loadSuccess', (done) => {
      const entities = { 28: 'Action', 12: 'Adventure' };
      const response$ = new Subject<Record<number, string>>();
      movieApi.genres.mockReturnValue(response$);

      effects.loadGenres$.subscribe((action) => {
        expect(action).toEqual(GenresActions.loadSuccess({ entities }));
        done();
      });

      actions$.next(GenresActions.load());
      response$.next(entities);
    });

    it('maps an HTTP error to loadFailure with the error message', (done) => {
      const httpError = new HttpErrorResponse({
        status: 500,
        statusText: 'Server Error',
      });
      movieApi.genres.mockReturnValue(throwError(() => httpError));

      effects.loadGenres$.subscribe((action) => {
        expect(action).toEqual(
          GenresActions.loadFailure({ error: httpError.message }),
        );
        done();
      });

      actions$.next(GenresActions.load());
    });

    it('drops a second load while the first is in flight (exhaustMap)', (done) => {
      const inflight$ = new Subject<Record<number, string>>();
      movieApi.genres.mockReturnValue(inflight$);

      const emissions: unknown[] = [];
      effects.loadGenres$.subscribe((a) => emissions.push(a));

      actions$.next(GenresActions.load());
      actions$.next(GenresActions.load());

      expect(movieApi.genres).toHaveBeenCalledTimes(1);

      inflight$.next({ 28: 'Action' });
      inflight$.complete();

      queueMicrotask(() => {
        expect(emissions).toHaveLength(1);
        expect(emissions[0]).toEqual(
          GenresActions.loadSuccess({ entities: { 28: 'Action' } }),
        );
        done();
      });
    });
  });
});
