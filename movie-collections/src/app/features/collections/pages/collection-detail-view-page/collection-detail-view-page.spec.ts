import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Collection } from '../../../../core/models/collection';
import { Movie } from '../../../../core/models/movie';
import {
  CollectionsActions,
  collectionsFeature,
} from '../../../../store/collections';
import { discoverFeature } from '../../../../store/discover';
import { genresFeature } from '../../../../store/genres';
import { CollectionDetailViewPage } from './collection-detail-view-page';

const movie: Movie = {
  id: 1,
  title: 'One',
  release_date: '2026-01-01',
  poster_path: null,
  vote_average: 7,
  genre_ids: [],
};
const sample: Collection = { id: 'abc', name: 'Favorites', movies: [movie] };

describe('CollectionDetailViewPage', () => {
  let component: CollectionDetailViewPage;
  let fixture: ComponentFixture<CollectionDetailViewPage>;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CollectionDetailViewPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideMockStore({
          initialState: {
            [collectionsFeature.name]: {
              collections: [sample],
              hydrated: true,
            },
            [discoverFeature.name]: {
              movies: [],
              page: 0,
              totalPages: 0,
              loading: false,
              error: null,
            },
            [genresFeature.name]: {
              entities: {},
              loading: false,
              loaded: false,
              error: null,
            },
          },
        }),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'abc' }) } },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(CollectionDetailViewPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders the matching collection', () => {
    expect(component.collection()?.name).toBe('Favorites');
    expect(component.collectionMovies().map((m) => m.id)).toEqual([1]);
  });

  it('dispatches addMovie with the route id when add() is called', () => {
    const newMovie: Movie = { ...movie, id: 2, title: 'Two' };
    component.add({ ...newMovie, genres: [] });
    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsActions.addMovie({ collectionId: 'abc', movie: newMovie }),
    );
  });

  it('dispatches removeMovie only after the user confirms', () => {
    jest.spyOn(window, 'confirm').mockReturnValueOnce(false);
    component.remove({ ...movie, genres: [] });
    expect(store.dispatch).not.toHaveBeenCalledWith(
      CollectionsActions.removeMovie({ collectionId: 'abc', movieId: 1 }),
    );

    jest.spyOn(window, 'confirm').mockReturnValueOnce(true);
    component.remove({ ...movie, genres: [] });
    expect(store.dispatch).toHaveBeenCalledWith(
      CollectionsActions.removeMovie({ collectionId: 'abc', movieId: 1 }),
    );
  });

  it('hides movies that are already in the collection from suggestions', () => {
    expect(component.suggestions().some((m) => m.id === 1)).toBe(false);
  });
});
