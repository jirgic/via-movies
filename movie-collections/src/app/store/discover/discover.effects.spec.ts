import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { Movie, PagedMovies } from '../../core/models/movie';
import { MovieApi } from '../../core/services/movie-api';
import { DiscoverActions } from './discover.actions';
import { DiscoverEffects } from './discover.effects';
import { Action } from '@ngrx/store';

const movie: Movie = {
  id: 1,
  title: 'Test',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7.5,
  genre_ids: [28],
};

const paged: PagedMovies = {
  page: 1,
  totalPages: 10,
  results: [movie],
};

describe('DiscoverEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: DiscoverEffects;
  let movieApi: { popularMovies: jest.Mock; searchMovies: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    movieApi = { popularMovies: jest.fn(), searchMovies: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        DiscoverEffects,
        provideMockActions(() => actions$ as unknown as Observable<unknown>),
        { provide: MovieApi, useValue: movieApi },
      ],
    });

    effects = TestBed.inject(DiscoverEffects);
  });

  describe('loadPopularMovies$', () => {
    it('maps a successful response to loadSuccess', (done) => {
      movieApi.popularMovies.mockReturnValue(of(paged));

      effects.loadPopularMovies$.subscribe((action) => {
        expect(action).toEqual(
          DiscoverActions.loadSuccess({
            movies: paged.results,
            page: paged.page,
            totalPages: paged.totalPages,
          }),
        );
        expect(movieApi.popularMovies).toHaveBeenCalledWith(2);
        done();
      });

      actions$.next(DiscoverActions.load({ page: 2 }));
    });

    it('defaults to page 1 when no page is provided', (done) => {
      movieApi.popularMovies.mockReturnValue(of(paged));

      effects.loadPopularMovies$.subscribe(() => {
        expect(movieApi.popularMovies).toHaveBeenCalledWith(1);
        done();
      });

      actions$.next(DiscoverActions.load({}));
    });

    it('maps an HTTP error to loadFailure with the error message', (done) => {
      const httpError = new HttpErrorResponse({
        status: 500,
        statusText: 'Server Error',
      });
      movieApi.popularMovies.mockReturnValue(throwError(() => httpError));

      effects.loadPopularMovies$.subscribe((action) => {
        expect(action).toEqual(
          DiscoverActions.loadFailure({ error: httpError.message }),
        );
        done();
      });

      actions$.next(DiscoverActions.load({}));
    });

    it('does not run the search effect for a load action', () => {
      movieApi.popularMovies.mockReturnValue(of(paged));
      const seen: Action[] = [];
      effects.searchMovies$.subscribe((a) => seen.push(a));

      actions$.next(DiscoverActions.load({}));
      expect(movieApi.searchMovies).not.toHaveBeenCalled();
      expect(seen).toEqual([]);
    });

    it('stays alive after a failure (does not complete the stream)', (done) => {
      const emissions: Action[] = [];
      movieApi.popularMovies
        .mockReturnValueOnce(
          throwError(() => new HttpErrorResponse({ status: 500 })),
        )
        .mockReturnValueOnce(of(paged));

      effects.loadPopularMovies$.subscribe((action) => {
        emissions.push(action);
        if (emissions.length === 2) {
          expect(emissions[0]).toEqual(
            expect.objectContaining({
              type: DiscoverActions.loadFailure.type,
            }),
          );
          expect(emissions[1]).toEqual(
            expect.objectContaining({
              type: DiscoverActions.loadSuccess.type,
            }),
          );
          done();
        }
      });

      actions$.next(DiscoverActions.load({}));
      actions$.next(DiscoverActions.load({}));
    });
  });

  describe('searchMovies$', () => {
    it('calls searchMovies with the query and emits loadSuccess', (done) => {
      movieApi.searchMovies.mockReturnValue(of(paged));

      effects.searchMovies$.subscribe((action) => {
        expect(action).toEqual(
          DiscoverActions.loadSuccess({
            movies: paged.results,
            page: paged.page,
            totalPages: paged.totalPages,
          }),
        );
        expect(movieApi.searchMovies).toHaveBeenCalledWith('matrix', 1);
        done();
      });

      actions$.next(DiscoverActions.search({ query: 'matrix' }));
    });

    it('passes a custom page when provided', (done) => {
      movieApi.searchMovies.mockReturnValue(of(paged));

      effects.searchMovies$.subscribe(() => {
        expect(movieApi.searchMovies).toHaveBeenCalledWith('matrix', 3);
        done();
      });

      actions$.next(DiscoverActions.search({ query: 'matrix', page: 3 }));
    });
  });
});
