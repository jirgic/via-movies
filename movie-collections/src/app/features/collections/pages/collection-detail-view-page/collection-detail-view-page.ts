import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { catchError, of, switchMap, tap } from 'rxjs';
import { Movie, MovieWithGenres } from '../../../../core/models/movie';
import { MovieApi } from '../../../../core/services/movie-api';
import { MovieCard } from '../../../../shared/components/movie-card/movie-card';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import {
  CollectionsActions,
  selectHydrated,
} from '../../../../store/collections';
import { DiscoverActions } from '../../../../store/discover';
import { genresFeature } from '../../../../store/genres';
import {
  selectCollectionById,
  selectCollectionMoviesWithGenres,
  selectMoviesWithGenres,
} from '../../../../store/selectors';

@Component({
  selector: 'app-collection-detail-view-page',
  imports: [DecimalPipe, MovieCard, RouterLink, SearchBar],
  templateUrl: './collection-detail-view-page.html',
  styleUrl: './collection-detail-view-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionDetailViewPage implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly movieApi = inject(MovieApi);

  private readonly collectionId = this.route.snapshot.paramMap.get('id') ?? '';

  readonly collection = toSignal(
    this.store.select(selectCollectionById(this.collectionId)),
    { initialValue: undefined },
  );
  readonly collectionMovies = toSignal(
    this.store.select(selectCollectionMoviesWithGenres(this.collectionId)),
    { initialValue: [] as readonly MovieWithGenres[] },
  );
  readonly hydrated = toSignal(this.store.select(selectHydrated), {
    initialValue: false,
  });
  private readonly genres = toSignal(this.store.select(genresFeature.selectEntities), {
    initialValue: {} as Record<number, string>,
  });
  private readonly popular = toSignal(this.store.select(selectMoviesWithGenres), {
    initialValue: [] as readonly MovieWithGenres[],
  });

  readonly addOpen = signal(false);
  readonly searchQuery = signal('');
  readonly searchResults = signal<readonly Movie[]>([]);
  readonly searchLoading = signal(false);
  readonly searchError = signal<string | null>(null);

  constructor() {
    toObservable(this.searchQuery)
      .pipe(
        tap(() => this.searchError.set(null)),
        switchMap((query) => {
          if (query.length === 0) {
            this.searchResults.set([]);
            this.searchLoading.set(false);
            return of(null);
          }
          this.searchLoading.set(true);
          return this.movieApi.searchMovies(query).pipe(
            tap(({ results }) => {
              this.searchResults.set(results);
              this.searchLoading.set(false);
            }),
            catchError((err: Error) => {
              this.searchError.set(err.message);
              this.searchResults.set([]);
              this.searchLoading.set(false);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  readonly suggestions = computed<readonly MovieWithGenres[]>(() => {
    const query = this.searchQuery();
    const inCollection = new Set(this.collectionMovies().map((m) => m.id));
    const genres = this.genres();
    const source: readonly MovieWithGenres[] =
      query.length === 0
        ? this.popular()
        : this.searchResults().map((movie) => ({
            ...movie,
            genres: movie.genre_ids.flatMap((id) => genres[id] ?? []),
          }));
    return source.filter((m) => !inCollection.has(m.id));
  });

  ngOnInit(): void {
    this.store.dispatch(CollectionsActions.hydrate());
    this.store.dispatch(DiscoverActions.load({}));
  }

  toggleAdd(): void {
    this.addOpen.update((open) => !open);
    if (!this.addOpen()) {
      this.searchQuery.set('');
    }
  }

  onQueryChange(query: string): void {
    this.searchQuery.set(query);
  }

  add(movie: MovieWithGenres): void {
    const { id, title, release_date, poster_path, vote_average, genre_ids } = movie;
    this.store.dispatch(
      CollectionsActions.addMovie({
        collectionId: this.collectionId,
        movie: { id, title, release_date, poster_path, vote_average, genre_ids },
      }),
    );
  }

  remove(movie: MovieWithGenres): void {
    if (!confirm(`Remove "${movie.title}" from this collection?`)) {
      return;
    }
    this.store.dispatch(
      CollectionsActions.removeMovie({
        collectionId: this.collectionId,
        movieId: movie.id,
      }),
    );
  }
}
