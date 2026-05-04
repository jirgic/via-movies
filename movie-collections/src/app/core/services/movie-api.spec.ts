import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { GenreResponse, MovieResponse } from '../models/movie';
import { MovieApi } from './movie-api';

describe('MovieApi', () => {
  let service: MovieApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('popularMovies', () => {
    it('GETs /discover/movie with the expected params and reshapes the response', (done) => {
      const apiResponse: MovieResponse = {
        page: 1,
        total_pages: 5,
        total_results: 100,
        results: [],
      };

      service.popularMovies(2).subscribe((paged) => {
        expect(paged).toEqual({ page: 1, totalPages: 5, results: [] });
        done();
      });

      const req = http.expectOne(
        (r) => r.url === 'https://api.themoviedb.org/3/discover/movie',
      );
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('page')).toBe('2');
      expect(req.request.params.get('sort_by')).toBe('popularity.desc');
      req.flush(apiResponse);
    });
  });

  describe('searchMovies', () => {
    it('GETs /search/movie with the query and reshapes the response', (done) => {
      const apiResponse: MovieResponse = {
        page: 1,
        total_pages: 2,
        total_results: 30,
        results: [],
      };

      service.searchMovies('matrix', 3).subscribe((paged) => {
        expect(paged).toEqual({ page: 1, totalPages: 2, results: [] });
        done();
      });

      const req = http.expectOne(
        (r) => r.url === 'https://api.themoviedb.org/3/search/movie',
      );
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('query')).toBe('matrix');
      expect(req.request.params.get('page')).toBe('3');
      req.flush(apiResponse);
    });
  });

  describe('genres', () => {
    it('GETs /genre/movie/list and maps the array into a record', (done) => {
      const apiResponse: GenreResponse = {
        genres: [
          { id: 28, name: 'Action' },
          { id: 12, name: 'Adventure' },
        ],
      };

      service.genres().subscribe((entities) => {
        expect(entities).toEqual({ 28: 'Action', 12: 'Adventure' });
        done();
      });

      const req = http.expectOne(
        (r) => r.url === 'https://api.themoviedb.org/3/genre/movie/list',
      );
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('language')).toBe('en-US');
      req.flush(apiResponse);
    });

    it('returns an empty record when the API returns no genres', (done) => {
      service.genres().subscribe((entities) => {
        expect(entities).toEqual({});
        done();
      });

      const req = http.expectOne(
        (r) => r.url === 'https://api.themoviedb.org/3/genre/movie/list',
      );
      req.flush({ genres: [] } as GenreResponse);
    });
  });
});
