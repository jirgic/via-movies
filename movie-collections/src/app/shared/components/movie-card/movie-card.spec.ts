import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MovieWithGenres } from '../../../core/models/movie';
import { MovieCard } from './movie-card';

const movie: MovieWithGenres = {
  id: 1,
  title: 'Test',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7.5,
  genre_ids: [28],
  genres: ['Action'],
};

describe('MovieCard', () => {
  let component: MovieCard;
  let fixture: ComponentFixture<MovieCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieCard);
    fixture.componentRef.setInput('movie', movie);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
