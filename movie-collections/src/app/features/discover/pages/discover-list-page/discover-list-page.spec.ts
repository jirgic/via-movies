import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Movie, MovieWithGenres } from '../../../../core/models/movie';
import {
  CollectionsActions,
  collectionsFeature,
  initialCollectionsState,
} from '../../../../store/collections';
import {
  DiscoverActions,
  discoverFeature,
  initialDiscoverState,
} from '../../../../store/discover';
import { genresFeature, initialGenresState } from '../../../../store/genres';
import { DiscoverListPage } from './discover-list-page';

describe('DiscoverListPage', () => {
  let component: DiscoverListPage;
  let fixture: ComponentFixture<DiscoverListPage>;
  let store: MockStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiscoverListPage],
      providers: [
        provideMockStore({
          initialState: {
            [discoverFeature.name]: initialDiscoverState,
            [genresFeature.name]: initialGenresState,
            [collectionsFeature.name]: initialCollectionsState,
          },
        }),
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(DiscoverListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('dispatches load and collection hydrate on init', () => {
    fixture.detectChanges();
    expect(store.dispatch).toHaveBeenCalledWith(DiscoverActions.load({}));
    expect(store.dispatch).toHaveBeenCalledWith(CollectionsActions.hydrate());
  });

  it('exposes movies/loading/error streams from the store', (done) => {
    fixture.detectChanges();

    let received = 0;
    component.movies$.subscribe((movies) => {
      expect(movies).toEqual([]);
      if (++received === 3) done();
    });
    component.loading$.subscribe((loading) => {
      expect(loading).toBe(false);
      if (++received === 3) done();
    });
    component.error$.subscribe((error) => {
      expect(error).toBeNull();
      if (++received === 3) done();
    });
  });

  describe('onQueryChange', () => {
    it('dispatches load when the query is empty', () => {
      component.onQueryChange('');
      expect(store.dispatch).toHaveBeenCalledWith(DiscoverActions.load({}));
    });

    it('dispatches search when the query is non-empty', () => {
      component.onQueryChange('matrix');
      expect(store.dispatch).toHaveBeenCalledWith(
        DiscoverActions.search({ query: 'matrix' }),
      );
    });
  });

  describe('addToCollection', () => {
    const movieWithGenres: MovieWithGenres = {
      id: 7,
      title: 'Send Help',
      release_date: '2026-01-01',
      poster_path: null,
      vote_average: 7,
      genre_ids: [27, 53],
      genres: ['Horror', 'Thriller'],
    };
    const stripped: Movie = {
      id: 7,
      title: 'Send Help',
      release_date: '2026-01-01',
      poster_path: null,
      vote_average: 7,
      genre_ids: [27, 53],
    };

    it('does not dispatch when no collection id is provided', () => {
      component.addToCollection('', movieWithGenres);
      expect(store.dispatch).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: CollectionsActions.addMovie.type }),
      );
    });

    it('dispatches addMovie with the stripped movie payload', () => {
      component.addToCollection('abc', movieWithGenres);
      expect(store.dispatch).toHaveBeenCalledWith(
        CollectionsActions.addMovie({ collectionId: 'abc', movie: stripped }),
      );
    });

    it('closes the popover after a successful add', () => {
      component.openPopoverFor.set(7);
      component.addToCollection('abc', movieWithGenres);
      expect(component.openPopoverFor()).toBeNull();
    });
  });

  describe('togglePopover', () => {
    it('opens the popover for a movie when none is open', () => {
      component.togglePopover(42);
      expect(component.openPopoverFor()).toBe(42);
    });

    it('closes the popover when called again with the same movie', () => {
      component.togglePopover(42);
      component.togglePopover(42);
      expect(component.openPopoverFor()).toBeNull();
    });

    it('switches to a different movie when called with a new id', () => {
      component.togglePopover(42);
      component.togglePopover(99);
      expect(component.openPopoverFor()).toBe(99);
    });
  });

  describe('collectionsWithout', () => {
    it('hides collections that already contain the movie', () => {
      store.setState({
        [discoverFeature.name]: initialDiscoverState,
        [genresFeature.name]: initialGenresState,
        [collectionsFeature.name]: {
          collections: [
            { id: 'a', name: 'A', movies: [{ id: 7 } as Movie] },
            { id: 'b', name: 'B', movies: [] },
          ],
          hydrated: true,
        },
      });

      const available = component.collectionsWithout(7);
      expect(available.map((c) => c.id)).toEqual(['b']);
    });
  });
});
